export default {
    content: ['./index.html', './src/**/*.{ts,tsx}'],
    theme: {
        extend: {
            colors: {
                surface: '#081120',
                panel: '#0f1b31',
                accent: '#7dd3fc',
                accentStrong: '#38bdf8',
            },
            boxShadow: {
                glow: '0 0 0 1px rgba(125, 211, 252, 0.15), 0 18px 60px rgba(14, 116, 144, 0.25)',
            },
        },
    },
    plugins: [],
};
