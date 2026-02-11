import React from 'react';
import axios from 'axios';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, Legend } from 'recharts';

// --- Types ---
interface HistoryItem {
    timestamp: string;
    packet_size: number;
    label: string;
}

interface ChartContainerProps {
    title: string;
    children: React.ReactNode;
}

const ChartContainer: React.FC<ChartContainerProps> = ({ title, children }) => (
    <div className="bg-surface p-4 rounded-xl border border-secondary h-[400px] flex flex-col">
        <h3 className="text-md font-bold text-white mb-4">{title}</h3>
        <div className="flex-1 w-full min-h-0">
            {children}
        </div>
    </div>
);

// --- Live Traffic Chart ---
interface LiveTrafficProps {
    data: HistoryItem[];
}

export const LiveTrafficChart: React.FC<LiveTrafficProps> = ({ data }) => {
    // We need to separate normal and malicious for multi-line or just color points
    // Recharts line chart is best with time on X.
    // To mimic the screenshot (green/red lines), we can try to structure data or just show packet size colored by type?
    // Actually screen shows two lines: Normal vs Malicious count maybe?
    // The original app plotted packet size vs time.

    // Let's create two series: Normal Traffic Packet Size, Malicious Traffic Packet Size
    // Since timestamps are unique, we might have gaps.
    // Better approach: separate arrays

    // For simplicity and robustness, let's map data to have 'normal' and 'malicious' keys val on same timestamp
    // OR just Plot points.

    // Let's stick to the visual: Green line for Normal, Red line for Malicious.
    // We'll filter data.

    const chartData = data.map(d => ({
        timestamp: d.timestamp,
        normal: d.label === 'Normal' ? d.packet_size : null,
        malicious: d.label === 'Malicious' ? d.packet_size : null,
    }));

    return (
        <ChartContainer title="Live Traffic Classification (Last 20 Hours)">
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                    <XAxis dataKey="timestamp" stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip
                        contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }}
                        itemStyle={{ color: '#fff' }}
                    />
                    <Legend />
                    <Line type="monotone" dataKey="normal" name="Normal Traffic" stroke="#22c55e" strokeWidth={2} dot={{ r: 4, fill: '#22c55e' }} connectNulls />
                    <Line type="monotone" dataKey="malicious" name="Malicious Traffic" stroke="#ef4444" strokeWidth={2} dot={{ r: 4, fill: '#ef4444', strokeWidth: 0 }} connectNulls />
                </LineChart>
            </ResponsiveContainer>
        </ChartContainer>
    );
};

// --- Distribution Pie Chart ---
interface DistributionProps {
    data: HistoryItem[];
}

