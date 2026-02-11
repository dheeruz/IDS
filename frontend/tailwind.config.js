/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                background: "#0e1117",
                surface: "#1f2937",
                primary: "#ef4444",
                secondary: "#374151",
                text: "#fafafa",
                muted: "#9ca3af",
                "neon-cyan": "#06b6d4",
                "neon-magenta": "#d946ef",
            },
            boxShadow: {
                'glow-cyan': '0 0 10px rgba(6, 182, 212, 0.5)',
                'glow-magenta': '0 0 10px rgba(217, 70, 239, 0.5)',
                'glow-red': '0 0 10px rgba(239, 68, 68, 0.5)',
            },
            animation: {
                'pulse-fast': 'pulse 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite',
            }
        },
    },
    plugins: [],
}
