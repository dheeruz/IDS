import React from 'react';
import { motion } from 'framer-motion';

const DatasetInfoPanel: React.FC = () => {
    return (
        <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-surface p-4 rounded-xl border border-secondary mb-6 relative overflow-hidden group"
        >
            <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="text-neon-cyan">
                    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                    <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
                    <line x1="12" y1="22.08" x2="12" y2="12"></line>
                </svg>
            </div>

            <h3 className="text-md font-bold text-white mb-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-neon-cyan animate-pulse"></span>
                Dataset Transparency
            </h3>

            <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                    <p className="text-slate-400 text-xs">Benchmark Dataset</p>
                    <p className="text-white font-mono font-bold">CICIDS2017</p>
                </div>
                <div>
                    <p className="text-slate-400 text-xs">Total Samples</p>
                    <p className="text-white font-mono">1.2 Million</p>
                </div>
                <div className="col-span-2">
                    <p className="text-slate-400 text-xs">Attack Classes Covered</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                        {['DDoS', 'PortScan', 'Botnet', 'Brute Force', 'Web Attack'].map(tag => (
                            <span key={tag} className="px-1.5 py-0.5 rounded bg-blue-500/10 border border-blue-500/20 text-blue-300 text-[10px]">
                                {tag}
                            </span>
                        ))}
                    </div>
                </div>
                <div>
                    <p className="text-slate-400 text-xs">Training Split</p>
                    <div className="flex items-center gap-2 mt-1">
                        <div className="h-2 w-full bg-slate-700 rounded-full overflow-hidden flex">
                            <div className="h-full bg-neon-cyan w-[70%]" title="Train 70%"></div>
                            <div className="h-full bg-slate-500 w-[30%]" title="Test 30%"></div>
                        </div>
                        <span className="text-[10px] text-slate-300">70/30</span>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default DatasetInfoPanel;
