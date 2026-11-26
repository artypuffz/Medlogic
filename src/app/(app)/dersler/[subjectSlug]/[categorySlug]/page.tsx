import { FolderOpen } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { EmptyState } from "@/components/feedback/empty-state";
import { PageContainer, PageHeader } from "@/components/layout/page-header";
import { tr } from "@/i18n/tr";
import {
  catalogService,
  CategoryCard,
  slugSchema,
  TopicCard,
  type CategoryNode,
} from "@/modules/catalog";

export function generateStaticParams() {
  return catalogService.listCategoryParams();
}

function load(subjectSlug: string, categorySlug: string) {
  const subject = slugSchema.safeParse(subjectSlug);
  const category = slugSchema.safeParse(categorySlug);
  if (!subject.success || !category.success) return null;
  return catalogService.getCategory(subject.data, category.data);
}

export async function generateMetadata({
  params,
}: PageProps<"/dersler/[subjectSlug]/[categorySlug]">): Promise<Metadata> {
  const { subjectSlug, categorySlug } = await params;
  const detail = load(subjectSlug, categorySlug);
  return detail ? { title: detail.category.name } : {};
}

function TopicGrid({ category, headingId }: { category: CategoryNode; headingId: string }) {
  if (category.topics.length === 0) {
    return (
      <EmptyState
        icon={FolderOpen}
        headingLevel={3}
        title={tr.category.noTopicsTitle}
        description={tr.category.noTopicsBody}
      />
    );
  }
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-labelledby={headingId}>
      {category.topics.map((topic) => (
        <li key={topic.slug}>
          <TopicCard topic={topic} />
        </li>
      ))}
    </ul>
  );
}

export default async function CategoryPage({
  params,
}: PageProps<"/dersler/[subjectSlug]/[categorySlug]">) {
  const { subjectSlug, categorySlug } = await params;
  const detail = load(subjectSlug, categorySlug);
  if (!detail) notFound();
  const { category, breadcrumbs } = detail;

  return (
    <PageContainer>
      <PageHeader title={category.name} breadcrumbs={breadcrumbs} />

      {category.children.length > 0 && (
        <section aria-labelledby="subcategories-heading" className="space-y-3">
          <h2 id="subcategories-heading" className="text-lg font-semibold">
            {tr.category.subcategoriesTitle}
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {category.children.map((child) => (
              <li key={child.slug}>
                <CategoryCard category={child} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {category.children.length > 0 ? (
        category.children.map((child) => (
          <section key={child.slug} aria-labelledby={`topics-${child.slug}`} className="space-y-3">
            <h2 id={`topics-${child.slug}`} className="text-lg font-semibold">
              {child.name}
            </h2>
            <TopicGrid category={child} headingId={`topics-${child.slug}`} />
          </section>
        ))
      ) : (
        <section aria-labelledby="topics-heading" className="space-y-3">
          <h2 id="topics-heading" className="text-lg font-semibold">
            {tr.category.topicsTitle}
          </h2>
          <TopicGrid category={category} headingId="topics-heading" />
        </section>
      )}
    </PageContainer>
  );
}
