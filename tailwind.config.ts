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
        "primary-foreground": "rgb(var(--color-on-primary) / <alpha-value>)",
        primary: {
          DEFAULT: "rgb(var(--color-primary) / <alpha-value>)",
          hover: "rgb(var(--color-primary-hover) / <alpha-value>)",
          muted: "rgb(var(--color-primary-muted) / <alpha-value>)",
        },
        secondary: "rgb(var(--color-secondary) / <alpha-value>)",
        tertiary: "rgb(var(--color-tertiary) / <alpha-value>)",
        error: "rgb(var(--color-error) / <alpha-value>)",
        warning: "rgb(var(--color-warning) / <alpha-value>)",
        success: "rgb(var(--color-success) / <alpha-value>)",
        background: "rgb(var(--color-bg) / <alpha-value>)",
        surface: {
          DEFAULT: "rgb(var(--color-surface) / <alpha-value>)",
          low: "rgb(var(--color-surface-low) / <alpha-value>)",
          container: "rgb(var(--color-surface-container) / <alpha-value>)",
          high: "rgb(var(--color-surface-high) / <alpha-value>)",
        },
        foreground: "rgb(var(--color-fg) / <alpha-value>)",
        "muted-foreground": "rgb(var(--color-fg-muted) / <alpha-value>)",
        subtle: "rgb(var(--color-fg-subtle) / <alpha-value>)",
        border: {
          DEFAULT: "rgb(var(--color-border) / <alpha-value>)",
          subtle: "rgb(var(--color-border-subtle) / <alpha-value>)",
          medium: "rgb(var(--color-border-medium) / <alpha-value>)",
        },
      },
      transitionDuration: { DEFAULT: "100ms" },
      boxShadow: {
        md: "0 2px 12px rgba(0,0,0,0.08)",
        lg: "inset 1px 6px 6px rgba(255,255,255,0.2), inset 0 0 0 rgba(255,255,255,0.35), 0 4px 12px rgba(0,0,0,0.02), 0 2px 12px rgba(0,0,0,0.03)",
        xl: "0 20px 40px -8px rgba(0,0,0,0.12)",
      },
      fontFamily: {
        sans: [
          "STK Bureau Sans",
          "DM Sans",
          "Noto Sans Devanagari",
          "Noto Sans Telugu",
          "Noto Sans Tamil",
          "Noto Sans Malayalam",
          "Noto Sans Kannada",
          "Noto Sans Bengali",
          "Noto Sans Gujarati",
          "Noto Sans Gurmukhi",
          "Noto Sans Oriya",
          "system-ui",
          "sans-serif",
        ],
        heading: [
          "STK Bureau Sans",
          "DM Sans",
          "Noto Sans Devanagari",
          "Noto Sans Telugu",
          "Noto Sans Tamil",
          "Noto Sans Malayalam",
          "Noto Sans Kannada",
          "Noto Sans Bengali",
          "Noto Sans Gujarati",
          "Noto Sans Gurmukhi",
          "Noto Sans Oriya",
          "system-ui",
          "sans-serif",
        ],
        mono: ["Apercu Mono Pro", "JetBrains Mono", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
