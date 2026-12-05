import type { Config } from "tailwindcss";

/**
 * Design tokens. Colors are defined once as CSS variables in globals.css
 * (so shaders, inline styles, and Tailwind all read the same values) and
 * exposed here with alpha support.
 */
const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    screens: {
      sm: "640px",
      md: "768px",
      lg: "1024px",
      xl: "1280px",
      "2xl": "1536px",
    },
    extend: {
      colors: {
        night: {
          DEFAULT: "rgb(var(--c-night) / <alpha-value>)",
          2: "rgb(var(--c-night-2) / <alpha-value>)",
        },
        volt: "rgb(var(--c-volt) / <alpha-value>)",
        glow: "rgb(var(--c-glow) / <alpha-value>)",
        ink: {
          DEFAULT: "rgb(var(--c-ink) / <alpha-value>)",
          muted: "rgb(var(--c-ink-muted) / <alpha-value>)",
        },
        line: "rgb(var(--c-glow) / 0.12)",
        "line-strong": "rgb(var(--c-glow) / 0.24)",
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      fontSize: {
        // Fluid editorial scale
        mega: ["clamp(3.4rem, 10.6vw, 10.75rem)", { lineHeight: "0.84", letterSpacing: "-0.055em" }],
        "display-1": ["clamp(2.75rem, 7.4vw, 7.5rem)", { lineHeight: "0.9", letterSpacing: "-0.045em" }],
        "display-2": ["clamp(2.15rem, 4.8vw, 4.75rem)", { lineHeight: "0.96", letterSpacing: "-0.035em" }],
        "display-3": ["clamp(1.6rem, 2.7vw, 2.6rem)", { lineHeight: "1.06", letterSpacing: "-0.025em" }],
        statement: ["clamp(1.65rem, 3vw, 2.9rem)", { lineHeight: "1.12", letterSpacing: "-0.01em" }],
        label: ["0.72rem", { lineHeight: "1.2", letterSpacing: "0.18em" }],
      },
      spacing: {
        gutter: "var(--gutter)",
        section: "clamp(6rem, 14vw, 13rem)",
      },
      maxWidth: {
        shell: "90rem",
        prose: "38rem",
      },
      transitionTimingFunction: {
        expo: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
      transitionDuration: {
        600: "600ms",
        900: "900ms",
      },
    },
  },
  plugins: [],
};

export default config;
