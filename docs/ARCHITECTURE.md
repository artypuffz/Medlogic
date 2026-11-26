# MedLogic — Architecture

Status: Planned (not yet implemented) · Last updated: 2026-11-26

## 1. Overview

MedLogic is a **modular monolith** built on Next.js App Router. One deployable
application, one PostgreSQL database, clear internal module boundaries. This
keeps operations simple while allowing modules to be extracted later if ever
needed (not planned).

```
            ┌──────────────────────────────────────────────┐
 Browser ──▶│ Next.js (App Router)                          │
            │  app/  ── RSC pages, server actions, routes   │
            │    │                                          │
            │    ▼                                          │
            │  modules/<x>/application  (use cases, authz)  │
            │    │            │                             │
            │    ▼            ▼                             │
            │  domain/     infrastructure/ (Prisma)         │
            └────────────────────┬──────────────┬──────────┘
                                 │              │
                          PostgreSQL       Supabase Auth
```

Hosting assumption: a managed Next.js host (e.g. Vercel) and managed
PostgreSQL (Supabase Postgres is a natural fit since Supabase Auth is used).
No Docker requirement, no Redis, no queues.

## 2. Modules

| Module         | Responsibility                                                                               |
| -------------- | -------------------------------------------------------------------------------------------- |
| `identity`     | Session resolution, user profile, roles. Wraps Supabase Auth.                                |
| `entitlements` | Free/premium access tiers, feature checks. Future: billing integration.                      |
| `catalog`      | Specialty / topic / subtopic hierarchy, topic summaries.                                     |
| `content`      | Versioned medical content, source references, editorial workflow (draft → review → publish). |
| `questions`    | Question bank read models for learners; answer keys isolated.                                |
| `quiz`         | Quiz sessions, attempts, server-side grading.                                                |
| `cases`        | Interactive clinical cases, step progression, step grading.                                  |
| `progress`     | Aggregated statistics, bookmarks.                                                            |
| `feedback`     | User error reports and their resolution.                                                     |
| `admin`        | User/role/entitlement management UIs and use cases.                                          |

Dependency direction (allowed calls):

```
quiz ──▶ questions ──▶ content ──▶ catalog
cases ─────────────────▶ content
progress ◀── quiz, cases (via application-layer events/functions)
all ──▶ identity, entitlements
```

No cycles. Modules communicate through each other's public `index.ts`
(application-layer functions and DTO types), never via another module's Prisma
repositories.

## 3. Layering inside a module

```
modules/quiz/
  domain/          grading.ts, quiz-session.ts        (pure, unit tested)
  application/     start-quiz.ts, submit-answer.ts    (authz + orchestration)
  infrastructure/  quiz-repository.ts                 (Prisma only here)
  ui/              quiz-player.tsx                    (client/server components)
  schemas.ts       Zod input/output schemas
  index.ts         public API
```

- Route files in `app/` stay thin: parse params → call application function →
  render.
- Server actions live next to the feature (`app/.../actions.ts`) and delegate
  to the application layer.
- Route handlers (`app/api/**`) only for webhooks, external callers, or where
  server actions are unsuitable.

## 4. Authentication & authorization

- **Supabase Auth** handles credentials, email verification, password reset.
  Integration via `@supabase/ssr` with cookie-based sessions.
