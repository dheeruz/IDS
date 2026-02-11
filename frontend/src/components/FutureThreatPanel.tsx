import React from 'react';
import { motion } from 'framer-motion';

interface FutureThreatPanelProps {
    prediction: {
        threat_level: string;
        probability: number;
        type: string;
        trend: string;
    } | null;
}

const FutureThreatPanel: React.FC<FutureThreatPanelProps> = ({ prediction }) => {
    if (!prediction) return null;

    const isHigh = prediction.threat_level === 'HIGH';
    const colorClass = isHigh ? 'text-red-400' : 'text-green-400';
    const bgClass = isHigh ? 'bg-red-500/10 border-red-500/30' : 'bg-green-500/10 border-green-500/30';

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-6 rounded-xl border border-white/10 backdrop-blur-md shadow-xl ${bgClass} transition-colors duration-500`}
        >
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                🔮 Future Attack Forecast <span className="text-xs opacity-60 font-normal">(Next 5 mins)</span>
            </h3>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-3 bg-black/20 rounded-lg">
                    <p className="text-xs text-slate-400 mb-1">Predicted Threat</p>
                    <p className={`text-xl font-bold ${colorClass}`}>{prediction.threat_level}</p>
                </div>

                <div className="p-3 bg-black/20 rounded-lg">
                    <p className="text-xs text-slate-400 mb-1">Probability</p>
                    <p className="text-xl font-bold flex items-end gap-1">
                        {(prediction.probability * 100).toFixed(1)}%
                        {isHigh && <span className="text-xs text-red-500 animate-pulse font-normal">WARING</span>}
                    </p>
                </div>

                <div className="p-3 bg-black/20 rounded-lg">
                    <p className="text-xs text-slate-400 mb-1">Likely Attack</p>
                    <p className="text-lg font-medium text-slate-100 truncate" title={prediction.type}>
                        {prediction.type}
                    </p>
                </div>

                <div className="p-3 bg-black/20 rounded-lg">
                    <p className="text-xs text-slate-400 mb-1">Trend</p>
                    <p className={`text-lg font-medium ${prediction.trend === 'Increasing' ? 'text-orange-400' : 'text-blue-400'}`}>
                        {prediction.trend} {prediction.trend === 'Increasing' ? '↗' : '↘'}
                    </p>
                </div>
            </div>
        </motion.div>
    );
};

export default FutureThreatPanel;
