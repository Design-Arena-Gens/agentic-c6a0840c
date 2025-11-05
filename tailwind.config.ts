import type { Config } from "tailwindcss";
import defaultTheme from "tailwindcss/defaultTheme";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx}",
    "./src/components/**/*.{js,ts,jsx,tsx}",
    "./src/app/**/*.{js,ts,jsx,tsx}",
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#7C3AED",
          light: "#D6BCFA",
          dark: "#5B21B6"
        },
        surface: "#0D0F1A",
        accent: "#22D3EE"
      },
      fontFamily: {
        sans: ["Inter", ...defaultTheme.fontFamily.sans]
      },
      boxShadow: {
        glow: "0 10px 30px rgba(124, 58, 237, 0.3)",
        card: "0 10px 40px rgba(13, 15, 26, 0.45)"
      }
    }
  },
  plugins: []
};

export default config;
