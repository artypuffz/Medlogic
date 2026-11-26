import { matchesQuery } from "../domain/search";
import type { CategoryNode, Crumb, SubjectSummary, TopicSummary } from "../domain/types";
import {
  staticCatalogRepository,
  type CatalogRepository,
} from "../infrastructure/static-catalog-repository";

/**
 * Catalog use cases. Pure reads of navigational structure; the catalog never
 * contains medical content, so it needs no entitlement check. Topic *content*
 * reads (future) must go through the entitlements module.
 */

export const routes = {
  subjects: "/dersler",
  subject: (subjectSlug: string) => `/dersler/${subjectSlug}`,
  category: (subjectSlug: string, categorySlug: string) =>
    `/dersler/${subjectSlug}/${categorySlug}`,
  topic: (topicSlug: string) => `/konular/${topicSlug}`,
} as const;

export type SubjectDetail = { slug: string; name: string; categories: readonly CategoryNode[] };

export type CategoryDetail = {
  subject: { slug: string; name: string };
  category: CategoryNode;
  breadcrumbs: readonly Crumb[];
};

export type TopicDetail = {
  topic: TopicSummary;
  categories: ReadonlyArray<{ slug: string; name: string; href: string }>;
  breadcrumbs: readonly Crumb[];
};

export type CatalogSearchResults = {
  categories: ReadonlyArray<{ name: string; href: string; context: string }>;
  topics: ReadonlyArray<TopicSummary & { href: string }>;
};

function flatten(nodes: readonly CategoryNode[]): CategoryNode[] {
  return nodes.flatMap((node) => [node, ...flatten(node.children)]);
}

function countTopics(nodes: readonly CategoryNode[]): number {
  const slugs = new Set(flatten(nodes).flatMap((node) => node.topics.map((t) => t.slug)));
  return slugs.size;
}

export function createCatalogService(repository: CatalogRepository) {
  const snapshot = () => repository.load();

  const subjectName = (slug: string) => snapshot().subjects.find((s) => s.slug === slug)?.name;

  const allCategories = () => flatten(snapshot().roots);

  const findCategory = (subjectSlug: string, categorySlug: string) =>
    allCategories().find((c) => c.subjectSlug === subjectSlug && c.slug === categorySlug);

  /** Ancestors first, the category itself last. */
  const categoryPath = (category: CategoryNode): CategoryNode[] => {
    const path: CategoryNode[] = [category];
    let current = category;
    while (current.parentSlug) {
      const parent = findCategory(current.subjectSlug, current.parentSlug);
      if (!parent) break;
      path.unshift(parent);
      current = parent;
    }
    return path;
  };

  const categoryCrumbs = (subjectSlug: string, path: readonly CategoryNode[]): Crumb[] => [
    { label: "Dersler", href: routes.subjects },
    { label: subjectName(subjectSlug) ?? subjectSlug, href: routes.subject(subjectSlug) },
    ...path.map((node) => ({ label: node.name, href: routes.category(subjectSlug, node.slug) })),
  ];

  return {
    listSubjects(): SubjectSummary[] {
      return snapshot().subjects.map((subject) => {
        const roots = snapshot().roots.filter((r) => r.subjectSlug === subject.slug);
        return {
          slug: subject.slug,
          name: subject.name,
          categoryCount: flatten(roots).length,
          topicCount: countTopics(roots),
        };
      });
    },

    getSubject(subjectSlug: string): SubjectDetail | null {
      const name = subjectName(subjectSlug);
      if (!name) return null;
      return {
        slug: subjectSlug,
        name,
        categories: snapshot().roots.filter((r) => r.subjectSlug === subjectSlug),
      };
    },

    getCategory(subjectSlug: string, categorySlug: string): CategoryDetail | null {
      const name = subjectName(subjectSlug);
      const category = findCategory(subjectSlug, categorySlug);
      if (!name || !category) return null;
      return {
        subject: { slug: subjectSlug, name },
        category,
        breadcrumbs: categoryCrumbs(subjectSlug, categoryPath(category)),
      };
    },

    getTopic(topicSlug: string): TopicDetail | null {
      const topic = snapshot().topics.find((t) => t.slug === topicSlug);
      if (!topic) return null;
      const categories = allCategories().filter((c) => topic.categorySlugs.includes(c.slug));
      const primary = categories[0];
      const breadcrumbs = primary
        ? [
            ...categoryCrumbs(primary.subjectSlug, categoryPath(primary)),
            { label: topic.name, href: routes.topic(topic.slug) },
          ]
        : [{ label: topic.name, href: routes.topic(topic.slug) }];
      return {
        topic,
        categories: categories.map((c) => ({
          slug: c.slug,
          name: c.name,
          href: routes.category(c.subjectSlug, c.slug),
        })),
        breadcrumbs,
      };
    },

    listSubjectParams(): Array<{ subjectSlug: string }> {
      return snapshot().subjects.map((s) => ({ subjectSlug: s.slug }));
    },

    listCategoryParams(): Array<{ subjectSlug: string; categorySlug: string }> {
      return allCategories().map((c) => ({ subjectSlug: c.subjectSlug, categorySlug: c.slug }));
    },

    listTopicParams(): Array<{ topicSlug: string }> {
      return snapshot().topics.map((t) => ({ topicSlug: t.slug }));
    },

    search(query: string): CatalogSearchResults {
      const categories = allCategories()
        .filter((c) => matchesQuery(c.name, query))
        .map((c) => ({
          name: c.name,
          href: routes.category(c.subjectSlug, c.slug),
          context: subjectName(c.subjectSlug) ?? "",
        }));
      const topics = snapshot()
        .topics.filter((t) => matchesQuery(t.name, query))
        .map((t) => ({ ...t, href: routes.topic(t.slug) }));
      return { categories, topics };
    },
  };
}

export type CatalogService = ReturnType<typeof createCatalogService>;

export const catalogService: CatalogService = createCatalogService(staticCatalogRepository);
