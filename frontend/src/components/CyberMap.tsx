import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { geoMercator, geoPath } from 'd3-geo';
import * as topojson from 'topojson-client'; // Import topojson-client
// We'll use a local simplified world geometry or fetch slightly larger one. 
// For stability, we can embed a very simplified geometry or fetch. 
// Let's use standard fetch pattern but handle loading state. 
// Actually, to avoid async complexity causing blank screens, let's use a very simplified embedded JSON if possible or just fetch gracefully.
// Better: Fetch it.
import worldTopology from './world-110m.json'; // This is TopoJSON

interface CyberMapProps {
    attacks: {
        src_ip: string;
        type: string;
        src_lat?: number;
        src_lng?: number;
        city?: string;
        severity?: "High" | "Medium" | "Low";
    }[];
}

const getSeverityColor = (severity?: string) => {
    switch (severity) {
        case "High": return "#ef4444"; // Red
        case "Medium": return "#f97316"; // Orange
        case "Low": return "#eab308"; // Yellow
        default: return "#ef4444"; // Default Red
    }
}

export const CyberMap: React.FC<CyberMapProps> = ({ attacks }) => {
    // Convert TopoJSON to GeoJSON features
    const features = useMemo(() => {
        // @ts-ignore
        return topojson.feature(worldTopology, worldTopology.objects.countries).features;
    }, []);

    // Projection setup
    const projection = useMemo(() => {
        return geoMercator()
            .scale(100)
            .translate([800 / 2, 450 / 2]); // Fit to container roughly
    }, []);

    const pathGenerator = useMemo(() => geoPath().projection(projection), [projection]);

    // Valid attacks
    const validAttacks = attacks.filter(a => a.src_lat !== undefined && a.src_lng !== undefined);

    return (
        <div className="relative bg-[#081018] rounded-xl border border-secondary p-4 h-[500px] overflow-hidden flex flex-col items-center justify-center shadow-lg w-full">
            <h3 className="absolute top-4 left-4 text-neon-cyan font-bold tracking-widest text-sm uppercase flex items-center gap-2 z-10">
                <span className="w-2 h-2 bg-red-500 rounded-full animate-ping"></span>
                Global Threat Map
            </h3>

            {/* Grid Background */}
            <div className="absolute inset-0 opacity-10 pointer-events-none"
                style={{ backgroundImage: 'linear-gradient(#1f2937 1px, transparent 1px), linear-gradient(90deg, #1f2937 1px, transparent 1px)', backgroundSize: '40px 40px' }}>
            </div>

            <svg viewBox="0 0 800 450" className="w-full h-full">
                {/* World Map Paths */}
                <g>
                    {features.map((feature: any, i: number) => (
                        <path
                            key={i}
                            d={pathGenerator(feature) || ""}
                            fill="#1f2937"
                            stroke="#374151"
                            strokeWidth="0.5"
                            className="hover:fill-gray-700 transition-colors duration-300"
                        />
                    ))}
                </g>

                {/* Connectors & Markers */}
                {validAttacks.map((attack, i) => {
                    const [cx, cy] = projection([attack.src_lng!, attack.src_lat!]) || [0, 0];
                    const [targetX, targetY] = projection([-98, 38]) || [0, 0]; // Approximate Target (USA)
                    const color = getSeverityColor(attack.severity);

                    return (
                        <g key={i}>
                            {/* Attack Line */}
                            <motion.line
                                x1={cx} y1={cy}
                                x2={targetX} y2={targetY}
                                stroke={color}
                                strokeWidth="1"
                                strokeOpacity="0.4"
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ duration: 1, repeat: Infinity, repeatType: 'reverse' }}
                            />

                            {/* Source Dot */}
                            <Marker cx={cx} cy={cy} city={attack.city} color={color} />
                        </g>
                    );
                })}

                {/* Target Node (Central Server) */}
                <g transform={`translate(${projection([-98, 38])})`}>
                    <circle r={4} fill="#06b6d4" className="shadow-expect" />
                    <circle r={8} stroke="#06b6d4" strokeWidth="1" fill="none" className="animate-ping opacity-75" />
                </g>

            </svg>

            {/* Overlay Stats */}
            <div className="absolute bottom-4 right-4 bg-black/60 backdrop-blur p-2 rounded border border-gray-700 text-xs text-neon-cyan font-mono pointer-events-none">
                <p>ACTIVE_THREATS: {validAttacks.length}</p>
                <p>GEO_LOCATIONS: {new Set(validAttacks.map(a => a.city)).size}</p>
            </div>
        </div>
    );
};

const Marker = ({ cx, cy, city, color }: { cx: number, cy: number, city?: string, color: string }) => (
    <g transform={`translate(${cx}, ${cy})`}>
        <motion.circle
            r={3}
            fill={color}
            stroke="#fff"
            strokeWidth={1}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
        />
        <motion.circle
            r={8}
            fill="transparent"
            stroke={color}
            strokeWidth={1}
            animate={{ scale: [1, 2], opacity: [0.5, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
        />
        {city && <text y={-10} textAnchor="middle" className="text-[8px] fill-white font-bold uppercase tracking-wider">{city}</text>}
    </g>
);
