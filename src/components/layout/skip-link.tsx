import { tr } from "@/i18n/tr";

export function SkipLink() {
  return (
    <a
      href="#main-content"
      className="sr-only rounded-md bg-background px-3 py-2 text-sm font-medium focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50"
    >
      {tr.nav.skipToContent}
    </a>
  );
}
