import {
  BadgeCheck,
  BookOpenCheck,
  ClipboardList,
  GitBranch,
  Quote,
  Stethoscope,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { tr } from "@/i18n/tr";

type Item = { key: string; icon: LucideIcon; title: string; body: string };

const features: readonly Item[] = [
  { key: "questions", icon: ClipboardList, ...tr.home.features.questions },
  { key: "cases", icon: Stethoscope, ...tr.home.features.cases },
  { key: "guidelines", icon: BookOpenCheck, ...tr.home.features.guidelines },
];

const principles: readonly Item[] = [
  { key: "sourced", icon: Quote, ...tr.home.principles.sourced },
  { key: "reviewed", icon: BadgeCheck, ...tr.home.principles.reviewed },
  { key: "versioned", icon: GitBranch, ...tr.home.principles.versioned },
];

function ItemGrid({ items }: { items: readonly Item[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map(({ key, icon: Icon, title, body }) => (
        <li key={key} className="rounded-xl border bg-card p-5">
          <Icon className="mb-3 size-6 text-primary" aria-hidden="true" />
          <h3 className="font-medium">{title}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{body}</p>
        </li>
      ))}
    </ul>
  );
}

export default function LandingPage() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-16 px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
      <section className="max-w-3xl space-y-6" aria-labelledby="hero-heading">
        <p className="text-sm font-medium text-brand-accent-text">{tr.home.eyebrow}</p>
        <h1
          id="hero-heading"
          className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl"
        >
          {tr.home.heading}
        </h1>
        <p className="text-lg text-pretty text-muted-foreground">{tr.home.lead}</p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button size="lg" asChild>
            <Link href="/dersler">{tr.home.primaryCta}</Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/giris">{tr.home.secondaryCta}</Link>
          </Button>
        </div>
        <p className="rounded-md bg-notice px-3 py-2 text-sm text-notice-foreground">
          {tr.app.developmentNotice}
        </p>
      </section>

      <section className="space-y-6" aria-labelledby="features-heading">
        <h2 id="features-heading" className="text-2xl font-semibold tracking-tight">
          {tr.home.featuresTitle}
        </h2>
        <ItemGrid items={features} />
      </section>

      <section className="space-y-6" aria-labelledby="principles-heading">
        <h2 id="principles-heading" className="text-2xl font-semibold tracking-tight">
          {tr.home.principlesTitle}
        </h2>
        <ItemGrid items={principles} />
      </section>
    </div>
  );
}
