import { tr } from "@/i18n/tr";

export function SiteFooter() {
  return (
    <footer className="border-t">
      <div className="mx-auto w-full max-w-6xl space-y-2 px-4 py-6 text-sm text-muted-foreground sm:px-6 lg:px-8">
        <p data-testid="medical-disclaimer">{tr.footer.disclaimer}</p>
        <p>
          © {tr.app.name}. {tr.footer.rights}
        </p>
      </div>
    </footer>
  );
}
