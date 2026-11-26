import { describe, expect, it } from "vitest";

import { matchesQuery, normalizeForSearch } from "./search";

describe("normalizeForSearch", () => {
  it("folds Turkish characters and case", () => {
    expect(normalizeForSearch("  İSKEMİK Kalp   Hastalıkları ")).toBe("iskemik kalp hastaliklari");
    expect(normalizeForSearch("Kalp yetersizliği")).toBe("kalp yetersizligi");
  });
});

describe("matchesQuery", () => {
  it("matches ASCII queries against Turkish names", () => {
    expect(matchesQuery("Kalp yetersizliği", "yetersizligi")).toBe(true);
    expect(matchesQuery("Atriyal fibrilasyon", "ATRİYAL")).toBe(true);
  });

  it("requires every term", () => {
    expect(matchesQuery("Akut koroner sendrom", "akut sendrom")).toBe(true);
    expect(matchesQuery("Akut koroner sendrom", "akut aritmi")).toBe(false);
  });

  it("never matches an empty query", () => {
    expect(matchesQuery("Kardiyoloji", "   ")).toBe(false);
  });
});
