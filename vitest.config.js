import { defineConfig } from "vite";
import { getViteConfig } from "convex/server";

export default defineConfig(
  getViteConfig({
    test: {
      environment: "edge-runtime",
      typecheck: {
        tsconfig: "./tsconfig.test.json",
      },
    },
  }),
);
