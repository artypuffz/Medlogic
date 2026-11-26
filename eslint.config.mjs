import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // CLAUDE.md §3.3: `any` is forbidden unless explicitly justified inline.
      "@typescript-eslint/no-explicit-any": "error",
      // CLAUDE.md §3.18: suppressions must carry a justification.
      "@typescript-eslint/ban-ts-comment": [
        "error",
        { "ts-expect-error": "allow-with-description", "ts-ignore": true, "ts-nocheck": true },
      ],
      "@typescript-eslint/consistent-type-imports": ["error", { fixStyle: "inline-type-imports" }],
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      eqeqeq: ["error", "always"],
      "no-console": ["warn", { allow: ["warn", "error"] }],
    },
  },
  {
    // CLAUDE.md §5: only the data-access layer may talk to Prisma directly.
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/lib/db.ts", "src/modules/*/infrastructure/**", "src/generated/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/generated/prisma/client", "@prisma/client", "@prisma/adapter-pg"],
              message:
                "Import Prisma only from module infrastructure/ code or src/lib/db.ts (CLAUDE.md §5).",
            },
            {
              group: ["@/modules/*/*"],
              message: "Import other modules only through their public index (@/modules/<name>).",
            },
          ],
        },
      ],
    },
  },
  prettier,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "src/generated/**",
    "playwright-report/**",
    "test-results/**",
    "coverage/**",
  ]),
]);

export default eslintConfig;
