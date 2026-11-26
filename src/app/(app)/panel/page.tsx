import { ArrowRight, BookMarked } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { DemoDataBadge, DemoDataNotice } from "@/components/feedback/demo-data-notice";
import { EmptyState } from "@/components/feedback/empty-state";
import { PageContainer, PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { tr } from "@/i18n/tr";
import { catalogService, SubjectCard } from "@/modules/catalog";
import { ProgressIndicator } from "@/modules/progress";

export const metadata: Metadata = { title: tr.dashboard.title };

/**
 * Illustrative values for the progress preview. Clearly labelled as demo
 * data in the UI; never presented as real user statistics.
 */
const DEMO_PROGRESS = [
  { label: "Akut koroner sendrom", completed: 12, total: 40 },
  { label: "Kalp yetersizliği", completed: 25, total: 40 },
  { label: "Atriyal fibrilasyon", completed: 0, total: 40 },
] as const;

export default function DashboardPage() {
  const subjects = catalogService.listSubjects();

  return (
    <PageContainer>
      <PageHeader title={tr.dashboard.title} description={tr.dashboard.lead} />

      <div className="grid gap-6 lg:grid-cols-5">
        <section aria-labelledby="continue-heading" className="space-y-3 lg:col-span-3">
          <h2 id="continue-heading" className="text-lg font-semibold">
            {tr.dashboard.continueTitle}
          </h2>
          <EmptyState
            icon={BookMarked}
            headingLevel={3}
            title={tr.dashboard.continueEmptyTitle}
            description={tr.dashboard.continueEmptyBody}
            action={
              <Button asChild>
                <Link href="/dersler">{tr.nav.browseTopics}</Link>
              </Button>
            }
          />
        </section>

        <section aria-labelledby="progress-heading" className="lg:col-span-2">
          <Card className="h-full" data-testid="demo-progress-card">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle>
                  <h2 id="progress-heading" className="text-lg font-semibold">
                    {tr.dashboard.progressTitle}
                  </h2>
                </CardTitle>
                <DemoDataBadge />
              </div>
              <CardDescription>{tr.dashboard.progressDescription}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <DemoDataNotice>{tr.demo.progressNotice}</DemoDataNotice>
              {DEMO_PROGRESS.map((item) => (
                <ProgressIndicator key={item.label} {...item} />
              ))}
            </CardContent>
          </Card>
        </section>
      </div>

      <section aria-labelledby="subjects-heading" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="subjects-heading" className="text-lg font-semibold">
            {tr.dashboard.subjectsTitle}
          </h2>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/dersler">
              {tr.dashboard.allSubjects}
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((subject) => (
            <li key={subject.slug}>
              <SubjectCard subject={subject} />
            </li>
          ))}
        </ul>
      </section>
    </PageContainer>
  );
}
