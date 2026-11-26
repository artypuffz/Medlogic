# CLAUDE.md — MedLogic Permanent Project Rules

This file is the source of truth for how work is done in this repository. Read it
before every task. If a task conflicts with these rules, stop and ask.

Related documents:

- `docs/PRD.md` — product requirements and MVP scope
- `docs/ARCHITECTURE.md` — planned architecture and module boundaries
- `docs/ROADMAP.md` — milestones and sequencing
- `docs/CONTENT_STANDARD.md` — medical content, sourcing and editorial review rules
- `docs/DATABASE.md` — data model, versioning, indexes and invariants
- `AGENTS.md` — Next.js-generated agent notes: this Next.js version (16) differs
  from older training data; read `node_modules/next/dist/docs/` before using
  unfamiliar Next.js APIs

---

## 1. Project summary

MedLogic is a Turkish-language medical education web platform for TUS
(Tıpta Uzmanlık Sınavı) preparation, clinical reasoning, guideline-based learning
and interactive clinical cases. Business model: freemium. First specialty:
cardiology.

## 2. Technology stack (fixed)

| Concern         | Choice                           |
| --------------- | -------------------------------- |
| Framework       | Next.js 16 (App Router)          |
| Language        | TypeScript, `strict: true`       |
| Styling         | Tailwind CSS + shadcn/ui         |
| Database        | PostgreSQL                       |
| ORM             | Prisma                           |
| Auth            | Supabase Auth                    |
| Validation      | Zod                              |
| Unit tests      | Vitest                           |
| E2E tests       | Playwright                       |
| Package manager | npm (commit `package-lock.json`) |

Architecture: **modular monolith**. Do not introduce microservices, Docker as a
requirement, Redis, message queues, or other infrastructure without explicit
approval. Changing any item in this section is a major architectural decision
and requires approval first.

## 3. Non-negotiable rules

1. Inspect the existing code before changing it. Follow established patterns.
2. Use compatible, stable dependency versions. Pin via the lockfile; commit it.
   No pre-release, canary or `latest`-tag dependencies.
3. No TypeScript `any`. If truly unavoidable, use `unknown` + narrowing; if `any`
   is still required, add an inline comment justifying it and an ESLint disable
   for that single line only.
4. Separate presentation, business logic and data access (see §5).
5. Prefer React Server Components. Add `"use client"` only for interactivity.
6. Validate **all** external input with Zod: request bodies, query params, route
   params, form data, server action args, webhook payloads, env vars, and
   imported content files.
7. Authentication and authorization are enforced **on the server**. Client-side
   checks are UX only, never security.
8. **Never expose correct quiz answers, explanations or scoring keys before the
   user submits.** Answer keys are loaded only inside server-side grading code.
9. **Never expose premium content** in unauthorized API responses, RSC payloads,
   server action results, page props, HTML, metadata or `<script>` data. Gate at
   the data-access/service layer, not by hiding UI.
10. Never commit credentials, tokens, keys or `.env*` files (except
    `.env.example` with placeholder values).
11. Never generate medical claims and label them as verified.
12. Medical content must support source references, versioning and editorial
    review (see `docs/CONTENT_STANDARD.md`).
13. Never publish AI-generated medical content automatically. A human editor
    must approve every publish.
14. All user-facing text is **Turkish**.
15. Code, identifiers, comments, commit messages and technical docs are **English**.
16. Layouts must be responsive: mobile (≥360px), iPad/tablet (768–1366px,
    portrait and landscape), desktop.
17. After each milestone run: `npm run lint`, `npm run typecheck`, relevant
    tests, and `npm run build`. Report results honestly.
18. Do not suppress errors to make checks pass (no `@ts-ignore`, blanket
    `eslint-disable`, skipped tests, or weakened assertions).
19. No destructive database operations (dropping tables/columns, `prisma migrate
reset`, `db push --accept-data-loss`, bulk deletes) without explicit approval.
20. Ask for approval before changing major architectural decisions.

## 4. Directory conventions

