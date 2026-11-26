import "server-only";

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "@/generated/prisma/client";
import { getServerEnv } from "@/lib/env/server";

/**
 * Shared Prisma client (Prisma 7 + node-postgres driver adapter).
 *
 * - Created lazily so importing this module never opens a connection or
 *   requires DATABASE_URL at build time.
 * - Cached on `globalThis` in development to survive hot reloads without
 *   exhausting connections.
 * - Import only from `src/modules/<module>/infrastructure/**` (enforced by ESLint).
 */

const globalForPrisma = globalThis as typeof globalThis & {
  __medlogicPrisma?: PrismaClient;
};

function createPrismaClient(): PrismaClient {
  const env = getServerEnv();
  const adapter = new PrismaPg({ connectionString: env.DATABASE_URL });
  return new PrismaClient({
    adapter,
    log: env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });
}

export function getDb(): PrismaClient {
  if (globalForPrisma.__medlogicPrisma) return globalForPrisma.__medlogicPrisma;
  const client = createPrismaClient();
  if (process.env.NODE_ENV !== "production") globalForPrisma.__medlogicPrisma = client;
  return client;
}

export type DbClient = PrismaClient;
