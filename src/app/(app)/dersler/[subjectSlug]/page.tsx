import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageContainer, PageHeader } from "@/components/layout/page-header";
import { tr } from "@/i18n/tr";
import { catalogRoutes, catalogService, CategoryCard, slugSchema } from "@/modules/catalog";

export function generateStaticParams() {
  return catalogService.listSubjectParams();
}

function load(subjectSlug: string) {
  const slug = slugSchema.safeParse(subjectSlug);
  return slug.success ? catalogService.getSubject(slug.data) : null;
}

export async function generateMetadata({
  params,
}: PageProps<"/dersler/[subjectSlug]">): Promise<Metadata> {
  const subject = load((await params).subjectSlug);
  return subject ? { title: subject.name } : {};
}

export default async function SubjectPage({ params }: PageProps<"/dersler/[subjectSlug]">) {
  const subject = load((await params).subjectSlug);
  if (!subject) notFound();

  return (
    <PageContainer>
      <PageHeader
        title={subject.name}
        breadcrumbs={[
          { label: tr.subjects.title, href: catalogRoutes.subjects },
          { label: subject.name, href: catalogRoutes.subject(subject.slug) },
        ]}
      />
      <section aria-labelledby="categories-heading" className="space-y-3">
        <h2 id="categories-heading" className="text-lg font-semibold">
          {tr.subjects.categoriesTitle}
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {subject.categories.map((category) => (
            <li key={category.slug}>
              <CategoryCard category={category} />
            </li>
          ))}
        </ul>
      </section>
    </PageContainer>
  );
}
