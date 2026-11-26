import { fileURLToPath } from "node:url";

import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // Resolves the `@/*` alias from tsconfig.json (native in Vite 8).
    tsconfigPaths: true,
    alias: {
      // `server-only` throws outside the RSC runtime; tests import server modules directly.
      "server-only": fileURLToPath(new URL("./src/test/server-only-stub.ts", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts", "src/**/*.test.tsx", "tests/db/**/*.test.ts"],
    exclude: ["tests/e2e/**", "node_modules/**"],
    restoreMocks: true,
  },
});
