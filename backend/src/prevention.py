import pandas as pd

class PreventionEngine:
    def __init__(self):
        self.blocked_ips = set()
        self.firewall_rules = 0
        self.alert_status = "Normal"
        self.log = []

    def take_action(self, prediction_batch, traffic_df, threshold=0.5):
        """
        Automatically takes action based on predictions.
        """
        new_blocks = 0
        
        for i, pred in enumerate(prediction_batch):
            if pred['probability'] > threshold:
                src_ip = traffic_df.iloc[i]['src_ip']
                if src_ip not in self.blocked_ips:
                    self.blocked_ips.add(src_ip)
                    self.firewall_rules += 1
                    new_blocks += 1
                    self.log.append(f"Blocked IP {src_ip} due to detection conf {pred['probability']:.2f}")
        
        if new_blocks > 0:
            self.alert_status = "Active Threat Mitigation"
        else:
            self.alert_status = "Monitoring"
            
        return {
            'blocked_ips_count': len(self.blocked_ips),
            'firewall_rules_count': self.firewall_rules,
            'new_blocks': new_blocks,
            'alert_status': self.alert_status,
            'recent_blocked_ips': list(self.blocked_ips)[-5:] # Last 5
        }
    
    def reset(self):
        self.blocked_ips = set()
        self.firewall_rules = 0
        self.alert_status = "Normal"
        self.log = []
