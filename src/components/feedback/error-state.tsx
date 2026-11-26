import { TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";

export function ErrorState({
  title,
  description,
  reference,
  actions,
}: {
  title: string;
  description: string;
  reference?: string;
  actions?: ReactNode;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-3 rounded-xl border border-destructive/40 px-6 py-10 text-center"
    >
      <span className="flex size-10 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <TriangleAlert className="size-5" aria-hidden="true" />
      </span>
      <h2 className="font-medium">{title}</h2>
      <p className="max-w-md text-sm text-pretty text-muted-foreground">{description}</p>
      {reference && <p className="font-mono text-xs text-muted-foreground">{reference}</p>}
      {actions && <div className="flex flex-wrap justify-center gap-2 pt-1">{actions}</div>}
    </div>
  );
}
