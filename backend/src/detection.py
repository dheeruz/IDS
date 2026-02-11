from .models.dl_model import DLModel
from .models.rf_model import RFModel
from .models.svm_model import SVMModel

class DetectionEngine:
    def __init__(self, model_type='Deep Learning'):
        self.model_type = model_type
        self.models = {
            'Deep Learning': DLModel(),
            'Random Forest': RFModel(),
            'SVM': SVMModel()
        }
        self.current_model = self.models.get(model_type, self.models['Deep Learning'])
        
    def predict(self, traffic_df):
        """
        Delegates prediction to the selected model strategy.
        """
        # Update current model if type changed (though ideally we create new engine or set prop)
        if self.current_model.name != self.model_type:
             self.current_model = self.models.get(self.model_type, self.models['Deep Learning'])
             
        return self.current_model.predict(traffic_df)

    def predict_future(self, history_df):
        """
        Predicts future threat level based on recent traffic trends.
        Simple heuristic/simulation for demo purposes.
        """
        if history_df.empty or len(history_df) < 10:
            return {
                "threat_level": "LOW",
                "probability": 0.05,
                "type": "None",
                "trend": "Stable"
            }
            
        # Analyze last 20 packets
        recent = history_df.tail(20)
        
        # Calculate recent attack ratio
        attack_count = recent[recent['label'] == 'Malicious'].shape[0]
        attack_ratio = attack_count / len(recent)
        
        # Trend analysis (compare last 10 vs previous 10)
        last_10 = recent.tail(10)
        prev_10 = recent.head(10)
        
        last_10_attacks = last_10[last_10['label'] == 'Malicious'].shape[0]
        prev_10_attacks = prev_10[prev_10['label'] == 'Malicious'].shape[0]
        
        trend = "Stable"
        if last_10_attacks > prev_10_attacks:
            trend = "Increasing"
        elif last_10_attacks < prev_10_attacks:
            trend = "Decreasing"
            
        # Prediction Logic
        if attack_ratio > 0.3 or trend == "Increasing":
            base_prob = 0.6 + (0.05 * last_10_attacks)
            return {
                "threat_level": "HIGH",
                "probability": min(base_prob, 0.99),
                "type": "DDoS / Volumetric",
                "trend": trend
            }
        else:
             return {
                "threat_level": "LOW",
                "probability": 0.12,
                "type": "None",
                "trend": trend
            }

    def explain_prediction(self, traffic_row, prediction):
        """
        Generates XAI explanations for a given prediction.
        Simulates feature attribution (like SHAP/LIME).
        """
        if prediction['label'] == 'Normal':
            return {
                "summary": "Traffic patterns match baseline behavior.",
                "reasons": []
            }
            
        # Heuristic explanations for Malicious traffic
        reasons = []
        
        # Check specific features (Simulated logic based on common attack patterns)
        if traffic_row.get('packet_size', 0) > 1200:
            reasons.append("Abnormal Packet Size (>1200 bytes)")
        
        if traffic_row.get('protocol') in ['UDP', 'ICMP']:
            reasons.append(f"Suspicious {traffic_row.get('protocol')} Activity")
            
        if prediction['probability'] > 0.9:
            reasons.append("High Confidence Deepsight Match")
            
        if not reasons: # Fallback if no specific rule matches but it's malicious
            reasons.append("Traffic Deviation from Baseline")
            reasons.append("Anomalous Frequency")

        return {
            "summary": "Flagged by Anomaly Detection Model",
            "reasons": reasons
        }
