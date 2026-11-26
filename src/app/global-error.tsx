"use client";

import { tr } from "@/i18n/tr";

import "./globals.css";

/**
 * Last-resort boundary for errors in the root layout itself. It replaces the
 * whole document, so it renders its own <html>/<body> and stays minimal.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="tr">
      <body className="flex min-h-svh items-center justify-center bg-background p-6 text-foreground">
        <main role="alert" className="max-w-md space-y-3 text-center">
          <h1 className="text-xl font-semibold">{tr.states.errorTitle}</h1>
          <p className="text-muted-foreground">{tr.states.errorBody}</p>
          {error.digest && (
            <p className="font-mono text-xs text-muted-foreground">
              {tr.states.errorReference(error.digest)}
            </p>
          )}
          <button
            type="button"
            onClick={reset}
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            {tr.states.retry}
          </button>
        </main>
      </body>
    </html>
  );
}
