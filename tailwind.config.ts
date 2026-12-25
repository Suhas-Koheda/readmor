import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: {
          50: "#FAF7F2",
          100: "#F4EFE6",
          200: "#E8DFD1",
          300: "#D7C9B4",
        },
        ink: {
          900: "#1F1A17",
          700: "#4A413A",
          500: "#756A61",
          300: "#A3988E",
        },
        accent: {
          terracotta: "#B5482E",
          sage: "#3E6254",
          ochre: "#9C6B28",
        },
      },
      fontFamily: {
        serif: ["Georgia", "Cambria", "Times New Roman", "serif"],
        sans: ["system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
