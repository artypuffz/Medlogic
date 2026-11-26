import type { Metadata } from "next";

import { PageContainer, PageHeader } from "@/components/layout/page-header";
import { tr } from "@/i18n/tr";
import { catalogRoutes, catalogService, SubjectCard } from "@/modules/catalog";

export const metadata: Metadata = { title: tr.subjects.title };

export default function SubjectsPage() {
  const subjects = catalogService.listSubjects();

  return (
    <PageContainer>
      <PageHeader
        title={tr.subjects.title}
        description={tr.subjects.lead}
        breadcrumbs={[{ label: tr.subjects.title, href: catalogRoutes.subjects }]}
      />
      <h2 className="sr-only">{tr.subjects.listTitle}</h2>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {subjects.map((subject) => (
          <li key={subject.slug}>
            <SubjectCard subject={subject} />
          </li>
        ))}
      </ul>
      <p className="text-sm text-muted-foreground">{tr.subjects.moreSoon}</p>
    </PageContainer>
  );
}
