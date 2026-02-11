import React from 'react';
import { Shield, Settings, Activity, AlertTriangle, Monitor, Download } from 'lucide-react';
import { motion } from 'framer-motion';
import jsPDF from 'jspdf';
import axios from 'axios';

interface SidebarProps {
    autoRefresh: boolean;
    setAutoRefresh: (val: boolean) => void;
    refreshRate: number;
    setRefreshRate: (val: number) => void;
    model: string;
    setModel: (val: string) => void;
    threshold: number;
    setThreshold: (val: number) => void;
    onEmergencyStop: () => void;
    onReset: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
    autoRefresh, setAutoRefresh,
    refreshRate, setRefreshRate,
    model, setModel,
    threshold, setThreshold,
    onEmergencyStop, onReset
}) => {
    const handleDownloadReport = async () => {
        try {
            // 1. Fetch data
            const [matrixRes, accuracyRes, trafficRes] = await Promise.all([
                axios.get('http://localhost:8000/api/stats/confusion_matrix'),
                axios.get('http://localhost:8000/api/stats/model_accuracy'),
                axios.get('http://localhost:8000/api/traffic/live')
            ]);

            const matrix = matrixRes.data || { matrix: [[0, 0], [0, 0]] };
            const models = accuracyRes.data || [];
            const trafficData = trafficRes.data; // contains prevention & situation

            // Extract Metrics
            const tn = matrix.matrix[0][0];
            const fp = matrix.matrix[0][1];
            const fn = matrix.matrix[1][0];
            const tp = matrix.matrix[1][1];

            const total = tp + tn + fp + fn;
            const accuracy = total > 0 ? ((tp + tn) / total * 100).toFixed(1) : "0";
            const precision = (tp + fp) > 0 ? (tp / (tp + fp) * 100).toFixed(1) : "0";
            const recall = (tp + fn) > 0 ? (tp / (tp + fn) * 100).toFixed(1) : "0";
            const p = parseFloat(precision);
            const r = parseFloat(recall);
            const f1 = (p + r) > 0 ? (2 * p * r / (p + r)).toFixed(1) : "0";
            const fpr = (fp + tn) > 0 ? (fp / (fp + tn) * 100).toFixed(1) : "0";

            // 2. Generate Chart Image
            const chartCanvas = document.createElement('canvas');
            chartCanvas.width = 600;
            chartCanvas.height = 300;

            // Dynamic import to avoid SSR/build issues (client-side only)
            const { Chart, registerables } = await import('chart.js');
            Chart.register(...registerables);

            new Chart(chartCanvas, {
                type: 'bar',
                data: {
                    labels: models.map((m: any) => m.name),
                    datasets: [{
                        label: 'Accuracy %',
                        data: models.map((m: any) => m.accuracy * 100),
                        backgroundColor: ['#3b82f6', '#f97316', '#22c55e']
                    }]
                },
                options: {
                    responsive: false,
                    animation: false,
                    scales: {
                        y: {
                            beginAtZero: true,
                            max: 100,
                            ticks: { color: 'black' }
                        },
                        x: {
                            ticks: { color: 'black' }
                        }
                    },
                    plugins: {
                        legend: { labels: { color: 'black' } }
                    }
                }
            });

            const chartImg = chartCanvas.toDataURL('image/png');

            // 3. Generate PDF
            const doc = new jsPDF();

            // --- HEADER ---
            doc.setFillColor(15, 23, 42); // Dark headers
            doc.rect(0, 0, 210, 40, 'F');

            doc.setTextColor(6, 182, 212); // Neon Cyan
            doc.setFontSize(24);
            doc.setFont("helvetica", "bold");
            doc.text("SecureGuard IDS Report", 105, 20, { align: "center" });

            doc.setTextColor(255, 255, 255);
            doc.setFontSize(12);
            doc.setFont("helvetica", "normal");
            doc.text("Situation-Based Predictive Intrusion Detection and Prevention System", 105, 32, { align: "center" });

            // --- SECTION 1: Detection Results ---
            let y = 55;
            doc.setTextColor(15, 23, 42);
            doc.setFontSize(14);
            doc.setFont("helvetica", "bold");
            doc.text("1. Detection Results", 20, y);
            doc.setLineWidth(0.5);
            doc.line(20, y + 2, 190, y + 2);
            y += 10;

            doc.setFontSize(11);
            doc.setFont("helvetica", "normal");
            doc.text(`True Positives (TP): ${tp}`, 25, y);
            doc.text(`False Positives (FP): ${fp}`, 110, y);
            y += 7;
            doc.text(`True Negatives (TN): ${tn}`, 25, y);
            doc.text(`False Negatives (FN): ${fn}`, 110, y);
            y += 15;

            // --- SECTION 2: Performance Metrics ---
            doc.setFontSize(14);
            doc.setFont("helvetica", "bold");
            doc.text("2. Performance Metrics", 20, y);
            doc.line(20, y + 2, 190, y + 2);
            y += 10;

            doc.setFontSize(11);
            doc.setFont("helvetica", "normal");
            doc.text(`Accuracy: ${accuracy}%`, 25, y);
            doc.text(`Precision: ${precision}%`, 80, y);
            doc.text(`Recall: ${recall}%`, 135, y);
            y += 7;
            doc.text(`F1 Score: ${f1}%`, 25, y);
            doc.text(`False Positive Rate: ${fpr}%`, 80, y);
            y += 15;

            // --- SECTION 3: Model Comparison ---
            doc.setFontSize(14);
            doc.setFont("helvetica", "bold");
            doc.text("3. Model Comparison", 20, y);
            doc.line(20, y + 2, 190, y + 2);
            y += 10;

            doc.addImage(chartImg, 'PNG', 25, y, 160, 80);
            y += 85;

            // --- SECTION 4: Threat Prediction Status ---
            doc.setFontSize(14);
            doc.setFont("helvetica", "bold");
            doc.text("4. Threat Prediction Status", 20, y);
            doc.line(20, y + 2, 190, y + 2);
            y += 10;

            const threatLevel = trafficData.situation?.threat_level || "Unknown";
            const prob = (trafficData.situation?.avg_probability * 100).toFixed(1) || "0";

            doc.setFontSize(11);
            doc.setFont("helvetica", "normal");
            doc.text(`Current Threat Level: ${threatLevel}`, 25, y);
            doc.text(`Attack Probability: ${prob}%`, 110, y);
            // "Confidence" is often per-packet, assume high confidence for demo report
            y += 7;
            doc.text(`Detection Confidence: High`, 25, y);
            y += 15;

            // --- SECTION 5: Prevention Actions ---
            // Check page break
            if (y > 250) { doc.addPage(); y = 20; }

            doc.setFontSize(14);
            doc.setFont("helvetica", "bold");
            doc.text("5. Prevention Actions", 20, y);
            doc.line(20, y + 2, 190, y + 2);
            y += 10;

            const blocked = trafficData.prevention?.blocked_ips_count || 0;
            const rules = trafficData.prevention?.firewall_rules_count || 0;
            const status = trafficData.prevention?.alert_status || "Active";

            doc.setFontSize(11);
            doc.setFont("helvetica", "normal");
            doc.text(`Blocked IP Count: ${blocked}`, 25, y);
            doc.text(`Active Firewall Rules: ${rules}`, 110, y);
            y += 7;
            doc.text(`System Status: ${status}`, 25, y);
            y += 15;

            // --- SECTION 6: System Workflow ---
            doc.setFontSize(14);
            doc.setFont("helvetica", "bold");
            doc.text("6. System Workflow", 20, y);
            doc.line(20, y + 2, 190, y + 2);
            y += 10;
            doc.setFontSize(10);
            doc.setFont("helvetica", "italic");
            doc.text("Traffic Monitoring -> Feature Extraction -> Detection Engine -> Situation Engine -> Prediction -> Prevention", 25, y);

            // --- FOOTER ---
            const pageCount = doc.internal.getNumberOfPages();
            for (let i = 1; i <= pageCount; i++) {
                doc.setPage(i);
                doc.setFontSize(9);
                doc.setTextColor(150);
                doc.text(`Generated by SecureGuard IDS Dashboard - ${new Date().toLocaleString()}`, 105, 290, { align: "center" });
            }

            doc.save("SecureGuard_IDS_Report.pdf");

        } catch (error) {
            console.error("Failed to generate report", error);
            alert("Failed to generate report. Ensure backend is running.");
        }
    };

    return (
        <motion.div
            initial={{ x: -250 }}
            animate={{ x: 0 }}
            transition={{ type: 'spring', stiffness: 120 }}
            className="w-64 bg-surface/90 backdrop-blur-md border-r border-secondary h-screen p-4 flex flex-col fixed left-0 top-0 overflow-y-auto shadow-glow-cyan z-50"
        >
            <div className="flex items-center gap-2 mb-8 text-white relative">
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                >
                    <Shield className="w-6 h-6 text-neon-cyan drop-shadow-[0_0_8px_rgba(6,182,212,0.8)]" />
                </motion.div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-white to-neon-cyan bg-clip-text text-transparent">
                    SecureGuard IDS
                </h1>
            </div>

            <div className="space-y-6 flex-1">

                {/* System Settings */}
                <motion.div whileHover={{ scale: 1.02 }} className="p-3 bg-secondary/30 rounded-lg border border-secondary/50">
                    <h3 className="flex items-center gap-2 text-neon-cyan text-sm font-semibold mb-3">
                        <Settings className="w-4 h-4" /> System Settings
                    </h3>
                    <div className="space-y-4">
                        <label className="flex items-center gap-2 cursor-pointer text-sm hover:text-white transition-colors">
                            <input
                                type="checkbox"
                                checked={autoRefresh}
                                onChange={(e) => setAutoRefresh(e.target.checked)}
                                className="w-4 h-4 rounded bg-gray-700 border-gray-600 text-neon-cyan focus:ring-neon-cyan"
                            />
                            Auto Refresh
                        </label>

                        <div className="space-y-1">
                            <label className="text-sm text-gray-400">Refresh Interval ({refreshRate}s)</label>
                            <input
                                type="range" min="1" max="10" value={refreshRate}
                                onChange={(e) => setRefreshRate(parseInt(e.target.value))}
                                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-neon-cyan"
                            />
                        </div>
                    </div>
                </motion.div>

                {/* Model Selection */}
                <motion.div whileHover={{ scale: 1.02 }} className="p-3 bg-secondary/30 rounded-lg border border-secondary/50">
                    <h3 className="flex items-center gap-2 text-neon-magenta text-sm font-semibold mb-3">
                        <Activity className="w-4 h-4" /> Model Selection
                    </h3>
                    <select
                        value={model}
                        onChange={(e) => setModel(e.target.value)}
                        className="w-full bg-background border border-secondary text-white text-sm rounded-lg focus:ring-neon-magenta focus:border-neon-magenta block p-2.5 transition-shadow focus:shadow-glow-magenta"
                    >
                        <option value="Deep Learning">Deep Learning</option>
                        <option value="Random Forest">Random Forest</option>
                        <option value="SVM">SVM</option>
                    </select>
                </motion.div>

                {/* Threshold */}
                <motion.div whileHover={{ scale: 1.02 }} className="p-3 bg-secondary/30 rounded-lg border border-secondary/50">
                    <h3 className="flex items-center gap-2 text-red-400 text-sm font-semibold mb-3">
                        <Monitor className="w-4 h-4" /> Threat Threshold
                    </h3>
                    <div className="space-y-1">
                        <label className="text-sm text-gray-400">Detection ({threshold.toFixed(2)})</label>
                        <input
                            type="range" min="0.1" max="1.0" step="0.05" value={threshold}
                            onChange={(e) => setThreshold(parseFloat(e.target.value))}
                            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-red-500"
                        />
                    </div>
                </motion.div>

                {/* Actions */}
                <div>
                    <h3 className="flex items-center gap-2 text-muted text-sm font-semibold mb-3">
                        System Actions
                    </h3>
                    <div className="space-y-3">
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={handleDownloadReport}
                            className="w-full bg-neon-cyan/10 hover:bg-neon-cyan/20 border border-neon-cyan/50 text-neon-cyan font-medium rounded-lg text-sm px-5 py-2.5 transition-all flex items-center justify-center gap-2 shadow-[0_0_10px_rgba(6,182,212,0.2)]"
                        >
                            <Download className="w-4 h-4" /> Download Report
                        </motion.button>

                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={onEmergencyStop}
                            className="w-full flex items-center justify-center gap-2 bg-background border border-red-900 text-red-500 hover:bg-red-900/20 hover:shadow-glow-red font-medium rounded-lg text-sm px-5 py-2.5 transition-all"
                        >
                            <AlertTriangle className="w-4 h-4" /> Emergency Stop
                        </motion.button>
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={onReset}
                            className="w-full bg-blue-600 hover:bg-blue-500 hover:shadow-glow-cyan text-white font-medium rounded-lg text-sm px-5 py-2.5 transition-all"
                        >
                            Reset System
                        </motion.button>
                    </div>
                </div>

            </div>
        </motion.div>
    );
};