```
src/
  app/                      # Next.js routes only: thin pages, layouts, route handlers
    (marketing)/            # public landing page
    (auth)/                 # login (placeholder until M2), later register/callback
    (app)/                  # application shell: panel, dersler, konular, ara
    (editor)/               # planned: editorial/admin area (role-gated)
    api/                    # planned: route handlers (webhooks, integrations)
    error.tsx, global-error.tsx, not-found.tsx
  modules/                  # business domains (the modular monolith)
    <module>/
      domain/               # pure types, rules, invariants (no I/O, no framework)
      application/          # use cases / services; orchestrates domain + repos
      infrastructure/       # Prisma repositories, external adapters
      ui/                   # module-specific React components
      schemas.ts            # Zod schemas for this module's inputs/outputs
      index.ts              # public API of the module — only import from here
  components/ui/            # shadcn/ui primitives (generated; Turkish sr-only text)
  components/layout/        # shell: sidebar, top bar, mobile nav, headers, footer
  components/navigation/    # nav links, breadcrumbs, search form
  components/feedback/      # empty, error, loading and demo-data states
  components/theme/         # theme preference, pre-paint script, switcher
  config/                   # navigation configuration
  generated/prisma/         # Prisma client (generated, git-ignored)
  i18n/tr.ts                # Turkish UI strings
  lib/                      # cross-cutting: db client, env, utils
  styles/                   # design-token tests
prisma/                     # schema.prisma, migrations, seed
tests/e2e/                  # Playwright (desktop, iPad, mobile)
tests/db/                   # migration/invariant tests (PGlite, in-memory)
docs/
```

Within a module, use relative imports. ESLint blocks deep imports into
another module (`@/modules/<name>/...`).

## 4a. Design system

- Colors come only from semantic tokens in `src/app/globals.css`
  (`primary`, `brand-accent`, `success`, `destructive`, `premium`, `notice`,
  `muted`, ...), defined for light and `.dark`. Never use raw hex values or
  Tailwind palette colors (e.g. `bg-cyan-600`) in components.
- `src/styles/tokens.test.ts` enforces WCAG AA contrast for every token pair.
  Add new pairs there when adding tokens.
