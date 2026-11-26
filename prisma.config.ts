import "dotenv/config";
import { defineConfig } from "prisma/config";

/**
 * Prisma CLI configuration (Prisma 7+).
 *
 * The CLI does not read `.env` on its own; `dotenv/config` loads it.
 * `DIRECT_URL` (non-pooled) is preferred for migrations; it falls back to
 * `DATABASE_URL`. Both are optional here so that `prisma generate`,
 * `prisma validate` and `prisma format` work without a database.
 * Commands that need a database (migrate, db seed) fail with a clear error
 * when neither variable is set.
 */
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: process.env.DIRECT_URL ?? process.env.DATABASE_URL,
  },
});