- Next.js `src/proxy.ts` (Next 16's replacement for `middleware.ts`) refreshes the session cookie and performs coarse
  redirects for unauthenticated users. It is **not** the security boundary.
- The security boundary is the application layer: every use case calls
  `requireUser()` / `requireRole()` / `requireEntitlement()`, which validate the
  session server-side with `supabase.auth.getUser()`.
- A local `User` row (Prisma) is keyed by the Supabase `auth.users.id` (UUID)
  and stores profile, role and entitlement. Created on first authenticated
  request (idempotent upsert) or via auth callback.
- Roles: `STUDENT | EDITOR | REVIEWER | ADMIN`. Premium is an entitlement
  record with optional expiry, independent of role.
- Supabase Row Level Security: the app accesses Postgres via Prisma with a
  server-side connection, so authorization is enforced in application code.
  RLS on app tables is enabled with no public policies so that the Supabase
  anon key cannot read app data directly.

## 5. Data model (planned, high level)

```
User(id uuid = supabase auth id, email, displayName, trainingStage, role, createdAt, updatedAt)
Entitlement(id, userId, tier: FREE|PREMIUM, startsAt, endsAt?, grantedById, note)

Specialty(id, slug, nameTr)
Topic(id, specialtyId, parentId?, slug, nameTr, order)

ContentItem(id, type: TOPIC_SUMMARY|QUESTION|CASE, topicId, accessTier: FREE|PREMIUM,
            currentPublishedVersionId?, status, createdAt, updatedAt)
ContentVersion(id, contentItemId, versionNumber, status: DRAFT|IN_REVIEW|APPROVED|PUBLISHED|ARCHIVED,
               body jsonb (type-specific, Zod-validated), authorId, aiAssisted bool,
               reviewedById?, reviewedAt?, publishedAt?, changeNote, createdAt)
SourceReference(id, kind: GUIDELINE|ARTICLE|TEXTBOOK|OTHER, title, organization?, year,
                edition?, url?, doi?, pmid?, accessedAt)
ContentVersionSource(contentVersionId, sourceReferenceId, locator (section/page), note)
ReviewEvent(id, contentVersionId, reviewerId, decision: APPROVE|REQUEST_CHANGES|COMMENT, comment, createdAt)

QuestionKey(contentVersionId, correctOptionId, optionExplanations jsonb)   -- isolated answer data
CaseStepKey(contentVersionId, stepId, correctChoiceIds, feedback jsonb)    -- isolated answer data

QuizSession(id, userId, mode, topicId?, status, startedAt, completedAt?)
QuizSessionItem(id, sessionId, contentVersionId, position)
QuestionAttempt(id, userId, sessionItemId, selectedOptionId, isCorrect, answeredAt)

CaseAttempt(id, userId, contentVersionId, currentStep, status, startedAt, completedAt?)
CaseStepAttempt(id, caseAttemptId, stepId, selectedChoiceIds, isCorrect, answeredAt)

Bookmark(userId, contentItemId, createdAt)
ErrorReport(id, userId, contentVersionId, category, message, status, resolvedById?, resolution?, createdAt)
```

Key properties:

- Attempts reference a specific **ContentVersion**, so historical results stay
  meaningful after content is updated.
- Answer keys are stored in separate tables (`QuestionKey`, `CaseStepKey`)
  that are only read by grading code and by the editor module.
- `body` JSON shapes are defined and validated with Zod per content type
  (see `docs/CONTENT_STANDARD.md`).

## 6. Answer secrecy design

1. Learner read models (`questions` module) select only stem, options (id +
   text), media, and metadata. They never join `QuestionKey`.
2. `submitAnswer` (quiz application layer) validates input, verifies the
   session belongs to the user, records the attempt, **then** loads the key,
   grades via pure domain function, and returns the result DTO including
   explanation and references.
3. Re-submission of an already answered item is rejected (idempotent: returns
   the stored result).
4. Cases: `getCaseStep` returns only steps ≤ `currentStep`; feedback for a step
   is returned only after that step's attempt is recorded.
5. Tests assert that serialized learner DTOs contain no key fields.

## 7. Premium gating design

- `entitlements.canAccess(user, accessTier)` is the single decision point.
- Content read use cases return either a `FullContentDTO` or a
  `LockedContentDTO { id, title, summary, locked: true }`. The full body is never
  loaded into memory for the response when locked.
- Free-tier quotas (if any) are counted server-side from attempt tables.
- Static generation/caching: premium pages are rendered dynamically per
  request; never statically cached with full content. Public pages may be
  statically generated only with free content.

## 8. Validation

- Zod schemas in each module's `schemas.ts` for every server action, route
  handler, search param and content body.
- `src/lib/env/` parses `process.env` with Zod; the app fails fast on missing
  config. Server-only vs public variables are separated.

## 9. Frontend

- RSC by default; client components for quiz player, case player, forms.
- shadcn/ui components copied into `src/components/ui`.
- Tailwind with mobile-first breakpoints; tested at 360px, 768px, 1024px
  (iPad landscape), 1280px+.
- Turkish strings in `src/i18n/tr.ts`; `lang="tr"` on `<html>`. Single-locale
  by design; no i18n routing in MVP.

## 10. Testing strategy

| Layer       | Tool                                      | Focus                                                          |
| ----------- | ----------------------------------------- | -------------------------------------------------------------- |
| Domain      | Vitest                                    | Grading, state transitions, editorial lifecycle                |
| Application | Vitest (with test DB or repository fakes) | Authz, entitlements, answer secrecy                            |
| Schemas     | Vitest                                    | Content body validation, input validation                      |
| E2E         | Playwright                                | Auth, quiz, case, premium gate, editorial publish; 3 viewports |

## 11. Observability & operations

- Structured server logging via a small `lib/logger.ts` wrapper (no external
  service required for MVP).
- Error boundaries with Turkish error messages; no stack traces to users.
- Database migrations via Prisma; backups provided by the managed Postgres host.

## 12. Explicitly rejected (for now)

- Microservices, separate API server, GraphQL.
- Redis / external cache / queues — use Postgres and Next.js caching.
- Docker as a development requirement (developers may use it optionally for a
  local Postgres).
- Supabase client-side direct table access from the browser.

## 13. Decisions requiring approval to change

- Modular monolith on Next.js App Router.
- Prisma as the sole data-access layer for app tables.
- Supabase Auth as identity provider.
- Answer keys stored separately from learner-visible content.
- Content versioning with immutable published versions.
