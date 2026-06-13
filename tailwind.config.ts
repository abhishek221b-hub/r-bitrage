import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["Fraunces", "Georgia", "serif"],
        sans: ["Mulish", "system-ui", "sans-serif"],
      },
      colors: {
        cream: { DEFAULT: "#F4EEE1", 100: "#FBF8F0", 200: "#F4EEE1", 300: "#ECE3D0" },
        ivory: "#FCFAF3",
        ink: "#2B2722",
        taupe: { DEFAULT: "#7C7263", light: "#9A9081", dark: "#5A5147" },
        gold: { DEFAULT: "#B08D4F", light: "#C9A961", dark: "#8A6D38", soft: "#E7DCC2" },
        navy: { DEFAULT: "#16243F", light: "#26395C" },
        sage: { DEFAULT: "#3F7A5E", light: "#5C9678" },
        clay: { DEFAULT: "#B5543F", light: "#C97A66" },
        line: { DEFAULT: "#E6DBC6", soft: "#EFE7D7" },
      },
      boxShadow: {
        card: "0 1px 2px rgba(43, 39, 34, 0.04), 0 10px 30px -12px rgba(43, 39, 34, 0.12)",
        lift: "0 2px 6px rgba(43, 39, 34, 0.05), 0 20px 44px -16px rgba(43, 39, 34, 0.20)",
        glow: "0 10px 30px -8px rgba(176, 141, 79, 0.45)",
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
