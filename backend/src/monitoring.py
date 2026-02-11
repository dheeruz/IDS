import pandas as pd
import numpy as np
import time
from datetime import datetime

def generate_live_traffic(n_samples=20):
    """
    Generates synthetic network traffic data.
    """
    protocols = ['TCP', 'UDP', 'ICMP', 'HTTP', 'HTTPS']
    flags = ['SYN', 'ACK', 'FIN', 'RST', 'PSH']
    
    # Geo-Location Simulation Data (Expanded)
    cities = [
        {'city': 'Chennai', 'country': 'India', 'lat': 13.0827, 'lng': 80.2707},
        {'city': 'New York', 'country': 'USA', 'lat': 40.7128, 'lng': -74.0060},
        {'city': 'London', 'country': 'UK', 'lat': 51.5074, 'lng': -0.1278},
        {'city': 'Tokyo', 'country': 'Japan', 'lat': 35.6762, 'lng': 139.6503},
        {'city': 'Sydney', 'country': 'Australia', 'lat': -33.8688, 'lng': 151.2093},
        {'city': 'Moscow', 'country': 'Russia', 'lat': 55.7558, 'lng': 37.6173},
        {'city': 'Beijing', 'country': 'China', 'lat': 39.9042, 'lng': 116.4074},
        {'city': 'Berlin', 'country': 'Germany', 'lat': 52.5200, 'lng': 13.4050},
        {'city': 'Paris', 'country': 'France', 'lat': 48.8566, 'lng': 2.3522},
        {'city': 'Sao Paulo', 'country': 'Brazil', 'lat': -23.5505, 'lng': -46.6333},
        {'city': 'Toronto', 'country': 'Canada', 'lat': 43.6532, 'lng': -79.3832},
        {'city': 'Singapore', 'country': 'Singapore', 'lat': 1.3521, 'lng': 103.8198},
        {'city': 'Dubai', 'country': 'UAE', 'lat': 25.2048, 'lng': 55.2708},
        {'city': 'Johannesburg', 'country': 'South Africa', 'lat': -26.2041, 'lng': 28.0473},
        {'city': 'Seoul', 'country': 'South Korea', 'lat': 37.5665, 'lng': 126.9780},
        {'city': 'Mumbai', 'country': 'India', 'lat': 19.0760, 'lng': 72.8777},
        {'city': 'Bangalore', 'country': 'India', 'lat': 12.9716, 'lng': 77.5946},
        {'city': 'San Francisco', 'country': 'USA', 'lat': 37.7749, 'lng': -122.4194},
        {'city': 'Los Angeles', 'country': 'USA', 'lat': 34.0522, 'lng': -118.2437},
        {'city': 'Chicago', 'country': 'USA', 'lat': 41.8781, 'lng': -87.6298}
    ]

    data = []
    for _ in range(n_samples):
        timestamp = datetime.now()
        
        # Select random location (by index to be safe with numpy)
        location = cities[np.random.randint(0, len(cities))]
        
        # Generate IP based on location (mocking it)
        # e.g. 192.168.X.X won't look public, let's make them look public random
        src_ip = f"{np.random.randint(1, 223)}.{np.random.randint(0, 255)}.{np.random.randint(0, 255)}.{np.random.randint(1, 255)}"
        
        dst_ip = f"10.0.0.{np.random.randint(1, 100)}"
        protocol = np.random.choice(protocols, p=[0.4, 0.3, 0.1, 0.1, 0.1])
        packet_size = np.random.randint(64, 1500)
        flag = np.random.choice(flags)
        
        # Introduce some 'anomalous' patterns randomly
        # Increased check to 60% to show more threats on map
        is_attack_pattern = np.random.random() < 0.6
        
        severity = "Low"
        if is_attack_pattern:
            packet_size = np.random.randint(100, 5000) # Larger packets
            if np.random.random() < 0.5:
                protocol = 'ICMP' # Ping flood candidates
            
            # Randomly assign severity for visualization
            severity = np.random.choice(["High", "Medium", "Low"], p=[0.5, 0.3, 0.2])

        data.append({
            'timestamp': timestamp,
            'src_ip': src_ip,
            'dst_ip': dst_ip,
            'protocol': protocol,
            'packet_size': packet_size,
            'flag': flag,
            'is_suspicious_pattern': is_attack_pattern,
            'severity': severity,
            'city': location['city'],
            'country': location['country'],
            'src_lat': location['lat'],
            'src_lng': location['lng']
        })
    
    return pd.DataFrame(data)

def get_historical_data(n_rows=1000):
    """Generates a larger batch of historical data for charts."""
    # ... similar logic but for past timestamps ...
    # Simplified for now, just returning live data gen loop could suffer
    # Let's just generate static lists for charts often
    pass
