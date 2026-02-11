import React from 'react';
import { ArrowUp, ArrowDown, ShieldAlert, Activity, Lock, Server } from 'lucide-react';

interface StatProps {
    label: string;
    value: string | number;
    change?: string;
    isPositive?: boolean;
    icon?: React.ReactNode;
}

const StatCard: React.FC<StatProps> = ({ label, value, change, isPositive, icon }) => (
    <div className="bg-surface p-5 rounded-xl border border-secondary shadow-lg">
        <div className="flex justify-between items-start">
            <div>
                <p className="text-muted text-sm font-medium mb-1">{label}</p>
                <h3 className="text-2xl font-bold text-white">{value}</h3>
            </div>
            <div className={`p-2 rounded-lg bg-background ${isPositive === false ? 'text-red-500' : 'text-primary'}`}>
                {icon}
            </div>
        </div>
        {change && (
            <div className="flex items-center mt-2 text-xs">
                <span className={`flex items-center font-medium ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
                    {isPositive ? <ArrowUp className="w-3 h-3 mr-1" /> : <ArrowDown className="w-3 h-3 mr-1" />}
                    {change}
                </span>
                <span className="text-gray-500 ml-2">from last hour</span>
            </div>
        )}
    </div>
);

interface MetricsProps {
    threatLevel: string;
    probability: number;
    blockedCount: number;
    newBlocks: number;
    ruleCount: number;
}

export const MetricsRow: React.FC<MetricsProps> = ({ threatLevel, probability, blockedCount, newBlocks, ruleCount }) => {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <StatCard
                label="Current Threat Level"
                value={threatLevel}
                isPositive={threatLevel === "Normal"}
                icon={<ShieldAlert className={threatLevel === "Normal" ? "text-green-500" : "text-red-500"} />}
            />
            <StatCard
                label="Attack Probability"
                value={`${(probability * 100).toFixed(1)}%`}
                isPositive={probability < 0.5}
                icon={<Activity />}
            />
            <StatCard
                label="Blocked IPs"
                value={blockedCount}
                change={`+${newBlocks}`}
                isPositive={true}
                icon={<Lock />}
            />
            <StatCard
                label="Active Firewall Rules"
                value={ruleCount}
                icon={<Server />}
            />
        </div>
    );
};
