# MedLogic — Product Requirements Document (PRD)

Status: Draft v0.1 · Owner: Product / Engineering · Last updated: 2026-11-26

## 1. Vision

MedLogic helps Turkish medical students and junior physicians prepare for TUS
and build durable clinical reasoning by combining exam-style questions,
guideline-anchored learning and interactive clinical cases — all with
transparent, reviewed sources.

## 2. Problem

- TUS preparation materials are often question banks with thin explanations
  and weak links to current guidelines.
- Learners memorize facts without practicing step-by-step clinical reasoning.
- Content quality and sourcing are frequently opaque; outdated information
  persists.

## 3. Target users

| Persona                      | Description                           | Primary need                                              |
| ---------------------------- | ------------------------------------- | --------------------------------------------------------- |
| TUS candidate                | Final-year student or recent graduate | Efficient, exam-relevant practice with clear explanations |
| Intern / junior doctor       | Early clinical practice               | Guideline-based reasoning on realistic cases              |
| Editor / reviewer (internal) | Physician content team                | Author, source, review and publish content safely         |
| Admin (internal)             | Operations                            | Manage users, roles, entitlements                         |

## 4. Product principles

1. **Sourced, reviewed, versioned** — every medical statement traces to a
   reference and a human review.
2. **Reasoning over recall** — explanations show _why_, not just _what_.
3. **Turkish first** — all UI and content in Turkish; international guideline
   names may stay in original form (e.g. "ESC 2023").
4. **Fair freemium** — free tier is genuinely useful; premium adds depth and
   volume.
5. **Secure by default** — answers and premium content never leak to the client.

## 5. MVP scope (Cardiology)

### 5.1 In scope

**Accounts & access**

- Email/password sign up and sign in via Supabase Auth; email verification;
  password reset.
- Profile: display name, training stage (öğrenci, intörn, pratisyen, asistan),
  target exam year.
- Roles: STUDENT, EDITOR, REVIEWER, ADMIN.
- Entitlements: FREE, PREMIUM (manually granted by admin in MVP).

**Content catalog**

- Subject → hierarchical categories → topics (a topic may belong to several
  categories). MVP: Dahiliye → Kardiyoloji → İskemik kalp hastalıkları, Kalp
  yetersizliği, Aritmiler; further cardiology categories (e.g. Hipertansiyon,
  Kapak hastalıkları) are added through the catalog. See `docs/DATABASE.md`.
- Topic pages: short guideline-based learning summaries ("Konu özeti") with
  source references and "last reviewed" date.

**Question bank (TUS-style)**

- Single-best-answer multiple-choice questions (5 options, A–E).
- Practice modes: by topic; mixed quick quiz (10 questions).
- Answers and explanations revealed **only after submission** (per question
  in practice mode, or at end of quiz).
- Explanation with rationale per option and source references.
- Bookmark question; report an error ("Hata bildir").

**Interactive clinical cases**

- Linear multi-step cases: presentation → history/exam findings → workup
  decisions → diagnosis → management.
- Each step has a decision (single or multiple choice); feedback revealed after
  the step is submitted; subsequent step content not sent before it is unlocked.
- Case summary with key learning points and references.

**Progress**

- Per-topic accuracy, questions answered, cases completed.
- Attempt history.

**Freemium gating**

- Free: limited set of questions per topic, selected free cases, all topic
  summaries' overviews.
- Premium: full question bank, all cases, full topic summaries, detailed stats.
- Locked items show title/summary and a Turkish upgrade prompt.

**Editorial workflow (internal)**

- Create/edit drafts of topics, questions and cases.
- Attach structured source references.
- Status lifecycle: DRAFT → IN_REVIEW → APPROVED → PUBLISHED → ARCHIVED.
- Reviewer approval required before publishing; version history retained.
- AI-assisted drafts (if any) are flagged and cannot skip review.
- Handling of user error reports.

### 5.2 Out of scope for MVP

- Payment processing / subscriptions (premium granted manually; payments in a
  later milestone).
- Specialties other than cardiology.
- Mobile native apps (responsive web only).
- Branching (non-linear) cases, ECG/image interpretation tools beyond static
  images.
- Spaced repetition scheduling, adaptive question selection.
- Full TUS mock exams with timing and national ranking.
- Social features, comments, forums.
- AI tutor / chat.
- Social login (may be added later via Supabase).

## 6. Functional requirements (MVP)

| ID    | Requirement                                                                                                          |
| ----- | -------------------------------------------------------------------------------------------------------------------- |
| FR-1  | Users can register, verify email, sign in, sign out, reset password.                                                 |
| FR-2  | Server validates session on every protected request.                                                                 |
| FR-3  | Users browse the cardiology topic tree.                                                                              |
| FR-4  | Free users access only items flagged `accessTier = FREE`; premium items return a locked preview.                     |
| FR-5  | Users start a quiz; the server returns questions without answer keys.                                                |
| FR-6  | Users submit answers; the server grades and only then returns correctness, explanations and references.              |
| FR-7  | Users progress through clinical case steps; next-step content is delivered only after the current step is submitted. |
| FR-8  | Users see progress statistics per topic.                                                                             |
| FR-9  | Users can bookmark questions and report content errors.                                                              |
| FR-10 | Editors create and edit drafts with source references.                                                               |
| FR-11 | Reviewers approve or request changes; only approved content can be published.                                        |
| FR-12 | Published content is immutable per version; edits create a new version.                                              |
| FR-13 | Admins assign roles and premium entitlements.                                                                        |
| FR-14 | Each content item displays its sources and last-reviewed date.                                                       |

## 7. Non-functional requirements

- **Language:** All UI Turkish; Turkish collation/locale for sorting and dates.
- **Responsiveness:** Mobile, iPad (portrait/landscape), desktop.
- **Performance:** LCP < 2.5s on 4G for main pages; quiz interactions < 300ms
  server response p95 under MVP load.
- **Security:** Server-side authz; no answer or premium leakage; OWASP top-10
  awareness; secrets only in environment.
- **Privacy:** KVKK (Turkish data protection law) awareness — minimal personal
  data, privacy notice, account deletion request path.
- **Accessibility:** WCAG 2.1 AA target.
- **Reliability:** Attempts persisted server-side; no progress lost on refresh.

## 8. Success metrics (MVP)

- Activation: % of new users completing ≥10 questions in first session.
- Retention: D7 return rate.
- Engagement: questions answered per active user per week; cases completed.
- Conversion intent: upgrade-prompt click-through rate.
- Quality: error reports per 1,000 question views; median time-to-resolve.

## 9. Legal / medical disclaimer

The platform is educational and does not provide medical advice. A Turkish
disclaimer is shown in the footer and on content pages. Content is reviewed by
qualified physicians but may contain errors; users can report errors.

## 10. Open questions

- Payment provider for Turkey (e.g. iyzico, Stripe availability) — deferred.
- Exact free-tier quotas (questions per topic/day).
- Editorial team size and reviewer qualification requirements.
- Whether to license existing question content or author fully in-house.
