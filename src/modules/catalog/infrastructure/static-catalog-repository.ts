import type { AccessTier, CategoryNode, TopicSummary } from "../domain/types";
import { seedCategories, seedSubjects, seedTopics } from "./catalog-seed-data";

/**
 * Catalog repository backed by the seed definition (no database yet).
 *
 * It returns exactly what `npm run db:seed` writes: catalog structure only,
 * with topics at the database default access tier (PREMIUM) and no published
 * versions. Replace with a Prisma-backed repository once a database is
 * configured; the application service depends only on `CatalogRepository`.
 */

export type CatalogSnapshot = {
  subjects: ReadonlyArray<{ slug: string; name: string; position: number }>;
  roots: readonly CategoryNode[];
  topics: readonly TopicSummary[];
};

export type CatalogRepository = {
  load(): CatalogSnapshot;
};

const DEFAULT_ACCESS_TIER: AccessTier = "PREMIUM";

function buildSnapshot(): CatalogSnapshot {
  const topics: TopicSummary[] = seedTopics.map((topic) => ({
    slug: topic.slug,
    name: topic.name,
    accessTier: DEFAULT_ACCESS_TIER,
    publicationState: "NOT_PUBLISHED",
    categorySlugs: [...topic.categorySlugs],
  }));

  type MutableNode = Omit<CategoryNode, "children" | "topics"> & {
    children: MutableNode[];
    topics: TopicSummary[];
    position: number;
  };

  const nodes = new Map<string, MutableNode>();
  for (const category of seedCategories) {
    nodes.set(`${category.subjectSlug}/${category.slug}`, {
      slug: category.slug,
      name: category.name,
      subjectSlug: category.subjectSlug,
      parentSlug: category.parentSlug,
      position: category.position,
      children: [],
      topics: topics.filter((topic) => topic.categorySlugs.includes(category.slug)),
    });
  }

  const roots: MutableNode[] = [];
  for (const node of nodes.values()) {
    const parent = node.parentSlug ? nodes.get(`${node.subjectSlug}/${node.parentSlug}`) : null;
    if (parent) parent.children.push(node);
    else roots.push(node);
  }
  const byPosition = (a: MutableNode, b: MutableNode) => a.position - b.position;
  for (const node of nodes.values()) node.children.sort(byPosition);
  roots.sort(byPosition);

  return {
    subjects: [...seedSubjects].sort((a, b) => a.position - b.position),
    roots,
    topics,
  };
}

let snapshot: CatalogSnapshot | undefined;

export const staticCatalogRepository: CatalogRepository = {
  load() {
    snapshot ??= buildSnapshot();
    return snapshot;
  },
};
