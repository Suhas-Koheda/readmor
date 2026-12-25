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
        background: "var(--background)",
        foreground: "var(--foreground)",
        surface: {
          DEFAULT: "var(--surface)",
          low: "var(--surface-low)",
          container: "var(--surface-container)",
          high: "var(--surface-high)",
        },
        card: {
          DEFAULT: "var(--card)",
          foreground: "var(--card-foreground)",
        },
        muted: {
          DEFAULT: "var(--muted)",
          foreground: "var(--muted-foreground)",
        },
        subtle: "var(--subtle-foreground)",
        primary: {
          DEFAULT: "var(--primary)",
          light: "var(--primary-light)",
          hover: "var(--primary-hover)",
          foreground: "var(--primary-foreground)",
        },
        secondary: {
          DEFAULT: "var(--secondary)",
          foreground: "var(--secondary-foreground)",
        },
        variant: "var(--on-surface-variant)",
        border: "var(--border)",
        outline: "var(--outline)",
        ring: "var(--ring)",
        badge: {
          DEFAULT: "var(--badge-bg)",
          foreground: "var(--badge-fg)",
        },
        inverse: {
          DEFAULT: "var(--inverse-surface)",
          foreground: "var(--inverse-surface-foreground)",
        },
        gold: {
          DEFAULT: "#f1a22b",
          hover: "#df9321",
        },
        success: "#4caf50",
        warning: "#ff9900",
        destructive: {
          DEFAULT: "#f44336",
          foreground: "#ffffff",
        },
      },
      borderRadius: {
        none: "0px",
        sm: "var(--radius-sm)",
        DEFAULT: "var(--radius)",
        md: "var(--radius-md)",
        lg: "var(--radius-lg)",
        xl: "var(--radius-xl)",
        full: "var(--radius-full)",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
        heading: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
        mono: ["ui-monospace", "Cascadia Code", "Source Code Pro", "Menlo", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