- `brand-accent` (#0891B2) and `success` (#16A34A) are for non-text UI. Use
  `brand-accent-text` / `success-text` for text.
- Keep the design restrained: no gradients, decorative shadows or
  non-essential animation. `prefers-reduced-motion` is respected globally.
- Theme: the class-based `dark` variant, set before paint by
  `themeInitScript`. Use `ThemeSwitcher` and do not add a theme library.
- Illustrative data must be wrapped in `DemoDataBadge`/`DemoDataNotice`.
  Unavailable features are shown as disabled and labelled "Yakında", never as
  working buttons or links.
- Every interactive element must be keyboard reachable with a visible focus
  ring. Each page has one `h1` and does not skip heading levels.

Module import rule: code outside a module imports only from
`@/modules/<module>` (its `index.ts`). Never reach into another module's
`infrastructure/`. Cross-module calls go through the other module's
application-layer API.

## 5. Layering rules

- **Presentation** (`app/`, `ui/`, `components/`): renders data, collects input.
  No Prisma imports. No business rules.
- **Application** (`application/`): use cases. Performs authorization and
  entitlement checks, calls domain logic, calls repositories. Returns DTOs.
- **Domain** (`domain/`): pure TypeScript; deterministic and unit-testable.
- **Infrastructure** (`infrastructure/`): Prisma queries and external services.
  Only this layer (and `src/lib/db.ts`) imports the generated Prisma client
  (`@/generated/prisma/client`). Enforced by ESLint `no-restricted-imports`.
- DTOs returned to presentation must be explicitly shaped (select specific
  fields). Never return raw Prisma models to the client.
- Mark server-only modules with `import "server-only"`.

## 6. Security conventions

- Obtain the user via a single server helper (e.g. `getCurrentUser()` in
  `lib/auth`) that validates the Supabase session server-side
  (`supabase.auth.getUser()`, not just reading the cookie).
- Authorization helpers: `requireUser()`, `requireRole(role)`,
  `requireEntitlement(feature)`. Call them in the application layer.
- Roles: `STUDENT`, `EDITOR`, `REVIEWER`, `ADMIN`. Premium is an
  **entitlement**, not a role.
- Quiz/case answer data lives in separate fields/tables, never selected in
  queries that feed the "attempt" view.
- Premium gating returns a locked preview DTO (title, summary, lock flag) —
  never the full body with a UI overlay.
- Server actions and route handlers: validate input with Zod first, then
  authenticate, then authorize.
- Environment variables are parsed with Zod (`src/lib/env/`): `getServerEnv()`
  (server-only, lazy) and `publicEnv` (browser-safe `NEXT_PUBLIC_*`).
  Service-role keys are server-only and must never be prefixed `NEXT_PUBLIC_`.
- Rate-limit sensitive endpoints with a database-backed or in-process approach;
  no Redis.

## 7. Coding conventions

- Naming: `camelCase` variables/functions, `PascalCase` types/components,
  `kebab-case` file names, `SCREAMING_SNAKE_CASE` constants and enum values.
- Prefer named exports. Default exports only where Next.js requires them.
- Functions return typed results; expected failures use a discriminated union
  `Result<T, E>` rather than thrown exceptions crossing layer boundaries.
- No magic strings for user-facing text — use the Turkish string catalog in
  `src/i18n/tr.ts` (keys in English, values in Turkish).
- Dates: store UTC; display in `Europe/Istanbul` with Turkish locale.
- Accessibility: semantic HTML, labelled inputs, keyboard navigable, WCAG AA
  contrast.

## 8. Testing conventions

- Domain and application logic: Vitest unit tests, colocated as `*.test.ts`.
- Security-critical behavior must have tests: answer-key secrecy, premium
  gating, role checks, input validation.
- E2E (Playwright): critical flows — sign up, sign in, take a free quiz, hit a
  premium gate, editor publish workflow. Test at mobile, tablet and desktop
  viewports.
- Run Playwright with `--trace off` by default.

## 9. Database conventions

- All schema changes via `prisma migrate dev` with a named migration; commit
  migrations. Never edit an applied migration.
- Use `cuid`/`uuid` string IDs; `createdAt`/`updatedAt` on every table.
- Soft-delete or archive medical content; never hard-delete published versions.
- Seed data must be clearly marked as placeholder and never labelled as
  verified medical content.

## 10. Git conventions

- Small, focused commits with imperative English messages
  (e.g. `Add quiz attempt grading service`).
- Never commit secrets, `.env`, build output or `node_modules`.
- Do not create pull requests unless asked.

## 11. Definition of done (per milestone)

- [ ] `npm run lint` passes
- [ ] `npm run typecheck` passes
- [ ] Relevant Vitest tests pass
- [ ] Relevant Playwright tests pass (if UI flows changed)
- [ ] `npm run build` passes
- [ ] No secrets, no `any`, no suppressed errors
- [ ] User-facing strings are Turkish; code/docs English
- [ ] Responsive on mobile, iPad, desktop
- [ ] Docs updated if behavior or architecture changed

## 12. Version-specific notes

- **Next.js 16:** request interception lives in `src/proxy.ts` (the former
  `middleware.ts` convention). `cacheComponents` is enabled: uncached dynamic
  data must be read inside `<Suspense>`. `next lint` no longer exists — use
  `npm run lint`. Route prop types (`PageProps`, `LayoutProps`) are generated by
  `next typegen` (run by `npm run typecheck`).
- **Prisma 7:** CLI config is `prisma.config.ts` (the CLI does not auto-load
  `.env`; `dotenv/config` does). The connection URL is not in
  `schema.prisma`. The client is generated to `src/generated/prisma`
  (git-ignored) and needs the `@prisma/adapter-pg` driver adapter — use
  `getDb()` from `src/lib/db.ts`.
- **npm:** if `npm install <pkg>` fails with `Cannot read properties of null
(reading 'edgesOut')` (an npm 10 peer-resolution bug), retry with
  `npx npm@11 install <pkg>`, **then run `npm install --package-lock-only`
  with the default npm 10** so the lockfile stays installable with npm 10
  (`npm ci` with npm 10 rejects lockfiles written by npm 11 when optional
  platform packages differ). Verify with `npm ci` before committing.
- **Formatting:** Prettier (`npm run format`) with the Tailwind class-sorting
  plugin; ESLint defers stylistic rules to Prettier.
