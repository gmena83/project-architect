import type { Config } from "tailwindcss";

/**
 * Flynn.dude / Tech Zen Design System
 * Per UI.md §2-4: Exact palette, typography, and layout tokens
 */

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      // ─── Colors (UI.md §2) ──────────────────────────────────────
      colors: {
        // Base & Background (70%)
        void: "#020408",
        "grid-dark": "#040C14",
        // Primary & Tech Accents (20%)
        flynn: "#00C8FF",
        "grid-blue": "#0080AA",
        circuit: "rgba(0, 200, 255, 0.16)",
        // Secondary & Wisdom Accents (10%)
        amber: "#C8892A",
        "dude-gold": "#E8C547",
        // Text & Feedback
        beam: "#E8F4FF",
        muted: "#8AACB8",
        "code-green": "#3DFF8F",
      },
      // ─── Typography (UI.md §3) ──────────────────────────────────
      fontFamily: {
        display: ["var(--font-orbitron)", "sans-serif"],
        serif: ["var(--font-fraunces)", "serif"],
        mono: ["var(--font-jetbrains)", "monospace"],
      },
      fontSize: {
        // UI.md §3 scale
        hero: ["clamp(2.5rem, 6vw, 5rem)", { lineHeight: "1.1", fontWeight: "900" }],
        section: ["clamp(1.5rem, 3vw, 2.4rem)", { lineHeight: "1.2", fontWeight: "700" }],
        card: ["1.25rem", { lineHeight: "1.3", fontWeight: "700" }],
        pearl: ["1.15rem", { lineHeight: "1.5", fontWeight: "400" }],
        body: ["0.83rem", { lineHeight: "1.6", fontWeight: "300" }],
        label: ["0.58rem", { lineHeight: "1.4", fontWeight: "400", letterSpacing: "0.1em" }],
        code: ["0.83rem", { lineHeight: "1.5", fontWeight: "700" }],
      },
      // ─── Layout (UI.md §4) ──────────────────────────────────────
      maxWidth: {
        container: "80rem",
      },
      // ─── Effects ────────────────────────────────────────────────
      boxShadow: {
        "glow-sm": "0 0 10px rgba(0, 200, 255, 0.3)",
        glow: "0 0 15px rgba(0, 200, 255, 0.4)",
        "glow-lg": "0 0 25px rgba(0, 200, 255, 0.5)",
        "glow-amber": "0 0 15px rgba(200, 137, 42, 0.4)",
      },
      // ─── Animations ─────────────────────────────────────────────
      keyframes: {
        "pulse-glow": {
          "0%, 100%": { boxShadow: "0 0 8px rgba(0, 200, 255, 0.2)" },
          "50%": { boxShadow: "0 0 20px rgba(0, 200, 255, 0.5)" },
        },
      },
      animation: {
        "pulse-glow": "pulse-glow 2s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
export default config;
