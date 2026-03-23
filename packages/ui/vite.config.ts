import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import dts from "vite-plugin-dts";
import { resolve } from "path";

export default defineConfig(({ mode }) => {
  if (mode === "development") {
    return {
      plugins: [react()],
      root: ".",
      server: {
        port: 3100,
      },
    };
  }

  return {
    plugins: [
      react(),
      dts({
        include: ["src"],
        exclude: ["src/demo"],
        rollupTypes: true,
      }),
    ],
    build: {
      lib: {
        entry: resolve(__dirname, "src/index.ts"),
        name: "Web3WalletUI",
        formats: ["es", "cjs"],
        fileName: "index",
      },
      rollupOptions: {
        external: ["react", "react-dom", "react/jsx-runtime"],
        output: {
          globals: {
            react: "React",
            "react-dom": "ReactDOM",
            "react/jsx-runtime": "jsxRuntime",
          },
        },
      },
      cssCodeSplit: false,
    },
  };
});
