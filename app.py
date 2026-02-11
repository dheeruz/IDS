import streamlit as st
import pandas as pd
import time
import plotly.graph_objects as go
from src.monitoring import generate_live_traffic
from src.detection import DetectionEngine
from src.situation import SituationEngine
from src.prevention import PreventionEngine
from src.visualization import (
    plot_live_traffic_classification, 
    plot_attack_distribution, 
    plot_model_comparison,
    plot_confusion_matrix_heatmap
)

# Page Config
st.set_page_config(
    page_title="Cybersecurity IDS Dashboard",
    page_icon="🛡️",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Load Custom CSS
def load_css(file_name):
    with open(file_name) as f:
        st.markdown(f'<style>{f.read()}</style>', unsafe_allow_html=True)

load_css("assets/style.css")

# Initialize Session State
if 'history' not in st.session_state:
    st.session_state.history = pd.DataFrame()
if 'prevention_engine' not in st.session_state:
    st.session_state.prevention_engine = PreventionEngine()

# Sidebar
with st.sidebar:
    st.title("🛡️ SecureGuard IDS")
    
    st.markdown("### System Settings")
    auto_refresh = st.checkbox("Auto Refresh", value=True)
    refresh_rate = st.slider("Refresh Interval (seconds)", 1, 10, 2)
    
    st.markdown("### Model Selection")
    model_type = st.selectbox(
        "Active Model",
        ["Deep Learning", "Random Forest", "SVM"]
    )
    
    st.markdown("### Threat Threshold")
    threshold = st.slider("Detection Threshold", 0.1, 1.0, 0.5)
    
    st.markdown("### System Actions")
    if st.button("🚨 Emergency Stop"):
        st.session_state.prevention_engine.alert_status = "System Halted"
        st.error("System Emergency Stop Triggered!")
        
    if st.button("🔄 Reset System"):
        st.session_state.history = pd.DataFrame()
        st.session_state.prevention_engine.reset()
        st.success("System Reset Completed")

    if st.button("📄 Export Report"):
        st.info("Report generation simulated.")

# Main Content
detection_engine = DetectionEngine(model_type=model_type)
situation_engine = SituationEngine()

# Simulation Loop (Single Step per refresh)
traffic_batch = generate_live_traffic(n_samples=5)
predictions = detection_engine.predict(traffic_batch)
situation = situation_engine.assess_situation(predictions)

# augment traffic data with labels for history
traffic_batch['label'] = [p['label'] for p in predictions]
traffic_batch['probability'] = [p['probability'] for p in predictions]

# Update History
st.session_state.history = pd.concat([st.session_state.history, traffic_batch], ignore_index=True).tail(200)

# Prevention Action
prevention_stats = st.session_state.prevention_engine.take_action(predictions, traffic_batch, threshold)


# --- Dashboard Layout ---

# Top Metrics Row
col1, col2, col3, col4 = st.columns(4)

with col1:
    st.metric(label="Current Threat Level", value=situation['threat_level'], delta="High" if situation['threat_level'] in ['High', 'Critical'] else "Normal")

with col2:
    st.metric(label="Attack Probability", value=f"{situation['avg_probability']:.1%}", delta_color="inverse")

with col3:
    st.metric(label="Blocked IPs", value=prevention_stats['blocked_ips_count'], delta=f"+{prevention_stats['new_blocks']}")

with col4:
    st.metric(label="Active Firewall Rules", value=prevention_stats['firewall_rules_count'])

# Panel 2: Predicted Threat & Action Panel
st.markdown("---")
c1, c2 = st.columns([2, 1])

with c1:
    st.markdown("### 2️⃣ Predicted Threat Panel")
    if not traffic_batch.empty:
        latest = traffic_batch.iloc[-1]
        latest_pred = predictions[-1]
        
        # Metrics Row
        m1, m2, m3, m4 = st.columns(4)
        with m1:
            st.metric("Attack Type", "DDoS Attack" if latest_pred['label'] == "Malicious" else "Normal")
        with m2:
            st.metric("Attack Probability", f"{latest_pred['probability']:.1%}", "+0.2%")
        with m3:
            st.metric("Model Confidence", f"{latest_pred['probability']:.2f}", "+0.04")
        with m4:
            st.metric("Detection Time", latest['timestamp'].strftime('%H:%M:%S'))

with c2:
    st.markdown("### 3️⃣ Action Taken Panel")
    ac1, ac2, ac3 = st.columns([1, 1, 1])
    
    with ac1:
        st.markdown("**Blocked IPs:**")
        if prevention_stats['recent_blocked_ips']:
            for ip in prevention_stats['recent_blocked_ips'][:4]: # Limit to 4 to match UI space
                st.markdown(f"🚫 {ip}")
        else:
            st.markdown("None")
            
    with ac2:
         st.metric("Firewall Rules Applied", prevention_stats['firewall_rules_count'], "+2")
         
    with ac3:
        st.markdown("**Alert Status**")
        if prevention_stats['alert_status'] == "Normal":
             st.markdown("� Normal")
        else:
             st.markdown("🔴 Critical")

# Panel 3: Visual Analytics
st.markdown("---")
st.markdown("### 4️⃣ Visual Analytics")

# Tabs for different views
tab1, tab2, tab3, tab4 = st.tabs(["Live Traffic Classification", "Attack vs Normal Distribution", "Confusion Matrix", "Model Accuracy Comparison"])

with tab1:
    st.plotly_chart(plot_live_traffic_classification(st.session_state.history), use_container_width=True)

with tab2:
    col_a, col_b = st.columns(2)
    with col_a:
        st.plotly_chart(plot_attack_distribution(st.session_state.history), use_container_width=True)
    with col_b:
        st.info("Distribution updates as new traffic is simulated.")

with tab3:
    st.plotly_chart(plot_confusion_matrix_heatmap(), use_container_width=True)

with tab4:
    st.plotly_chart(plot_model_comparison(), use_container_width=True)


# Auto Refresh Logic
if auto_refresh:
    time.sleep(refresh_rate)
    st.experimental_rerun()
