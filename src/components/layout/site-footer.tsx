import { tr } from "@/i18n/tr";
import { cn } from "@/lib/utils";

export function SiteFooter({ className }: { className?: string }) {
  return (
    <footer className={cn("border-t", className)}>
      <div className="mx-auto w-full max-w-6xl space-y-2 px-4 py-6 text-sm text-muted-foreground sm:px-6 lg:px-8">
        <p data-testid="medical-disclaimer">{tr.footer.disclaimer}</p>
        <p>
          © {tr.app.name}. {tr.footer.rights}
        </p>
      </div>
    </footer>
  );
}
