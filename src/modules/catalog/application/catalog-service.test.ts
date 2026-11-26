import { describe, expect, it } from "vitest";

import { catalogService } from "./catalog-service";

describe("catalogService", () => {
  it("summarises subjects with real counts from the catalog", () => {
    expect(catalogService.listSubjects()).toEqual([
      { slug: "dahiliye", name: "Dahiliye", categoryCount: 4, topicCount: 3 },
    ]);
  });

  it("returns the cardiology category with ordered children and breadcrumbs", () => {
    const detail = catalogService.getCategory("dahiliye", "kardiyoloji");
    expect(detail?.category.children.map((c) => c.name)).toEqual([
      "İskemik kalp hastalıkları",
      "Kalp yetersizliği",
      "Aritmiler",
    ]);
    expect(detail?.breadcrumbs.map((c) => c.href)).toEqual([
      "/dersler",
      "/dersler/dahiliye",
      "/dersler/dahiliye/kardiyoloji",
    ]);
  });

  it("builds a topic breadcrumb through its category path", () => {
    const detail = catalogService.getTopic("atriyal-fibrilasyon");
    expect(detail?.breadcrumbs.map((c) => c.label)).toEqual([
      "Dersler",
      "Dahiliye",
      "Kardiyoloji",
      "Aritmiler",
      "Atriyal fibrilasyon",
    ]);
  });

  it("reports topics as unpublished and premium by default (fail closed)", () => {
    const topic = catalogService.getTopic("akut-koroner-sendrom")?.topic;
    expect(topic?.publicationState).toBe("NOT_PUBLISHED");
    expect(topic?.accessTier).toBe("PREMIUM");
  });

  it("returns null for unknown slugs", () => {
    expect(catalogService.getSubject("yok")).toBeNull();
    expect(catalogService.getCategory("dahiliye", "yok")).toBeNull();
    expect(catalogService.getTopic("yok")).toBeNull();
  });

  it("searches categories and topics with Turkish folding", () => {
    const results = catalogService.search("yetersizligi");
    expect(results.categories.map((c) => c.name)).toEqual(["Kalp yetersizliği"]);
    expect(results.topics.map((t) => t.href)).toEqual(["/konular/kalp-yetersizligi"]);
  });

  it("covers every category and topic in static params", () => {
    expect(catalogService.listCategoryParams()).toHaveLength(4);
    expect(catalogService.listTopicParams()).toHaveLength(3);
  });
});
