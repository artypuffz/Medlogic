import { Progress } from "@/components/ui/progress";
import { tr } from "@/i18n/tr";

/** Accessible labelled progress bar. `completed`/`total` are whole numbers. */
export function ProgressIndicator({
  label,
  completed,
  total,
}: {
  label: string;
  completed: number;
  total: number;
}) {
  const safeTotal = Math.max(total, 0);
  const safeCompleted = Math.min(Math.max(completed, 0), safeTotal);
  const percent = safeTotal === 0 ? 0 : Math.round((safeCompleted / safeTotal) * 100);

  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="font-medium">{label}</span>
        <span className="text-muted-foreground tabular-nums">{tr.progress.percent(percent)}</span>
      </div>
      <Progress value={percent} aria-label={tr.progress.label(label)} className="h-2" />
      <p className="text-xs text-muted-foreground">
        {tr.progress.ofTotal(safeCompleted, safeTotal)}
      </p>
    </div>
  );
}
