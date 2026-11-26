# MedLogic — Roadmap

Status: Draft · Last updated: 2026-11-26

Each milestone ends with: lint, typecheck, relevant tests, build — all passing
(see `CLAUDE.md` §11).

## M0 — Documentation & conventions ✅

- CLAUDE.md, PRD, Architecture, Roadmap, Content Standard.

## M1 — Project foundation ✅ (Sprint 0; CI workflow still open)

- ✅ Design system (semantic tokens, light/dark, contrast tests) and
  responsive application shell with catalog navigation and search.
- ✅ Sprint 0 audit: see `docs/SPRINT_0_REPORT.md`.

- Next.js App Router + TypeScript strict + Tailwind + shadcn/ui scaffold.
- ESLint, Prettier, `typecheck` script, Vitest, Playwright configured.
- `src/lib/env/` with Zod env parsing; `.env.example`.
- Base layout, Turkish string catalog, responsive shell (header, nav, footer
  with medical disclaimer).
- Folder structure per `docs/ARCHITECTURE.md`.
- CI workflow (lint, typecheck, test, build).

## M2 — Database & authentication

- ✅ Prisma setup and full initial schema with integrity migration
  (`docs/DATABASE.md`). Not yet applied to a real database.
- Supabase Auth integration (`@supabase/ssr`): sign up, sign in, sign out,
  email verification, password reset; auth callback.
- `identity` module: `getCurrentUser`, `requireUser`, `requireRole`.
- `entitlements` module: `canAccess`, `requireEntitlement`.
- Protected route groups; `proxy.ts` session refresh.
- Tests: authz helpers, entitlement decisions; E2E sign-up/sign-in.

## M3 — Content model & editorial workflow

- ✅ Schema for versioned topics/questions/cases, sources, citations,
  editorial reviews and key tables (done in the database foundation).
- Zod schemas for editor inputs and canonical content hashing.
- Editor UI: create/edit draft, attach sources, submit for review.
- Reviewer UI: approve / request changes; publish approved versions.
- Version history; immutability of published versions.
- Tests: lifecycle transitions, role restrictions, AI-assisted flag cannot
  bypass review.

## M4 — Catalog & topic summaries

- Cardiology topic tree browsing.
- Topic summary pages with references and last-reviewed date.
- Free vs premium gating with locked preview DTOs.
- Tests: no premium leakage in RSC payloads.

## M5 — Question bank & quiz

- Topic practice and mixed quick quiz.
- Server-side grading; explanations after submission only.
- Bookmarks, error reports.
- Tests: answer-key secrecy (DTO + network payload assertions), idempotent
  submission, E2E quiz flow on 3 viewports.

## M6 — Interactive clinical cases

- Linear case player with step unlocking.
- Step feedback after submission; case summary.
- Tests: future steps not delivered early; E2E case flow.

## M7 — Progress & admin

- Per-topic stats, attempt history.
- Admin: role assignment, manual premium grants, error report triage.

## M8 — MVP hardening & pilot launch

- Accessibility pass (WCAG AA), performance pass, security review.
- KVKK privacy notice, terms, disclaimer copy reviewed.
- Seed with **reviewed** cardiology pilot content (editorial team).
- Pilot with a small user group; collect metrics.

## Post-MVP (unordered, subject to approval)

- Payments and subscriptions (Turkey-compatible provider).
- Additional specialties.
- Spaced repetition and adaptive practice.
- Timed TUS mock exams.
- Branching clinical cases; ECG/imaging interpretation modules.
- Social login.
- AI-assisted drafting tools for editors (never auto-publish).
