// Owner: devops-engineer · Requirements: N5, N6
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: "dist",
    sourcemap: false,
  },
  test: {
    include: ["tests/**/*.test.ts", "netlify/**/*.test.ts", "shared/**/*.test.ts"],
    environment: "node",
  },
});