export const DistributionChart: React.FC<DistributionProps> = ({ data }) => {
    const normalCount = data.filter(d => d.label === 'Normal').length;
    const maliciousCount = data.filter(d => d.label === 'Malicious').length;

    const pieData = [
        { name: 'Malicious Traffic', value: maliciousCount, color: '#ef4444' },
        { name: 'Normal Traffic', value: normalCount, color: '#22c55e' },
    ];

    return (
        <div className="flex bg-surface p-4 rounded-xl border border-secondary h-[400px]">
            <div className="flex-1 flex flex-col justify-center">
                <h3 className="text-md font-bold text-white mb-2">Current Traffic Distribution</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                        <Pie
                            data={pieData}
                            cx="50%" cy="50%"
                            innerRadius={60} outerRadius={100}
                            paddingAngle={5}
                            dataKey="value"
                        >
                            {pieData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Pie>
                        <Tooltip />
                        <Legend verticalAlign="middle" align="right" layout="vertical" />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>
    )
}

// --- Confusion Matrix ---
// Custom heatmap using grid since Recharts doesn't do heatmaps well natively
// Helper provided by user
export function computeMetrics({ TP, TN, FP, FN }: { TP: number, TN: number, FP: number, FN: number }) {
    const total = TP + TN + FP + FN;

    const accuracy = total ? (TP + TN) / total : 0;
    const precision = (TP + FP) ? TP / (TP + FP) : 0;
    const recall = (TP + FN) ? TP / (TP + FN) : 0;
    const f1 =
        (precision + recall)
            ? (2 * precision * recall) / (precision + recall)
            : 0;
    const fpr = (FP + TN) ? FP / (FP + TN) : 0;

    return {
        accuracy: (accuracy * 100).toFixed(1),
        precision: (precision * 100).toFixed(1),
        recall: (recall * 100).toFixed(1),
        f1: (f1 * 100).toFixed(1),
        falsePositiveRate: (fpr * 100).toFixed(1),
    };
}

export const ConfusionMatrix = () => {
    const [data, setData] = React.useState<any>(null);

    React.useEffect(() => {
        const fetchData = () => {
            axios.get('http://localhost:8000/api/stats/confusion_matrix')
                .then(res => setData(res.data))
                .catch(err => console.error(err));
        }
        fetchData();
        const interval = setInterval(fetchData, 2000); // Poll for dynamic updates
        return () => clearInterval(interval);
    }, []);

    if (!data) return <div className="text-white p-4">Loading stats...</div>;

    const { matrix } = data;
    // matrix: [[tn, fp], [fn, tp]]
    const tn = matrix[0][0];
    const fp = matrix[0][1];
    const fn = matrix[1][0];
    const tp = matrix[1][1];

    // Calculate metrics on frontend using the helper
    const metrics = computeMetrics({ TP: tp, TN: tn, FP: fp, FN: fn });

    return (
        <ChartContainer title="Confusion Matrix & Performance Metrics">
            <div className="w-full h-full flex flex-col items-center overflow-auto">
                {/* Matrix Viz */}
                <div className="flex flex-col items-center justify-center mb-6">
                    <div className="relative">
                        <div className="absolute -left-8 top-1/2 -translate-y-1/2 -rotate-90 text-sm font-bold text-gray-400">True Label</div>
                        <div className="grid grid-rows-2 gap-2">
                            <div className="flex gap-2">
                                <div className="w-24 h-24 bg-[#082f49] flex items-center justify-center rounded text-white text-xl font-bold flex-col border border-blue-900">
                                    {tn}
                                    <span className="text-[10px] text-blue-300 font-normal">Normal (TN)</span>
                                </div>
                                <div className="w-24 h-24 bg-blue-50/5 flex items-center justify-center rounded text-blue-100 text-xl font-bold flex-col border border-white/10">
                                    {fp}
                                    <span className="text-[10px] text-blue-300/50 font-normal">Attack (FP)</span>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <div className="w-24 h-24 bg-blue-50/5 flex items-center justify-center rounded text-blue-100 text-xl font-bold flex-col border border-white/10">
                                    {fn}
                                    <span className="text-[10px] text-blue-300/50 font-normal">Normal (FN)</span>
                                </div>
                                <div className="w-24 h-24 bg-[#082f49] flex items-center justify-center rounded text-white text-xl font-bold flex-col border border-blue-900">
                                    {tp}
                                    <span className="text-[10px] text-blue-300 font-normal">Attack (TP)</span>
                                </div>
                            </div>
                        </div>
                        <div className="text-center mt-2 text-sm font-bold text-gray-400">Predicted Label</div>
                    </div>
                </div>

                {/* Metrics Grid */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 w-full px-4">
                    <MetricBox label="Accuracy" value={metrics.accuracy + '%'} color="text-white" />
                    <MetricBox label="Precision" value={metrics.precision + '%'} color="text-blue-400" />
                    <MetricBox label="Recall" value={metrics.recall + '%'} color="text-green-400" />
                    <MetricBox label="F1 Score" value={metrics.f1 + '%'} color="text-purple-400" />
                    <MetricBox label="False Pos Rate" value={metrics.falsePositiveRate + '%'} color="text-red-400" />
                </div>

            </div>
        </ChartContainer>
    )
}

const MetricBox = ({ label, value, color }: { label: string, value: string, color: string }) => (
    <div className="bg-white/5 border border-white/10 rounded-lg p-3 text-center backdrop-blur-sm">
        <p className="text-xs text-slate-400 mb-1">{label}</p>
        <p className={`text-lg font-bold ${color}`}>{value}</p>
    </div>
);

// --- Model Accuracy ---
export const ModelAccuracyChart = () => {
    const data = [
        { name: 'Random Forest', acc: 0.92, fill: '#2563eb' },
        { name: 'SVM', acc: 0.88, fill: '#f97316' },
        { name: 'Deep Learning', acc: 0.945, fill: '#22c55e' },
    ];

    return (
        <ChartContainer title="Model Accuracy Comparison">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data}>
                    <XAxis dataKey="name" stroke="#9ca3af" tickLine={false} axisLine={false} />
                    <YAxis domain={[0.8, 1]} stroke="#9ca3af" tickLine={false} axisLine={false} hide />
                    <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ backgroundColor: '#1f2937', borderRadius: '8px' }} />
                    <Bar dataKey="acc" radius={[8, 8, 0, 0]}>
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </ChartContainer>
    )
}
