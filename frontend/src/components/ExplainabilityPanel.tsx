import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface ExplainabilityPanelProps {
    explanation: {
        summary: string;
        reasons: string[];
    } | null;
    prediction: any;
}

const ExplainabilityPanel: React.FC<ExplainabilityPanelProps> = ({ explanation, prediction }) => {
    if (!explanation || !prediction) return null;

    const isMalicious = prediction.label === 'Malicious';

    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className={`p-6 rounded-xl border backdrop-blur-md shadow-xl transition-colors duration-500 h-full ${isMalicious ? 'bg-red-500/5 border-red-500/20' : 'bg-blue-500/5 border-blue-500/20'
                }`}
        >
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                🧠 Explainable AI <span className="text-xs opacity-60 font-normal">(XAI Analysis)</span>
            </h3>

            <div className="mb-4">
                <p className="text-sm text-slate-400 mb-1">Decision Summary</p>
                <p className={`text-lg font-medium ${isMalicious ? 'text-red-400' : 'text-blue-400'}`}>
                    {explanation.summary}
                </p>
            </div>

            {isMalicious && (
                <div>
                    <p className="text-sm text-slate-400 mb-2">Top Risk Factors (SHAP Attribution)</p>
                    <ul className="space-y-2">
                        <AnimatePresence>
                            {explanation.reasons.map((reason, idx) => (
                                <motion.li
                                    key={idx}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: idx * 0.1 }}
                                    className="flex items-center gap-2 text-slate-200 bg-black/20 p-2 rounded border border-white/5"
                                >
                                    <span className="text-red-500 text-xs">●</span>
                                    {reason}
                                </motion.li>
                            ))}
                        </AnimatePresence>
                    </ul>
                </div>
            )}

            {!isMalicious && (
                <div className="flex items-center justify-center h-32 opacity-50">
                    <p className="text-sm text-slate-500 italic">No anomalies detected.</p>
                </div>
            )}
        </motion.div>
    );
};

export default ExplainabilityPanel;
