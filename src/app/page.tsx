import { BookOpenCheck, ClipboardList, Stethoscope, type LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { tr } from "@/i18n/tr";

type Feature = { key: keyof typeof tr.home.features; icon: LucideIcon };

const features: readonly Feature[] = [
  { key: "questions", icon: ClipboardList },
  { key: "cases", icon: Stethoscope },
  { key: "guidelines", icon: BookOpenCheck },
];

export default function HomePage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
      <section className="max-w-3xl space-y-6">
        <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl lg:text-5xl">
          {tr.home.heading}
        </h1>
        <p className="text-lg text-pretty text-muted-foreground">{tr.home.lead}</p>
        <Button size="lg" disabled>
          {tr.home.comingSoon}
        </Button>
      </section>

      <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3">
        {features.map(({ key, icon: Icon }) => (
          <li key={key} className="rounded-xl border p-5">
            <Icon className="mb-3 size-6 text-primary" aria-hidden="true" />
            <h2 className="font-medium">{tr.home.features[key].title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{tr.home.features[key].body}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
