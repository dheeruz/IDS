import plotly.graph_objects as go
import plotly.express as px
import pandas as pd

def plot_live_traffic_classification(history_df):
    """Line chart showing Normal vs Malicious traffic over time."""
    if history_df.empty:
        return go.Figure()
        
    # Aggregate by time 
    # For simulation, just plotting the raw points or a rolling count
    
    fig = go.Figure()
    
    normal_df = history_df[history_df['label'] == 'Normal']
    malicious_df = history_df[history_df['label'] == 'Malicious']
    
    fig.add_trace(go.Scatter(
        x=normal_df['timestamp'], y=normal_df['packet_size'],
        mode='lines+markers', name='Normal Traffic',
        line=dict(color='#22c55e', width=2),
        marker=dict(size=4)
    ))
    
    fig.add_trace(go.Scatter(
        x=malicious_df['timestamp'], y=malicious_df['packet_size'],
        mode='lines+markers', name='Malicious Traffic',
        line=dict(color='#ef4444', width=2),
        marker=dict(size=6, symbol='x')
    ))
    
    fig.update_layout(
        title='Live Traffic Classification (Last 20 Hours)',
        plot_bgcolor='rgba(0,0,0,0)',
        paper_bgcolor='rgba(0,0,0,0)',
        font=dict(color='#ffffff'),
        xaxis=dict(showgrid=False, gridcolor='#374151', title='Time'),
        yaxis=dict(showgrid=True, gridcolor='#374151', title='Packet Count'),
        legend=dict(orientation="h", yanchor="bottom", y=1.02, xanchor="right", x=1)
    )
    return fig

def plot_attack_distribution(history_df):
    """Pie chart of traffic types."""
    if history_df.empty:
        return go.Figure()
        
    counts = history_df['label'].value_counts()
    
    fig = px.pie(
        values=counts.values, 
        names=counts.index,
        color_discrete_map={'Normal':'#22c55e', 'Malicious':'#ef4444'}
    )
    
    fig.update_layout(
        title='Current Traffic Distribution',
        paper_bgcolor='rgba(0,0,0,0)',
        font=dict(color='#ffffff')
    )
    return fig

def plot_model_comparison():
    """Bar chart comparing model accuracies (static for demo)."""
    models = ['Random Forest', 'SVM', 'Deep Learning']
    accuracy = [0.92, 0.88, 0.945]
    colors = ['#2563eb', '#f97316', '#22c55e']
    
    fig = go.Figure(data=[go.Bar(
        x=models, y=accuracy,
        marker_color=colors
    )])
    
    fig.update_layout(
        title='Model Accuracy Comparison',
        plot_bgcolor='rgba(0,0,0,0)',
        paper_bgcolor='rgba(0,0,0,0)',
        font=dict(color='#ffffff'),
        yaxis=dict(range=[0.8, 1.0], gridcolor='#374151')
    )
    return fig

def plot_confusion_matrix_heatmap():
    """Simulated heatmap."""
    z = [[850, 45], [32, 73]] # TN, FP, FN, TP
    x = ['Normal', 'Attack']
    y = ['Normal', 'Attack']
    
    fig = px.imshow(z, x=x, y=y, color_continuous_scale='Blues', text_auto=True)
    fig.update_layout(
        title='Confusion Matrix (Live)',
        paper_bgcolor='rgba(0,0,0,0)',
        font=dict(color='#ffffff')
    )
    return fig
