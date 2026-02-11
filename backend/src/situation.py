class SituationEngine:
    def __init__(self):
        self.history = []

    def assess_situation(self, predictions):
        """
        Aggregates predictions to determine overall threat level.
        """
        if not predictions:
            return {'threat_level': 'Low', 'avg_probability': 0.0}
            
        probs = [p['probability'] for p in predictions]
        avg_prob = sum(probs) / len(probs)
        
        if avg_prob > 0.7:
            threat_level = 'Critical'
        elif avg_prob > 0.4:
            threat_level = 'High'
        elif avg_prob > 0.2:
            threat_level = 'Elevated'
        else:
            threat_level = 'Low'
            
        return {
            'threat_level': threat_level,
            'avg_probability': avg_prob,
            'attack_count': sum(1 for p in predictions if p['label'] == 'Malicious')
        }
