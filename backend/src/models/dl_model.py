from .base_model import BaseModel
import pandas as pd
import numpy as np
from typing import List, Dict

class DLModel(BaseModel):
    def __init__(self):
        super().__init__("Deep Learning")
        
    def predict(self, traffic_df: pd.DataFrame) -> List[Dict]:
        preds = []
        for _, row in traffic_df.iterrows():
            base_prob = 0.8 if row.get('is_suspicious_pattern', False) else 0.1
            # DL has low noise, high accuracy simulation
            noise = np.random.uniform(-0.05, 0.05)
            prob = np.clip(base_prob + noise, 0, 1)
            label = 'Malicious' if prob > 0.5 else 'Normal'
            preds.append({'probability': prob, 'label': label})
        return preds
