import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  "#eef7ff",
          100: "#d9ecff",
          200: "#bcdcff",
          300: "#8ec6ff",
          400: "#59a6ff",
          500: "#2f87ff",
          600: "#1769e0",
          700: "#1455b8",
          800: "#164992",
          900: "#173f74",
          950: "#0f2851",
        },
        risk: {
          baixo: "#16a34a",
          moderado: "#eab308",
          alto: "#f97316",
          critico: "#dc2626",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(15,23,42,0.04), 0 1px 6px rgba(15,23,42,0.05)",
      },
    },
  },
  plugins: [],
};

export default config;
