import { describe, expect, it } from "vitest";

import { isActivePath } from "./navigation";

describe("isActivePath", () => {
  it("matches the route and its children only", () => {
    expect(isActivePath("/dersler", "/dersler")).toBe(true);
    expect(isActivePath("/dersler/dahiliye/kardiyoloji", "/dersler")).toBe(true);
    expect(isActivePath("/derslerim", "/dersler")).toBe(false);
    expect(isActivePath("/panel", "/dersler")).toBe(false);
  });
});
