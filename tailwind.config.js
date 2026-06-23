/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#4fa3f7",
        "cs-deep":    "#0a0a0a",
        "cs-panel":   "#0e0e0e",
        "cs-surface": "#141414",
        "cs-raised":  "#1a1a1a",
        "cs-muted":   "#222222",
        "cs-border":  "#2a2a2a",
        "cs-fg":      "#e8e8e8",
        "cs-ghost":   "#b0b0b0",
        "cs-dim":     "#888888",
        "cs-blue":    "#2d7dd2",
        "cs-blue-bright": "#4fa3f7",
        "cs-gold-warm":   "#e0b754",
        "cs-danger":      "#c0392b",   // red — delete / ban / error states
        "cs-success":     "#27ae60",   // green — unban / positive states
        "cs-warning":     "#e0a030",   // amber — ban confirmation / caution states
      },
      animation: {
        "fade-in": "fade-in 200ms linear",
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: 0 },
          "100%": { opacity: 1 },
        },
      },
    },
  },
  plugins: [],
};
