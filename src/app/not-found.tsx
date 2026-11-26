import { SearchX } from "lucide-react";
import Link from "next/link";

import { EmptyState } from "@/components/feedback/empty-state";
import { BrandLink } from "@/components/layout/brand-link";
import { Button } from "@/components/ui/button";
import { tr } from "@/i18n/tr";

export default function NotFound() {
  return (
    <div className="flex min-h-svh flex-col">
      <header className="mx-auto flex h-14 w-full max-w-6xl items-center px-4 sm:px-6 lg:px-8">
        <BrandLink />
      </header>
      <main id="main-content" className="mx-auto w-full max-w-2xl flex-1 px-4 py-16">
        <h1 className="sr-only">{tr.states.notFoundTitle}</h1>
        <EmptyState
          icon={SearchX}
          title={tr.states.notFoundTitle}
          description={tr.states.notFoundBody}
          action={
            <Button asChild>
              <Link href="/">{tr.states.goHome}</Link>
            </Button>
          }
        />
      </main>
    </div>
  );
}
