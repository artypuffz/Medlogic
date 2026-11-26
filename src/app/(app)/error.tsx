"use client";

import Link from "next/link";

import { ErrorState } from "@/components/feedback/error-state";
import { PageContainer } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { tr } from "@/i18n/tr";

/** Shows a generic message only; error details never reach the user. */
export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <PageContainer>
      <ErrorState
        title={tr.states.errorTitle}
        description={tr.states.errorBody}
        reference={error.digest ? tr.states.errorReference(error.digest) : undefined}
        actions={
          <>
            <Button onClick={reset}>{tr.states.retry}</Button>
            <Button variant="outline" asChild>
              <Link href="/panel">{tr.states.goDashboard}</Link>
            </Button>
          </>
        }
      />
    </PageContainer>
  );
}
