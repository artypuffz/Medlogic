import { Info } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { tr } from "@/i18n/tr";

export const metadata: Metadata = { title: tr.login.title };

/**
 * Placeholder only. Supabase Auth arrives in milestone M2. The form has no
 * action and every control is disabled, so it cannot appear to work.
 */
export default function LoginPage() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>
          <h1 className="text-xl font-semibold">{tr.login.title}</h1>
        </CardTitle>
        <CardDescription>{tr.login.lead}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div
          role="note"
          className="flex gap-2 rounded-md bg-notice px-3 py-2 text-sm text-notice-foreground"
          data-testid="login-unavailable"
        >
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-medium">{tr.login.notActiveTitle}</p>
            <p>{tr.login.notActiveBody}</p>
          </div>
        </div>

        <form className="space-y-4" aria-describedby="login-unavailable-text">
          <p id="login-unavailable-text" className="sr-only">
            {tr.login.notActiveTitle}
          </p>
          <fieldset disabled className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">{tr.login.email}</Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder={tr.login.emailPlaceholder}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">{tr.login.password}</Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
              />
            </div>
            <Button type="button" className="w-full">
              {tr.login.submitUnavailable}
            </Button>
          </fieldset>
        </form>

        <Button variant="link" asChild className="w-full">
          <Link href="/">{tr.login.backHome}</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
