# MedLogic — Sprint 0 Report and Audit

Date: 2026-11-26 · Scope: repository at the end of Sprint 0 (foundation,
database foundation, design system and application shell) · Method: an
independent review that assumed nothing about earlier work being correct.
Every result below comes from commands actually run in this audit.

## 1. Executive summary

**Sprint 0 status: COMPLETE.** All mandatory Sprint 0 acceptance criteria were
verified (§2). Every check passes from a clean `npm ci` on npm 10: format, lint,
typecheck, Prisma format/validate/generate, 113 unit and database tests, the
production build, and 63 end-to-end tests at desktop, iPad and mobile
viewports.

The audit found **no CRITICAL issues**. It found **4 HIGH issues, all fixed**:

- an approval could be reused after the content was edited;
- the self-review rule could be bypassed by changing the version author;
- in production, every database access created a new connection pool;
- the lockfile could not be installed with the npm version that ships with
  Node 22.

It also fixed 9 MEDIUM and 4 LOW issues. Some items remain open by design or
need resources this environment does not have (§5).

**Sprint 1 readiness: READY, with two prerequisites** (§7):

1. Provision a Supabase/PostgreSQL development database and apply the three
   committed migrations.
2. Treat authentication and server-side authorization as the first Sprint 1
   deliverable, before any personal or premium data exists.

## 2. Completed requirements

### 2.1 Sprint 0 foundation (mandatory acceptance criteria)

| #   | Requirement                                         | Status | Evidence                                                                                                                                                                    |
| --- | --------------------------------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Inspect Next.js project and dependency versions     | ✅     | Next 16.4.6, React 19.3, TS 5.9.3; all versions pinned exactly                                                                                                              |
| 2   | TypeScript strict mode                              | ✅     | `strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`; `npm run typecheck` exit 0                                                                                      |
| 3   | ESLint and formatting conventions                   | ✅     | ESLint 9 flat config (no `any`, no unjustified `@ts-ignore`, Prisma import boundary, module boundary), Prettier and Tailwind plugin, `.editorconfig`, `.gitattributes` (LF) |
| 4   | shadcn/ui                                           | ✅     | `components.json` (radix-nova), 12 primitives with Turkish screen-reader text                                                                                               |
| 5   | Lucide React and Zod                                | ✅     | lucide-react 1.70.0, zod 4.6.7                                                                                                                                              |
| 6   | Prisma for PostgreSQL (current configuration)       | ✅     | Prisma 7.10.1, `prisma.config.ts`, `prisma-client` generator, `@prisma/adapter-pg`                                                                                          |
| 7   | Environment variable validation                     | ✅     | `src/lib/env/` (Zod; reports variable names, never values); unit-tested                                                                                                     |
| 8   | Safe `.env.example`                                 | ✅     | Placeholders only; secret scan found no credentials in tracked files                                                                                                        |
| 9   | Vitest with a passing unit test                     | ✅     | 9 files, 113 tests                                                                                                                                                          |
| 10  | Playwright homepage smoke test                      | ✅     | `tests/e2e/home.spec.ts`, plus shell tests (63 total)                                                                                                                       |
| 11  | Modular folder structure                            | ✅     | `src/modules/<10 modules>/{domain,application,infrastructure,ui}` with public `index.ts`                                                                                    |
| 12  | Reusable database client                            | ✅     | `getDb()` in `src/lib/db.ts` (fixed in this audit: H3)                                                                                                                      |
| 13  | npm scripts: lint, typecheck, test, test:e2e, build | ✅     | Plus `format`, `format:check` and `db:*` scripts                                                                                                                            |
| 14  | README with Windows setup                           | ✅     | PowerShell steps and troubleshooting. Written but not run on a Windows machine (L-4)                                                                                        |

### 2.2 Database foundation

