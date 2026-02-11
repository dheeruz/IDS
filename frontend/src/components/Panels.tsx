import React from 'react';
import clsx from 'clsx';
import { motion } from 'framer-motion';

interface Prediction {
    label: string;
    probability: number;
}

interface TrafficItem {
    src_ip: string;
    protocol: string;
    timestamp: string;
}

interface PanelProps {
    latestPrediction: Prediction | null;
    latestTraffic: TrafficItem | null;
    blockedIPs: string[];
    alertStatus: string;
    ruleCount: number;
}

export const ThreatPanel: React.FC<PanelProps> = ({ latestPrediction, latestTraffic, blockedIPs, alertStatus, ruleCount }) => {
    const isAttack = latestPrediction?.label === "Malicious";

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">

            {/* Predicted Threat Panel - Spans 2 cols */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="lg:col-span-2 bg-surface/50 backdrop-blur rounded-xl border border-secondary p-6 shadow-lg hover:shadow-cyan-500/10 transition-shadow"
            >
                <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                    <span className="bg-neon-cyan text-black font-bold text-xs px-2 py-1 rounded">2</span>
                    Predicted Threat Panel
                </h3>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    <div>
                        <p className="text-muted text-xs uppercase font-bold mb-1">Attack Type</p>
                        <p className={clsx("text-xl font-medium", isAttack ? "text-neon-magenta animate-pulse" : "text-white")}>
                            {latestPrediction?.label || "Analyzing..."}
                        </p>
                        {isAttack && <p className="text-xs text-red-500 mt-1">DDoS Pattern Detected</p>}
                    </div>
                    <div>
                        <p className="text-muted text-xs uppercase font-bold mb-1">Attack Probability</p>
                        <p className={clsx("text-2xl font-bold", isAttack ? "text-red-500" : "text-neon-cyan")}>
                            {latestPrediction ? `${(latestPrediction.probability * 100).toFixed(1)}%` : "0%"}
                        </p>
                        <p className="text-xs text-neon-cyan mt-1 flex items-center">↑ 0.2%</p>
                    </div>
                    <div>
                        <p className="text-muted text-xs uppercase font-bold mb-1">Model Confidence</p>
                        <p className="text-2xl text-white font-bold">{latestPrediction ? latestPrediction.probability.toFixed(2) : "0.00"}</p>
                        <p className="text-xs text-neon-cyan mt-1">↑ 0.04</p>
                    </div>
                    <div>
                        <p className="text-muted text-xs uppercase font-bold mb-1">Detection Time</p>
                        <p className="text-xl text-white font-medium font-mono">
                            {latestTraffic ? latestTraffic.timestamp : "--:--:--"}
                        </p>
                    </div>
                </div>
            </motion.div>

            {/* Action Taken Panel - Spans 1 col */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="bg-surface/50 backdrop-blur rounded-xl border border-secondary p-6 shadow-lg hover:shadow-magenta-500/10 transition-shadow"
            >
                <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                    <span className="bg-neon-magenta text-white text-xs px-2 py-1 rounded">3</span>
                    Action Taken Panel
                </h3>

                <div className="space-y-6">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-muted text-xs uppercase font-bold mb-2">Blocked IPs:</p>
                            <div className="space-y-1">
                                {blockedIPs.length > 0 ? (
                                    blockedIPs.slice(-4).map((ip, i) => (
                                        <motion.div
                                            key={`${ip}-${i}`}
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            className="flex items-center gap-2 text-sm text-red-400 font-mono"
                                        >
                                            <span>🚫</span> {ip}
                                        </motion.div>
                                    ))
                                ) : (
                                    <span className="text-sm text-gray-500">None</span>
                                )}
                            </div>
                        </div>

                        <div className="text-right">
                            <p className="text-muted text-xs uppercase font-bold mb-1">Firewall Rules</p>
                            <p className="text-3xl font-bold text-white">{ruleCount}</p>
                            <p className="text-xs text-neon-cyan">+2</p>
                        </div>
                    </div>

                    <div className="pt-4 border-t border-gray-700">
                        <div className="flex justify-between items-center">
                            <p className="text-muted text-xs uppercase font-bold">Alert Status</p>
                            <div className="flex items-center gap-2">
                                <div className={`w-3 h-3 rounded-full ${alertStatus === 'Normal' ? 'bg-neon-cyan shadow-glow-cyan' : 'bg-red-500 shadow-glow-red animate-ping'}`}></div>
                                <span className={clsx("text-xl font-bold", alertStatus === 'Normal' ? "text-neon-cyan" : "text-red-500")}>
                                    {alertStatus}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </motion.div>

        </div>
    )
}
