# MedLogic

Turkish-language medical education platform for TUS preparation, clinical
reasoning, guideline-based learning and interactive clinical cases.

> Status: **Sprint 0 complete with blockers noted** (see
> [`docs/SPRINT_0_REPORT.md`](docs/SPRINT_0_REPORT.md)). Tooling, database
> schema and the responsive application shell are in place. Authentication,
> real content and progress tracking are not implemented yet.

Project documentation:

- [`CLAUDE.md`](CLAUDE.md) — permanent project rules and conventions
- [`docs/PRD.md`](docs/PRD.md) — product requirements and MVP scope
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — architecture and module boundaries
- [`docs/DATABASE.md`](docs/DATABASE.md) — data model, versioning and invariants
- [`docs/ROADMAP.md`](docs/ROADMAP.md) — milestones
- [`docs/CONTENT_STANDARD.md`](docs/CONTENT_STANDARD.md) — medical content and review standard
- [`docs/SPRINT_0_REPORT.md`](docs/SPRINT_0_REPORT.md) — Sprint 0 audit and readiness

## Tech stack

Next.js 16 (App Router, Turbopack) · React 19 · TypeScript (strict) ·
Tailwind CSS 4 · shadcn/ui (Radix) · Lucide · Zod 4 · Prisma 7 (PostgreSQL,
`@prisma/adapter-pg`) · Supabase Auth (from milestone M2) · Vitest · Playwright.

## Prerequisites

- **Node.js 22 LTS** (≥ 22.12). Includes npm 10+.
- **Git**.
- A **PostgreSQL** database for database work (e.g. a Supabase project).
  Docker and a local PostgreSQL server are **not** required. The app builds and
  the unit/E2E smoke tests run without a database.

## Windows setup

The commands below work in **PowerShell** and in **Windows Terminal**.

1. **Install Node.js 22 LTS**

   ```powershell
   winget install OpenJS.NodeJS.LTS
   ```

   Or download the LTS installer from <https://nodejs.org>. Close and reopen the
   terminal, then check:

   ```powershell
   node -v   # v22.x
   npm -v    # 10.x or newer
   ```

2. **Install Git** (if needed) and keep LF line endings

   ```powershell
   winget install Git.Git
   git config --global core.autocrlf false
   ```

   The repository's `.gitattributes` enforces LF; `core.autocrlf false` stops
   Git from converting files on checkout.

3. **Clone and install**

   ```powershell
   git clone https://github.com/artypuffz/medlogic.git
   cd medlogic
   npm ci
   ```

   `npm ci` installs the exact versions from `package-lock.json` and runs
   `prisma generate` automatically (`postinstall`).

   If PowerShell reports that running scripts is disabled (`npm.ps1 cannot be
loaded`), run once:

   ```powershell
   Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
   ```