| Requirement                                      | Status                                                                                                |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| 15 modules (identity → editorial review)         | ✅ 28 tables; see `docs/DATABASE.md`                                                                  |
| User IDs = Supabase Auth UUIDs                   | ✅ `User.id` is a `uuid` without a default                                                            |
| Topic in many categories                         | ✅ `TopicCategory`                                                                                    |
| Free/premium at content level                    | ✅ `accessTier` on Topic, Question, ClinicalCase, TopicSection and ClinicalPearl; defaults to PREMIUM |
| Versioned published content                      | ✅ Immutable versions, enforced by triggers                                                           |
| Attempts keep the version used                   | ✅ Composite FKs; attempts are immutable                                                              |
| Citations to identifiable sources and locations  | ✅ CHECK requires DOI, PMID, ISBN or URL; locator fields                                              |
| Auditable editorial approval                     | ✅ Append-only log; every transition is audited (strengthened in this audit)                          |
| Selected option belongs to the submitted version | ✅ Composite FK, tested                                                                               |
| Idempotent seed (Dahiliye … Atriyal fibrilasyon) | ✅ Catalog only; no medical content, no versions                                                      |
| `prisma format` / `validate` / `generate`        | ✅ exit 0                                                                                             |
| Migrations run only if a database is configured  | ✅ Not run: no database is configured (§6)                                                            |

### 2.3 Design system and application shell

Implemented and verified:

- **Brand tokens:** light and dark themes. A test checks WCAG contrast for 62
  token pairs.
- **Navigation:** desktop sidebar, mobile/tablet slide-over menu, top bar,
  search, guest profile menu and breadcrumbs.
- **Components:** subject, category and topic cards; progress bars; premium
  badges; loading, empty and error states.
- **Pages:** landing, dashboard, subjects, subject, cardiology category, topic
  placeholder, search, login placeholder and 404.
- **Accessibility:** axe-core found 0 WCAG 2.1 A/AA and best-practice
  violations on 10 pages × 3 widths × light/dark (60 scans).

## 3. Findings and fixes

Severity: **CRITICAL** = exploitable now or data loss; **HIGH** = breaks a
core guarantee or setup; **MEDIUM** = weakens a guarantee or is a
defence-in-depth gap; **LOW** = quality or consistency.

### 3.1 Fixed in this audit

