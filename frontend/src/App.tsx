import { useState, useEffect } from 'react';
import axios from 'axios';
import { Sidebar } from './components/Sidebar';
import { MetricsRow } from './components/Metrics';
import { ThreatPanel } from './components/Panels';
import { LiveTrafficChart, DistributionChart, ConfusionMatrix, ModelAccuracyChart } from './components/Charts';
import { CyberMap } from './components/CyberMap';

import FutureThreatPanel from './components/FutureThreatPanel'; // Import

import ExplainabilityPanel from './components/ExplainabilityPanel'; // Import
import DatasetInfoPanel from './components/DatasetInfoPanel'; // Import

const API_URL = 'http://localhost:8000/api';

function App() {
  // --- State ---
  const [history, setHistory] = useState<any[]>([]);
  const [latestPred, setLatestPred] = useState<any>(null);
  const [futurePrediction, setFuturePrediction] = useState<any>(null);
  const [explanation, setExplanation] = useState<any>(null); // New State
  const [stats, setStats] = useState<any>({
    blocked_ips_count: 0,
    firewall_rules_count: 0,
    new_blocks: 0,
    alert_status: "Normal",
    recent_blocked_ips: [],
    threat_level: "Normal",
    avg_probability: 0
  });

  // Settings State
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshRate, setRefreshRate] = useState(2);
  const [model, setModel] = useState("Deep Learning");
  const [threshold, setThreshold] = useState(0.5);

  // Tabs
  const [activeTab, setActiveTab] = useState("live");

  // --- Effects ---
  // Initial Load & Config
  useEffect(() => {
    // Update config on backend when settings change
    axios.post(`${API_URL}/config`, { model_type: model, threshold });
  }, [model, threshold]);

  // Data Polling
  useEffect(() => {
    if (!autoRefresh) return;

    const fetchData = async () => {
      try {
        const res = await axios.get(`${API_URL}/traffic/live`);
        const data = res.data;

        // Update History (Append) - handled by backend mostly but we need to display it
        // The endpoint returns the *batch* plus latest state. 
        // Ideally we fetch full history or maintain it. 
        // For simplicity, let's just use the appended history state if backend supported it or just accumulate locally.
        // Actually the backend `get_live_traffic` returns the small batch.
        // We probably need a separate `history` fetch or just accumulate here.
        // Let's accumulate here to be smooth.

        setHistory(prev => {
          const newHistory = [...prev, ...data.traffic];
          return newHistory.slice(-50); // Keep last 50 for chart
        });

        setLatestPred(data.latest_prediction);
        setFuturePrediction(data.future_prediction);
        setExplanation(data.explanation); // Update Explanation

        // Stats derive from backend response "prevention" + "situation"
        setStats({
          blocked_ips_count: data.prevention.blocked_ips_count,
          firewall_rules_count: data.prevention.firewall_rules_count,
          new_blocks: data.prevention.new_blocks,
          alert_status: data.prevention.alert_status,
          recent_blocked_ips: data.prevention.recent_blocked_ips,
          threat_level: data.situation.threat_level,
          avg_probability: data.situation.avg_probability
        });

      } catch (err) {
        console.error("Failed to fetch data", err);
      }
    };

    const interval = setInterval(fetchData, refreshRate * 1000);
    return () => clearInterval(interval);
  }, [autoRefresh, refreshRate]);

  // Actions
  const handleStop = async () => {
    await axios.post(`${API_URL}/actions/stop`);
    alert("Emergency Stop Triggered");
  };

  const handleReset = async () => {
    await axios.post(`${API_URL}/actions/reset`);
    setHistory([]);
    alert("System Reset");
  };

  return (
    <div className="flex bg-[#0b0f19] min-h-screen text-text font-sans selection:bg-neon-cyan selection:text-black">
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/10 via-[#0b0f19] to-[#0b0f19] pointer-events-none z-0"></div>

      <Sidebar
        autoRefresh={autoRefresh} setAutoRefresh={setAutoRefresh}
        refreshRate={refreshRate} setRefreshRate={setRefreshRate}
        model={model} setModel={setModel}
        threshold={threshold} setThreshold={setThreshold}
        onEmergencyStop={handleStop} onReset={handleReset}
      />

      {/* Dataset Info (Absolute or fixed position could work, but let's put it in main for better visibility as requested) */}
      {/* Actually sidebar is fixed width. Let's put it IN the sidebar if possible or just in main area corner. */}
      {/* The user wants it PROMINENT. Putting it above the metrics row or in a chaos column. */}

      <main className="ml-64 flex-1 p-8 overflow-y-auto h-screen relative z-10">
        <header className="mb-8 border-b border-gray-800 pb-4">
          <h2 className="text-2xl font-bold flex items-center gap-2 text-white">
            <span className="bg-gradient-to-br from-neon-cyan to-blue-600 w-8 h-8 flex items-center justify-center rounded text-sm text-white shadow-glow-cyan">4</span>
            Visual Analytics
          </h2>
          <nav className="flex gap-6 mt-6">
            {['Live Traffic', 'Global Map', 'Distribution', 'Confusion Matrix', 'Model Accuracy', 'Future Attack Forecast', 'Dataset Transparency', 'Explainable AI'].map((tab) => {
              // Simplified matching for demo
              const isMatch = (tab.startsWith('Live') && activeTab === 'live') ||
                (tab.startsWith('Global') && activeTab === 'map') ||
                (tab.startsWith('Confusion') && activeTab === 'confusion') ||
                (tab.startsWith('Distribution') && activeTab === 'attack') ||
                (tab.startsWith('Model') && activeTab === 'model') ||
                (tab.startsWith('Future') && activeTab === 'future') ||
                (tab.startsWith('Dataset') && activeTab === 'dataset') ||
                (tab.startsWith('Explain') && activeTab === 'explain');

              return (
                <button
                  key={tab}
                  onClick={() => {
                    if (tab.startsWith('Live')) setActiveTab('live');
                    else if (tab.startsWith('Global')) setActiveTab('map');
                    else if (tab.startsWith('Dist')) setActiveTab('attack');
                    else if (tab.startsWith('Conf')) setActiveTab('confusion');
                    else if (tab.startsWith('Model')) setActiveTab('model');
                    else if (tab.startsWith('Future')) setActiveTab('future');
                    else if (tab.startsWith('Dataset')) setActiveTab('dataset');
                    else if (tab.startsWith('Explain')) setActiveTab('explain');
                  }}
                  className={`pb-2 text-sm font-medium transition-all duration-300 border-b-2 hover:text-neon-cyan ${isMatch
                    ? 'border-neon-cyan text-neon-cyan shadow-[0_1px_0_0_rgba(6,182,212,0.5)]'
                    : 'border-transparent text-gray-500'
                    }`}
                >
                  {tab}
                </button>
              )
            })}
          </nav>
        </header>

        <MetricsRow
          threatLevel={stats.threat_level}
          probability={stats.avg_probability}
          blockedCount={stats.blocked_ips_count}
          newBlocks={stats.new_blocks}
          ruleCount={stats.firewall_rules_count}
        />

        {/* THREAT & ACTION PANELS (Model Accuracy Box) */}
        <div className="mb-8">
          <ThreatPanel
            latestPrediction={latestPred}
            latestTraffic={history.length > 0 ? history[history.length - 1] : null}
            blockedIPs={stats.recent_blocked_ips}
            alertStatus={stats.alert_status}
            ruleCount={stats.firewall_rules_count}
          />
        </div>



        <div className="mt-8">
          {activeTab === 'live' && <LiveTrafficChart data={history} />}
          {activeTab === 'map' && <CyberMap attacks={history.filter(h => h.label === 'Malicious')} />}
          {activeTab === 'attack' && <DistributionChart data={history} />}
          {activeTab === 'confusion' && <ConfusionMatrix />}
          {activeTab === 'model' && <ModelAccuracyChart />}
          {activeTab === 'future' && <FutureThreatPanel prediction={futurePrediction} />}
          {activeTab === 'dataset' && <DatasetInfoPanel />}
          {activeTab === 'explain' && <ExplainabilityPanel explanation={explanation} prediction={latestPred} />}
        </div>
      </main>
    </div>
  );
}

export default App;
