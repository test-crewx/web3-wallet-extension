/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src/**/*.{ts,tsx}",
    "./popup.html",
    "../../packages/ui/dist/**/*.js",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        wallet: {
          primary: "var(--wallet-primary)",
          "primary-hover": "var(--wallet-primary-hover)",
          secondary: "var(--wallet-secondary)",
          danger: "var(--wallet-danger)",
          warning: "var(--wallet-warning)",
          success: "var(--wallet-success)",
          info: "var(--wallet-info)",
          bg: "var(--wallet-bg)",
          "bg-secondary": "var(--wallet-bg-secondary)",
          surface: "var(--wallet-surface)",
          "surface-hover": "var(--wallet-surface-hover)",
          border: "var(--wallet-border)",
          text: "var(--wallet-text)",
          "text-secondary": "var(--wallet-text-secondary)",
          "text-tertiary": "var(--wallet-text-tertiary)",
        },
      },
      fontFamily: {
        wallet: [
          "Inter",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};