| ID        | Severity | Area                      | Finding                                                                                                                                                                                                                                                               | Fix                                                                                                                                                                                                                                                                                                                                                                 |
| --------- | -------- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| H1 (DB-1) | HIGH     | Versioning / editorial    | An `APPROVED` review could be recorded while a version was still DRAFT, or before it was withdrawn and edited. Later, any old APPROVED row let the version move to APPROVED, so content could be published that no reviewer had seen.                                 | Migration `20261126190000_editorial_audit_hardening` adds `EditorialReview.seq` (a strict order). Every forward transition now requires the **latest** non-comment record to be the matching action. APPROVED and CHANGES_REQUESTED can only be recorded while the version is IN_REVIEW, and content is locked in that state. Tested: a stale approval is rejected. |
| H2 (DB-2) | HIGH     | Editorial / authorization | `authorId`, `versionNumber` and the parent id could be changed on a DRAFT. An author could reassign authorship and then approve their own work, or move a version to another item.                                                                                    | These fields are now immutable in every status. Tested.                                                                                                                                                                                                                                                                                                             |
| H3        | HIGH     | Data access               | `getDb()` cached the client only outside production. In production every call created a new `PrismaClient` and `pg` pool, which would exhaust connections.                                                                                                            | The client is now cached on `globalThis` in all environments. New `src/lib/db.test.ts` (fails on the old code).                                                                                                                                                                                                                                                     |
| H4        | HIGH     | Dependencies / setup      | `package-lock.json` had been written by npm 11 (a workaround for an npm 10 resolver bug). `npm ci` on npm 10, the version bundled with Node 22 and used by the README's Windows steps, failed with `Missing: @emnapi/runtime@1.11.3 from lock file`.                  | Regenerated with `npm install --package-lock-only` on npm 10. `npm ci` verified on npm 10.9.9 and npm 11.6.2. The rule is in CLAUDE.md §12.                                                                                                                                                                                                                         |
| M1 (DB-3) | MEDIUM   | AI content governance     | `aiAssisted` could be changed from true to false, hiding AI involvement (CLAUDE.md rule 13).                                                                                                                                                                          | It can now only change from false to true. Tested.                                                                                                                                                                                                                                                                                                                  |
| M2 (DB-4) | MEDIUM   | Editorial governance      | The database did not restrict who could publish, supersede or archive, which CONTENT_STANDARD reserves for ADMIN.                                                                                                                                                     | Per-action role and status rules (DATABASE.md §4 item 6). Tested.                                                                                                                                                                                                                                                                                                   |
| M3 (DB-5) | MEDIUM   | Authorization             | Deactivated users and STUDENT accounts could insert editorial records (COMMENTED, SUBMITTED).                                                                                                                                                                         | Both are now rejected. `fromStatus`/`toStatus` must match. Versions in review must have `submittedAt` (CHECK).                                                                                                                                                                                                                                                      |
| M4        | MEDIUM   | Tests                     | Database invariants had only been checked by an uncommitted scratch script.                                                                                                                                                                                           | `tests/db/migrations.test.ts` (25 tests) applies **all** migrations to in-memory PGlite on every `npm test`. Mutation check: without the hardening migration, 6 tests fail.                                                                                                                                                                                         |
| M5        | MEDIUM   | Dependencies              | `npm audit`: 3 high-severity advisories (`effect` ReDoS GHSA-7589-6fvf-x4pw via `@prisma/config`, counted under production because `prisma` is a peer of `@prisma/client`). Reachable only through the Prisma CLI config loader.                                      | `overrides.effect = 3.22.4` (same major, patched). `npm audit`: 0 vulnerabilities. Prisma validate/generate verified.                                                                                                                                                                                                                                               |
| M6        | MEDIUM   | Security                  | No security headers (clickjacking, MIME sniffing, referrer leakage).                                                                                                                                                                                                  | `X-Frame-Options: DENY`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` and HSTS on all routes. `X-Powered-By` removed. Covered by E2E.                                                                                                                                                                                                          |
| M7        | MEDIUM   | Error handling            | No root `error.tsx` or `global-error.tsx`. Errors on the landing/login pages or in the root layout showed Next.js's default English error page.                                                                                                                       | Added both, in Turkish, showing only the digest and no error details.                                                                                                                                                                                                                                                                                               |
| M8        | MEDIUM   | Client/server boundary    | Topic data could later be exposed through client components if the catalog were imported there. Reviewed: only 5 client components exist (theme switcher, nav links, mobile nav, user menu, error boundary); none imports a module service, the database or env code. | No change needed. The ESLint Prisma import boundary is verified to fire.                                                                                                                                                                                                                                                                                            |
| M9        | MEDIUM   | Documentation             | Docs disagreed with the code: PRD (Specialty→Topic→Subtopic), CLAUDE.md directory layout, README status, ARCHITECTURE frontend, DATABASE.md transition rules.                                                                                                         | All updated. CLAUDE.md §4a now records the design-system rules.                                                                                                                                                                                                                                                                                                     |
| L1        | LOW      | Dependencies              | `shadcn` (the CLI, with many transitive packages) was a runtime dependency although only its CSS is used at build time.                                                                                                                                               | Moved to `devDependencies`.                                                                                                                                                                                                                                                                                                                                         |
| L2        | LOW      | Configuration             | `.env.example` suggested `?pgbouncer=true`, which the `pg` driver adapter ignores.                                                                                                                                                                                    | Removed, with a note explaining why (the adapter uses unnamed statements, which work through Supabase's transaction pooler).                                                                                                                                                                                                                                        |
| L3        | LOW      | Accessibility             | `/dersler` skipped from `h1` to `h3` (axe `heading-order`).                                                                                                                                                                                                           | Added a visually hidden `h2`. axe now reports 0 violations.                                                                                                                                                                                                                                                                                                         |
| L4        | LOW      | Content honesty           | The landing page described content as already "reviewed" (present tense) although none is published.                                                                                                                                                                  | Reworded to future tense; a development notice is shown.                                                                                                                                                                                                                                                                                                            |

### 3.2 Reviewed with no defect found

- **TypeScript and imports:** strict typecheck clean. No `any`, no
  `@ts-ignore`, no broken imports (the build compiles every route).
- **Prisma relationships:** every composite FK targets a matching unique key.
  `prisma validate` passes. Migration SQL matches `migrate diff` output for
  the schema.
- **Exposed credentials:** no secrets in tracked files. `.env*` is ignored
  except the template. Error messages never echo environment values (tested).
- **Premium leakage:** no medical or premium content exists. The catalog sends
  only names, access tier and publication state. Premium badges are
  indicators only and grant nothing.
- **Answer secrecy:** answer keys, rationales, decision keys and debriefs are
  in separate tables. No application code reads them yet.
- **Responsive behaviour:** the shell was checked visually at 390, 820 and
  1440 px. E2E asserts no horizontal overflow on 8 routes × 3 viewports.
- **Keyboard support:** skip link first in tab order. Mobile menu opens with
  Enter and closes on navigation. Radix menus are keyboard operable. Focus
  rings come from the `ring` token, contrast-tested at ≥3:1.

### 3.3 Open findings

| ID  | Severity         | Finding                                                                                                                                                                                                                    | Plan                                                                                                                           |
| --- | ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| O1  | HIGH (scheduled) | **No authentication or authorization yet.** `/panel` and all shell pages are public. `requireUser`/`requireRole`/`canAccess` do not exist. There is no current exposure because no user, premium or answer data is served. | First Sprint 1 deliverable (M2). It must land before any endpoint reads user, attempt, answer-key or premium data.             |
| O2  | MEDIUM           | Migrations have never run on real PostgreSQL or Supabase, only on PGlite (PostgreSQL in WASM). Differences in roles, extensions or Supabase-specific behaviour are untested.                                               | Apply to a disposable Supabase dev project (§6) and run `npm run db:seed` twice to confirm idempotency.                        |
| O3  | MEDIUM           | No Content-Security-Policy. The pre-paint theme script is inline, so a CSP needs a nonce or hash.                                                                                                                          | Add with M2 (alongside `proxy.ts`).                                                                                            |
| O4  | MEDIUM           | No CI pipeline. All checks run manually.                                                                                                                                                                                   | Add a GitHub Actions workflow (npm ci → format:check → lint → typecheck → test → build → Playwright).                          |
| O5  | MEDIUM           | The "one PUBLISHED version per item" trigger can race under concurrent publishes unless the parent row is locked.                                                                                                          | The publishing service must use `SELECT … FOR UPDATE` on the parent (DATABASE.md §4). Add a concurrency test with the service. |
| O6  | LOW              | With Cache Components, the **first** request for an unknown slug streams HTTP 200 (with `noindex` and the Turkish 404 UI); later requests return 404. `dynamicParams=false` is unavailable in this mode.                   | Acceptable for now and covered by E2E. Revisit when the catalog comes from the database.                                       |
| O7  | LOW              | Changes to `accessTier` on Topic, Question and Case are neither versioned nor audited.                                                                                                                                     | Add an audit record when the admin UI is built.                                                                                |
| O8  | LOW              | E2E ran against this environment's preinstalled Chromium (`PLAYWRIGHT_CHROMIUM_EXECUTABLE`), not the exact revision pinned by Playwright 1.65.0.                                                                           | Developers run `npx playwright install chromium`. CI should do the same.                                                       |
| O9  | LOW              | The Windows instructions were written but not run on Windows.                                                                                                                                                              | Verify on the first Windows checkout.                                                                                          |
| O10 | LOW              | The PL/pgSQL trigger layer is a significant piece of logic outside TypeScript.                                                                                                                                             | Mitigated by 25 DB tests. Keep CLAUDE.md §12 and DATABASE.md in sync.                                                          |
| O11 | LOW              | Overlapping entitlement periods are allowed (harmless: access is the union).                                                                                                                                               | Revisit when payments are added.                                                                                               |
| O12 | LOW              | The catalog is read from the seed definition, not the database, so all topics appear as PREMIUM and unpublished. Search covers names only.                                                                                 | Swap in a Prisma repository behind `CatalogRepository` once a database exists.                                                 |
| O13 | —                | Answer-secrecy and premium-gating tests cannot exist yet because there is no code that serves that data.                                                                                                                   | Required alongside the first content read service (CLAUDE.md §8).                                                              |

## 4. Test results (actual runs, 2026-11-26)

Environment: Linux, Node 22.23.5, npm 10.9.9. Clean `node_modules`,
`src/generated` and `.next` before running.

| Command                                             | Exit | Result                                                                                                                                                       |
| --------------------------------------------------- | ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `npm ci` (npm 10.9.9)                               | 0    | Installed; postinstall `prisma generate` succeeded                                                                                                           |
| `npx npm@11.6.2 ci`                                 | 0    | Lockfile also valid on npm 11                                                                                                                                |
| `npm run format:check`                              | 0    | All files formatted                                                                                                                                          |
| `npm run lint`                                      | 0    | 0 errors, 0 warnings (`--max-warnings=0`)                                                                                                                    |
| `npm run typecheck`                                 | 0    | `next typegen` + `tsc --noEmit` clean                                                                                                                        |
| `npm run db:format`                                 | 0    | Schema formatted                                                                                                                                             |
| `npm run db:validate`                               | 0    | "The schema at prisma/schema.prisma is valid"                                                                                                                |
| `npm run db:generate`                               | 0    | Prisma Client 7.10.1 generated                                                                                                                               |
| `npm test`                                          | 0    | **9 files, 113 tests passed** (env 4, catalog seed 5, search 4, catalog service 7, schemas 2, navigation 1, db client 2, design tokens 63, DB invariants 25) |
| `npm run build`                                     | 0    | 20 static/partially prerendered routes                                                                                                                       |
| `npm run test:e2e`                                  | 0    | **63 passed** (21 tests × desktop, iPad gen 7, Pixel 7)                                                                                                      |
| `npm audit`                                         | 0    | 0 vulnerabilities                                                                                                                                            |
| axe-core 4.10.3 (one-off, not a project dependency) | —    | 0 violations, 60 scans                                                                                                                                       |
| Database migrations against a real database         | —    | **Not run:** no database configured (by instruction)                                                                                                         |

## 5. Known limitations

- **No real database.** Migrations and seed have not been applied to any
  persistent database (O2).
- **No authentication.** All pages are public; the user menu always shows the
  guest state and the login page is a disabled placeholder (O1).
- **No medical content.** Topic pages show a "not yet published" state. The
  dashboard progress card uses **labelled demo values** ("Örnek veri"), not
  user statistics.
- **No payments.** Premium badges are informational only.
- **Planned features are not built.** The question bank and clinical cases
  appear in navigation as disabled "Yakında" entries only.
- **Search** matches catalog names only.
- **Unknown slugs** return 200 + `noindex` on first request (O6).
- **Missing infrastructure:** no CSP (O3) and no CI (O4).

## 6. Manual setup requirements

1. **Node.js 22 LTS** (≥ 22.12) with npm 10+. Run `npm ci` (never
   `npm install` for a fresh setup).
2. **Environment file:** `Copy-Item .env.example .env` (Windows) or
   `cp .env.example .env`.
3. **Database (blocks Sprint 1 data work):**
   1. Create a Supabase project, a development project first.
   2. Set `DATABASE_URL` (transaction pooler, port 6543) and `DIRECT_URL`
      (direct or session connection, port 5432) in `.env`.
   3. Run `npm run db:migrate:dev` against the **development** database only.
      This applies the 3 committed migrations.
   4. Run `npm run db:seed` twice. The second run must change nothing.
4. **Supabase Auth (M2):** set `NEXT_PUBLIC_SUPABASE_URL` and
   `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Never put the service-role key in a
   `NEXT_PUBLIC_` variable.