4. **Create your environment file**

   ```powershell
   Copy-Item .env.example .env
   ```

   Open `.env` and replace the placeholders. See
   [Environment variables](#environment-variables). Never commit `.env`.

5. **Run the development server**

   ```powershell
   npm run dev
   ```

   Open <http://localhost:3000>.

6. **Install the Playwright browser (once, for E2E tests)**

   ```powershell
   npx playwright install chromium
   ```

### Windows troubleshooting

- **Long paths:** if `npm ci` fails with path-length errors, enable long paths
  (admin PowerShell):
  `New-ItemProperty -Path "HKLM:\SYSTEM\CurrentControlSet\Control\FileSystem" -Name LongPathsEnabled -Value 1 -PropertyType DWORD -Force`
- **Antivirus slowness:** excluding the project folder from real-time scanning
  speeds up installs and builds considerably.
- **Port in use:** `npm run dev -- --port 3001`.
- **`EPERM` on `src/generated/prisma`:** stop `npm run dev` (it locks the query
  engine files) and rerun `npm run db:generate`.

## macOS / Linux setup

```bash
nvm use        # reads .nvmrc (Node 22)
npm ci
cp .env.example .env
npm run dev
```

## Environment variables

Validated with Zod in `src/lib/env/` (names are reported on error, values are
never printed).

| Variable                               | Scope      | Required           | Purpose                                 |
| -------------------------------------- | ---------- | ------------------ | --------------------------------------- |
| `DATABASE_URL`                         | server     | when using the DB  | Runtime (pooled) PostgreSQL connection  |
| `DIRECT_URL`                           | server/CLI | optional           | Direct connection for Prisma migrations |
| `NEXT_PUBLIC_APP_URL`                  | public     | optional (default) | Canonical app URL                       |
| `NEXT_PUBLIC_SUPABASE_URL`             | public     | from M2            | Supabase project URL                    |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | public     | from M2            | Supabase publishable (anon) key         |

Never place a Supabase service-role/secret key in a `NEXT_PUBLIC_` variable.

## npm scripts

| Script                      | What it does                                                         |
| --------------------------- | -------------------------------------------------------------------- |
| `npm run dev`               | Development server                                                   |
| `npm run build`             | Production build                                                     |
| `npm run start`             | Serve the production build                                           |
| `npm run lint`              | ESLint (zero warnings allowed)                                       |
| `npm run format`            | Prettier write                                                       |
| `npm run format:check`      | Prettier check                                                       |
| `npm run typecheck`         | Generate Next.js route types, then `tsc --noEmit`                    |
| `npm test`                  | Vitest unit + database-invariant tests (in-memory PGlite, no server) |
| `npm run test:watch`        | Vitest in watch mode                                                 |
| `npm run test:e2e`          | Playwright smoke tests (run `npm run build` first)                   |
| `npm run db:format`         | `prisma format`                                                      |
| `npm run db:validate`       | `prisma validate`                                                    |
| `npm run db:generate`       | `prisma generate`                                                    |
| `npm run db:migrate:dev`    | Create/apply a migration (development database only)                 |
| `npm run db:migrate:deploy` | Apply committed migrations (staging/production)                      |
| `npm run db:seed`           | Idempotent seed (catalog structure only, no medical content)         |

### Running E2E tests

```powershell
npm run build
npm run test:e2e
```

Playwright starts `npm run start` itself and runs the smoke test at desktop,
iPad and mobile viewports in Chromium. To test an already-running server, set
`PLAYWRIGHT_BASE_URL`. To use a preinstalled Chromium, set
`PLAYWRIGHT_CHROMIUM_EXECUTABLE` to its path.

## Database workflow

1. Create a PostgreSQL database (e.g. a Supabase project) and set
   `DATABASE_URL` / `DIRECT_URL` in `.env`.
2. Create the first migration against a **development** database:
   `npm run db:migrate:dev -- --name init`
3. Seed: `npm run db:seed`
4. Commit `prisma/migrations/`.

Never run `prisma migrate reset` or `db push --accept-data-loss` against a
shared database. See `CLAUDE.md` §3.19 and `docs/DATABASE.md`.

## Pages

| URL                             | Page                                           |
| ------------------------------- | ---------------------------------------------- |
| `/`                             | Public landing page                            |
| `/panel`                        | Dashboard (guest view, labelled demo progress) |
| `/dersler`                      | Subjects                                       |
| `/dersler/dahiliye`             | Subject (categories)                           |
| `/dersler/dahiliye/kardiyoloji` | Cardiology category                            |
| `/konular/<slug>`               | Topic placeholder (no content yet)             |
| `/ara?q=`                       | Catalog search                                 |
| `/giris`                        | Login placeholder (disabled)                   |

## Project structure

```
src/
  app/            Next.js routes (thin)
  components/     shared components; ui/ = shadcn/ui
  generated/      Prisma client (generated, git-ignored)
  i18n/tr.ts      Turkish UI strings
  lib/            db client, env validation, utilities
  modules/        business modules (domain / application / infrastructure / ui)
prisma/           schema, seed, migrations
tests/e2e/        Playwright tests (desktop, iPad, mobile)
tests/db/         migration and invariant tests (in-memory PostgreSQL)
docs/             product and technical documentation
```
