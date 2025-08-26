/// <reference types="vitest" />
/// <reference types="vite/client" />

import { defineConfig } from "vite"; // 👈 aquí desde vite, no vitest/config
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./src/setupTests.ts",
    css: true,
  },
});
