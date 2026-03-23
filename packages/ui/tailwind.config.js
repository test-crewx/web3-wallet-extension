/** @type {import('tailwindcss').Config} */
export default {
  content: ["./src/**/*.{ts,tsx}", "./index.html"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        wallet: {
          primary: "var(--wallet-primary)",
          "primary-hover": "var(--wallet-primary-hover)",
          "primary-active": "var(--wallet-primary-active)",
          secondary: "var(--wallet-secondary)",
          "secondary-hover": "var(--wallet-secondary-hover)",
          danger: "var(--wallet-danger)",
          "danger-hover": "var(--wallet-danger-hover)",
          warning: "var(--wallet-warning)",
          success: "var(--wallet-success)",
          info: "var(--wallet-info)",
          bg: "var(--wallet-bg)",
          "bg-secondary": "var(--wallet-bg-secondary)",
          "bg-elevated": "var(--wallet-bg-elevated)",
          surface: "var(--wallet-surface)",
          "surface-hover": "var(--wallet-surface-hover)",
          border: "var(--wallet-border)",
          "border-focus": "var(--wallet-border-focus)",
          text: "var(--wallet-text)",
          "text-secondary": "var(--wallet-text-secondary)",
          "text-tertiary": "var(--wallet-text-tertiary)",
          "text-inverse": "var(--wallet-text-inverse)",
          overlay: "var(--wallet-overlay)",
        },
      },
      spacing: {
        "wallet-xs": "var(--wallet-space-xs)",
        "wallet-sm": "var(--wallet-space-sm)",
        "wallet-md": "var(--wallet-space-md)",
        "wallet-lg": "var(--wallet-space-lg)",
        "wallet-xl": "var(--wallet-space-xl)",
        "wallet-2xl": "var(--wallet-space-2xl)",
      },
      fontSize: {
        "wallet-xs": ["var(--wallet-font-xs)", { lineHeight: "var(--wallet-leading-xs)" }],
        "wallet-sm": ["var(--wallet-font-sm)", { lineHeight: "var(--wallet-leading-sm)" }],
        "wallet-base": ["var(--wallet-font-base)", { lineHeight: "var(--wallet-leading-base)" }],
        "wallet-lg": ["var(--wallet-font-lg)", { lineHeight: "var(--wallet-leading-lg)" }],
        "wallet-xl": ["var(--wallet-font-xl)", { lineHeight: "var(--wallet-leading-xl)" }],
        "wallet-2xl": ["var(--wallet-font-2xl)", { lineHeight: "var(--wallet-leading-2xl)" }],
        "wallet-3xl": ["var(--wallet-font-3xl)", { lineHeight: "var(--wallet-leading-3xl)" }],
      },
      borderRadius: {
        "wallet-sm": "var(--wallet-radius-sm)",
        "wallet-md": "var(--wallet-radius-md)",
        "wallet-lg": "var(--wallet-radius-lg)",
        "wallet-xl": "var(--wallet-radius-xl)",
        "wallet-full": "var(--wallet-radius-full)",
      },
      fontFamily: {
        wallet: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        "wallet-mono": ["JetBrains Mono", "Fira Code", "monospace"],
      },
      boxShadow: {
        "wallet-sm": "0 1px 2px 0 var(--wallet-shadow-color)",
        wallet: "0 1px 3px 0 var(--wallet-shadow-color), 0 1px 2px -1px var(--wallet-shadow-color)",
        "wallet-md": "0 4px 6px -1px var(--wallet-shadow-color), 0 2px 4px -2px var(--wallet-shadow-color)",
        "wallet-lg": "0 10px 15px -3px var(--wallet-shadow-color), 0 4px 6px -4px var(--wallet-shadow-color)",
      },
      width: {
        popup: "400px",
      },
      height: {
        popup: "600px",
      },
      maxWidth: {
        popup: "400px",
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "slide-up": {
          "0%": { transform: "translateY(16px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        "slide-down": {
          "0%": { transform: "translateY(-16px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        "toast-enter": {
          "0%": { transform: "translateX(100%)", opacity: "0" },
          "100%": { transform: "translateX(0)", opacity: "1" },
        },
        "toast-exit": {
          "0%": { transform: "translateX(0)", opacity: "1" },
          "100%": { transform: "translateX(100%)", opacity: "0" },
        },
        spin: {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.2s ease-out",
        "slide-up": "slide-up 0.25s ease-out",
        "slide-down": "slide-down 0.25s ease-out",
        "toast-enter": "toast-enter 0.3s ease-out",
        "toast-exit": "toast-exit 0.2s ease-in forwards",
        spin: "spin 0.8s linear infinite",
      },
    },
  },
  plugins: [],
};
