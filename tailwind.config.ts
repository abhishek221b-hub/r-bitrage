import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["Space Grotesk", "sans-serif"],
        sans: ["Inter", "sans-serif"],
      },
      colors: {
        ink: { 950: "#04060d", 900: "#080c16", 800: "#0d1322", 700: "#141c30" },
        saver: { DEFAULT: "#34d399", dim: "#10b981", glow: "#6ee7b7" },
        accent: { violet: "#8b5cf6", cyan: "#22d3ee", amber: "#fbbf24", rose: "#fb7185" },
      },
      boxShadow: {
        glow: "0 10px 40px -10px rgba(52, 211, 153, 0.45)",
        card: "0 10px 30px -12px rgba(0, 0, 0, 0.55)",
        lift: "0 20px 48px -16px rgba(0, 0, 0, 0.6)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
      },
      animation: {
        "fade-up": "fade-up 0.6s cubic-bezier(0.16, 1, 0.3, 1) both",
        "fade-in": "fade-in 0.4s ease both",
      },
    },
  },
  plugins: [],
} satisfies Config;