5. **E2E tests:** run `npx playwright install chromium` once, then
   `npm run build` and `npm run test:e2e`.
6. **Git on Windows:** `git config --global core.autocrlf false`
   (`.gitattributes` enforces LF).

## 7. Sprint 1 readiness assessment

| Area                               | Ready?                    | Notes                                                                   |
| ---------------------------------- | ------------------------- | ----------------------------------------------------------------------- |
| Tooling and quality gates          | ✅                        | All gates green from a clean install. CI still to add (O4).             |
| Architecture and module boundaries | ✅                        | Modular monolith; ESLint enforces the Prisma and module boundaries.     |
| Database schema                    | ✅ (untested on Supabase) | Invariants enforced and tested on PGlite. Apply to Supabase first (O2). |
| Design system and shell            | ✅                        | Tokens, themes and components ready; 0 axe violations.                  |
| Authentication and authorization   | ❌ not started            | First Sprint 1 deliverable (O1).                                        |
| Content pipeline                   | ❌ not started            | Editor workflow, content hashing (A11), publish checks (A6–A8).         |

**Verdict:** Sprint 0 is complete. Sprint 1 can start once a development
database is provisioned and the migrations have been applied to it. These are
the only blockers, and they need credentials that only the project owner can
provide.

Recommended Sprint 1 order:

1. Supabase Auth with `@supabase/ssr`, `proxy.ts` session refresh, and an
   idempotent `User` upsert.
2. `requireUser`, `requireRole` and `canAccess`, with tests.
3. Protect `/panel`.
4. Replace the static catalog repository with a Prisma repository.
5. CI workflow and CSP.
