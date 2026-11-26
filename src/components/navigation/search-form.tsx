import { Search } from "lucide-react";
import Form from "next/form";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { tr } from "@/i18n/tr";
import { cn } from "@/lib/utils";

/**
 * GET search form. Works without JavaScript; with JavaScript `next/form`
 * performs a client-side navigation to /ara?q=…
 */
export function SearchForm({
  id = "site-search",
  defaultValue,
  className,
}: {
  id?: string;
  defaultValue?: string;
  className?: string;
}) {
  return (
    <Form action="/ara" role="search" className={cn("relative w-full", className)}>
      <Label htmlFor={id} className="sr-only">
        {tr.search.label}
      </Label>
      <Search
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <Input
        id={id}
        name="q"
        type="search"
        defaultValue={defaultValue}
        placeholder={tr.search.placeholder}
        maxLength={100}
        autoComplete="off"
        className="h-9 pl-9"
      />
    </Form>
  );
}
