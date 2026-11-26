import type { ReactNode } from "react";

import { PageBreadcrumbs, type BreadcrumbEntry } from "@/components/navigation/page-breadcrumbs";

export function PageHeader({
  title,
  description,
  breadcrumbs,
  meta,
}: {
  title: string;
  description?: string;
  breadcrumbs?: readonly BreadcrumbEntry[];
  meta?: ReactNode;
}) {
  return (
    <div className="space-y-3">
      {breadcrumbs && <PageBreadcrumbs items={breadcrumbs} />}
      <h1 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">{title}</h1>
      {meta && <div className="flex flex-wrap items-center gap-2">{meta}</div>}
      {description && <p className="max-w-3xl text-pretty text-muted-foreground">{description}</p>}
    </div>
  );
}

/** Standard content width and spacing for app pages. */
export function PageContainer({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {children}
    </div>
  );
}
