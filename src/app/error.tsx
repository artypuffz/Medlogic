"use client";

import Link from "next/link";

import { ErrorState } from "@/components/feedback/error-state";
import { Button } from "@/components/ui/button";
import { tr } from "@/i18n/tr";

/** Error boundary for routes outside the application shell (landing, login). */
export default function RootSegmentError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main id="main-content" className="mx-auto w-full max-w-2xl px-4 py-16">
      <ErrorState
        title={tr.states.errorTitle}
        description={tr.states.errorBody}
        reference={error.digest ? tr.states.errorReference(error.digest) : undefined}
        actions={
          <>
            <Button onClick={reset}>{tr.states.retry}</Button>
            <Button variant="outline" asChild>
              <Link href="/">{tr.states.goHome}</Link>
            </Button>
          </>
        }
      />
    </main>
  );
}
