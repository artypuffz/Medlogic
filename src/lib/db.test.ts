import { afterEach, describe, expect, it, vi } from "vitest";

describe("getDb", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
    delete (globalThis as { __medlogicPrisma?: unknown }).__medlogicPrisma;
  });

  it("returns a single shared client in production (no connection is opened)", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("DATABASE_URL", "postgresql://user:pass@localhost:5432/medlogic");
    const { getDb } = await import("./db");
    expect(getDb()).toBe(getDb());
  });

  it("fails with a validation error, not a connection attempt, when unconfigured", async () => {
    vi.stubEnv("DATABASE_URL", "");
    const { getDb } = await import("./db");
    expect(() => getDb()).toThrow(/DATABASE_URL/);
  });
});
