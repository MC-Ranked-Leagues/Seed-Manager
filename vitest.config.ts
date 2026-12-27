import path from "path";
import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: [
      {
        find: "@/convex",
        replacement: path.resolve(__dirname, "convex"),
      },
      { find: "@", replacement: path.resolve(__dirname, "src") },
    ],
  },
  test: {
    projects: [
      {
        extends: true,
        test: {
          clearMocks: true,
          restoreMocks: true,
          name: "convex",
          include: ["convex/**/*.test.{ts,js}"],
          environment: "edge-runtime",
        },
      },
      {
        extends: true,
        test: {
          clearMocks: true,
          restoreMocks: true,
          name: "frontend",
          include: ["src/**/*.test.{ts,tsx,js,jsx}"],
          exclude: [...configDefaults.exclude, "convex/**"],
          environment: "node",
        },
      },
    ],
  },
});
