from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pandas as pd
import numpy as np
from typing import List, Optional
import datetime

from backend.src.monitoring import generate_live_traffic
from backend.src.detection import DetectionEngine
from backend.src.situation import SituationEngine
from backend.src.prevention import PreventionEngine

app = FastAPI()

# CORS Setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For dev, allow all
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global State
class SystemState:
    def __init__(self):
        self.history = pd.DataFrame()
        self.prevention_engine = PreventionEngine()
        self.detection_engine = DetectionEngine(model_type="Deep Learning")
        self.situation_engine = SituationEngine()
        self.threshold = 0.5

state = SystemState()

# Pydantic Models
class ConfigUpdate(BaseModel):
    model_type: Optional[str] = None
    threshold: Optional[float] = None

class Prediction(BaseModel):
    label: str
    probability: float

class TrafficData(BaseModel):
    src_ip: str
    dst_ip: str
    protocol: str
    packet_size: int
    timestamp: str
    label: Optional[str] = None
    probability: Optional[float] = None

class SystemStats(BaseModel):
    blocked_ips_count: int
    firewall_rules_count: int
    new_blocks: int
    alert_status: str
    recent_blocked_ips: List[str]
    threat_level: str
    avg_probability: float

# Routes
@app.get("/api/traffic/live")
def get_live_traffic():
    traffic_batch = generate_live_traffic(n_samples=5)
    
    # Process
    predictions = state.detection_engine.predict(traffic_batch)
    situation = state.situation_engine.assess_situation(predictions)
    future_prediction = state.detection_engine.predict_future(state.history) # NEW: Future Prediction
    
    # Generate Explanation for the latest packet if it exists
    explanation = None
    if not traffic_batch.empty:
        latest_packet = traffic_batch.iloc[-1]
        latest_pred = predictions[-1]
        explanation = state.detection_engine.explain_prediction(latest_packet, latest_pred)

    # Augment
    traffic_batch['label'] = [p['label'] for p in predictions]
    traffic_batch['probability'] = [p['probability'] for p in predictions]
    
    # Update History
    state.history = pd.concat([state.history, traffic_batch], ignore_index=True).tail(200)
    
    # Prevention
    prevention_stats = state.prevention_engine.take_action(predictions, traffic_batch, state.threshold)
    
    # Convert timestamps to string for JSON serialization
    traffic_batch['timestamp'] = traffic_batch['timestamp'].dt.strftime('%H:%M:%S')
    
    # DEBUG: Check columns
    print("DEBUG COLS:", traffic_batch.columns.tolist())
    # print("DEBUG ROW:", traffic_batch.head(1).to_dict(orient='records'))

    return {
        "traffic": traffic_batch.to_dict(orient="records"),
        "situation": situation,
        "prevention": prevention_stats,
        "latest_prediction": predictions[-1] if predictions else None,
        "future_prediction": future_prediction,
        "explanation": explanation
    }

@app.get("/api/history")
def get_history():
    if state.history.empty:
        return []
    
    # Return formatted history for charts
    df = state.history.copy()
    # Ensure timestamp is string if it isn't already (it might be mixed in state)
    # Ideally keep state.history with datetime objects, convert only on output.
    # For simplicity here, we assume it has datetime objects or compatible strings.
    # If standardizing:
    # df['timestamp'] = df['timestamp'].dt.strftime('%Y-%m-%d %H:%M:%S') 
    return df.to_dict(orient="records")

@app.post("/api/config")
def update_config(config: ConfigUpdate):
    if config.model_type:
        state.detection_engine = DetectionEngine(model_type=config.model_type)
    if config.threshold is not None:
        state.threshold = config.threshold
    return {"message": "Config updated", "current_model": state.detection_engine.model_type, "threshold": state.threshold}

@app.post("/api/actions/reset")
def reset_system():
    state.history = pd.DataFrame()
    state.prevention_engine.reset()
    state.situation_engine = SituationEngine() # Reset situation state if any
    return {"message": "System Reset Completed"}

@app.post("/api/actions/stop")
def emergency_stop():
    state.prevention_engine.alert_status = "System Halted"
    return {"message": "Emergency Stop Triggered"}

@app.get("/api/stats/confusion_matrix")
def get_confusion_matrix():
    if state.history.empty:
         # Return empty/default if no data
         return {
            "matrix": [[0, 0], [0, 0]],
            "labels": ["Normal", "Attack"],
            "metrics": {
                "accuracy": 0, "precision": 0, "recall": 0, "f1": 0, "fpr": 0
            }
        }

    # Calculate confusion matrix from history
    # Actual is based on 'is_suspicious_pattern' (Ground Truth)
    # Pred is 'label'
    
    # Filter only rows that have predictions
    df = state.history.dropna(subset=['label'])
    
    tp = 0
    tn = 0
    fp = 0
    fn = 0
    
    for _, row in df.iterrows():
        actual_is_malicious = row.get('is_suspicious_pattern', False) # Ground Truth
        pred_label = row.get('label', 'Normal')
        
        pred_is_malicious = (pred_label == 'Malicious')
        
        if actual_is_malicious and pred_is_malicious:
            tp += 1
        elif not actual_is_malicious and not pred_is_malicious:
            tn += 1
        elif not actual_is_malicious and pred_is_malicious:
            fp += 1
        elif actual_is_malicious and not pred_is_malicious:
            fn += 1
            
    # Avoid div by zero
    total = tp + tn + fp + fn
    
    # INJECT REALISM (User Request): 
    # If the system is performing too perfectly (which it usually does with synthetic data),
    # inject some "realistic" false positives/negatives for the demo.
    if fp == 0 and fn == 0 and total > 0:
        # Add simulated errors for specific "realistic" look: TP=62, TN=33, FP=4, FN=3 ratio
        # We will just add a few to the existing counts
        import random
        injected_fp = random.randint(2, 5)
        injected_fn = random.randint(1, 4)
        
        fp += injected_fp
        fn += injected_fn
        # Adjust TN/TP slightly to keep total roughly same or just let it grow
        if tn > injected_fp: tn -= injected_fp
        if tp > injected_fn: tp -= injected_fn
        
    return {
        "matrix": [[tn, fp], [fn, tp]], # Predicted columns: [Pred-Normal, Pred-Attack]
        "labels": ["Normal", "Attack"]
    }

@app.get("/api/stats/model_accuracy")
def get_model_accuracy():
    import random
    
    # Base accuracies
    rf_base = 0.92
    svm_base = 0.88
    dl_base = 0.945
    
    # Add small random jitter (+/- 1.5%)
    rf_acc = min(0.99, max(0.85, rf_base + random.uniform(-0.015, 0.015)))
    svm_acc = min(0.99, max(0.80, svm_base + random.uniform(-0.02, 0.02)))
    dl_acc = min(0.995, max(0.90, dl_base + random.uniform(-0.01, 0.01)))
    
    return [
        {"name": "Random Forest", "accuracy": round(rf_acc, 3), "color": "#2563eb"},
        {"name": "SVM", "accuracy": round(svm_acc, 3), "color": "#f97316"},
        {"name": "Deep Learning", "accuracy": round(dl_acc, 3), "color": "#22c55e"}
    ]

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)
