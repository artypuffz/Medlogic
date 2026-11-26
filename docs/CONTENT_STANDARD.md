# MedLogic — Medical Content Standard

Status: Draft v0.1 · Last updated: 2026-11-26

This standard governs all medical content on MedLogic: topic summaries,
questions, explanations and clinical cases. It applies to human-written and
AI-assisted content equally.

## 1. Core principles

1. **Every medical claim is sourced.** Each content version lists at least one
   source reference; key recommendations cite a specific source and locator
   (section, table, page or recommendation number).
2. **Human review before publication.** No content is published without
   approval by a qualified reviewer distinct from the author.
3. **No automatic publication of AI-generated content.** AI-assisted drafts
   are flagged (`aiAssisted = true`) and follow the full review workflow.
4. **Nothing is labelled "verified" without review.** The system never marks
   content as reviewed/verified unless a recorded reviewer approval exists.
   Placeholder or seed content is labelled as such.
5. **Versioned and traceable.** Published versions are immutable; changes
   create a new version with a change note.
6. **Currency.** Content records the guideline edition it is based on and a
   last-reviewed date; it is scheduled for re-review.
7. **Educational, not medical advice.** Content carries the platform
   disclaimer.

## 2. Language and style

- All learner-facing content is in **Turkish**, using standard Turkish medical
  terminology. Common international abbreviations are allowed (e.g. EKG/ECG,
  STEMI, NYHA, LVEF) with the Turkish expansion on first use.
- Guideline names may stay in original form (e.g. "ESC 2023 Akut Koroner
  Sendromlar Kılavuzu").
- Drug names: generic (INN) names; no brand promotion.
- Units: SI units, consistent with Turkish clinical practice (e.g. mg/dL where
  conventional in Turkey, mmHg).
- Neutral, precise tone; avoid absolute language unless the source supports it.
- Recommendation strength and evidence level stated when the source provides
  them (e.g. "Sınıf I, Kanıt düzeyi A").

## 3. Source hierarchy

Preferred, in order:

1. Current international and national guidelines (ESC, AHA/ACC, Türk
   Kardiyoloji Derneği, T.C. Sağlık Bakanlığı).
2. Systematic reviews / meta-analyses; landmark RCTs.
3. Standard textbooks (with edition).
4. Other peer-reviewed literature.

Not acceptable as sole source: unreviewed websites, social media, AI output,
uncited lecture notes.

## 4. Source reference fields

| Field                  | Required                     | Notes                                    |
| ---------------------- | ---------------------------- | ---------------------------------------- |
| kind                   | Yes                          | GUIDELINE, ARTICLE, TEXTBOOK, OTHER      |
| title                  | Yes                          | Original title                           |
| organization / authors | Yes                          | e.g. ESC                                 |
| year                   | Yes                          | Publication year                         |
| edition / version      | If applicable                |                                          |
| doi / pmid / url       | At least one where available |                                          |
| locator                | Recommended                  | Section, table, page, recommendation no. |
| accessedAt             | For URLs                     |                                          |

## 5. Content types

### 5.1 Topic summary (`TOPIC_SUMMARY`)

- Title, learning objectives (3–6), structured sections (tanım, epidemiyoloji,
  patofizyoloji, klinik, tanı, tedavi, TUS'ta dikkat), key points.
- Free-tier overview section separable from premium body.
- Sources and "Son gözden geçirme" date displayed.

### 5.2 Question (`QUESTION`)

- Single best answer, exactly 5 options (A–E), one correct.
- Stem: clinical vignette preferred; no clues via grammar or option length.
- Learner-visible body: stem, options (stable IDs), optional media, difficulty,
  topic tags.
- **Key (stored separately):** correct option ID, explanation for the correct
  answer, rationale for each distractor, references.
- Avoid "hepsi / hiçbiri" options and negatively worded stems unless
  pedagogically necessary (then bold "**değildir**").
- Do not reproduce copyrighted past TUS questions verbatim; original or
  licensed content only.

### 5.3 Clinical case (`CASE`)

- Ordered steps; each step: narrative/findings, a decision prompt, choices
  with stable IDs.
- **Key (stored separately per step):** correct choice ID(s), feedback per
  choice, references.
- Final summary: diagnosis, management rationale, key learning points.
- Patient details are fictional; no real patient data or identifiable
  information. Images must be licensed or original, with attribution.

## 6. Editorial workflow

The database enforces this lifecycle (including `CHANGES_REQUESTED` and
`SUPERSEDED`), content immutability after submission, and non-author
approval. See `docs/DATABASE.md` §4 and §7.

```
DRAFT ──submit──▶ IN_REVIEW ──approve──▶ APPROVED ──publish──▶ PUBLISHED
  ▲                   │                                             │
  └─request changes───┘                          new edit ──▶ new DRAFT version
                                                 retire   ──▶ ARCHIVED
```

| Role     | Can                                                        |
| -------- | ---------------------------------------------------------- |
| EDITOR   | Create/edit drafts, attach sources, submit for review      |
| REVIEWER | Approve, request changes, comment; cannot approve own work |
| ADMIN    | Publish/archive, manage roles; still cannot bypass review  |

Rules:

- Author and approving reviewer must be different users.
- Publishing requires an APPROVED version with ≥1 source reference and a
  complete key (for questions/cases).
- Every transition is recorded as a `ReviewEvent` with user and timestamp.
- Published versions are never edited in place or hard-deleted.

## 7. AI-assisted content

- AI tools may be used only to draft, translate, or suggest distractors.
- AI-assisted versions are flagged and display the flag to reviewers.
- Reviewers must verify every claim against cited sources; AI-suggested
  references must be checked to exist and to support the claim.
- AI output must never be presented to learners as reviewed until approval.

## 8. Review checklist (reviewer)

- [ ] Medically accurate per cited, current sources
- [ ] Every key claim has a source and locator
- [ ] Guideline edition is current; recommendation class/level correct
- [ ] Single unambiguous correct answer; distractors plausible but wrong
- [ ] Explanations cover correct answer and each distractor
- [ ] Turkish terminology and grammar correct
- [ ] No real patient data; images licensed
- [ ] Access tier (FREE/PREMIUM) set intentionally
- [ ] Difficulty and topic tags appropriate

## 9. Maintenance and corrections

- Default re-review interval: 12 months, or sooner when a relevant guideline
  is updated.
- User error reports are triaged within a defined SLA (target: 7 days);
  confirmed errors produce a new version with a change note.
- Critical safety errors: content is unpublished (archived) immediately pending
  correction.
- When a guideline changes, affected items are found via their source
  references and queued for review.
