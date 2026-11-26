/**
 * Database invariant tests.
 *
 * Applies every committed migration, in order, to an in-memory PostgreSQL
 * (PGlite, WebAssembly: no server, no network, no external database) and
 * checks the constraints and triggers documented in docs/DATABASE.md.
 * PGlite is real PostgreSQL compiled to WASM, but it is not a substitute for
 * applying the migrations to the target Supabase instance.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";

const MIGRATIONS_DIR = join(process.cwd(), "prisma/migrations");

const id = (prefix: number, n: number) =>
  `${String(prefix).padStart(8, "0")}-0000-4000-8000-${String(n).padStart(12, "0")}`;

const EDITOR = id(1, 1);
const REVIEWER = id(1, 2);
const ADMIN = id(1, 3);
const LEARNER = id(1, 4);
const STUDENT = id(1, 5);
const SUBJECT = id(2, 1);
const CARDIO = id(3, 1);
const ARRHYTHMIA = id(3, 2);
const TOPIC = id(4, 1);
const SOURCE = id(5, 1);
const HASH = "a".repeat(64);

let db: PGlite;

async function run(sql: string): Promise<void> {
  await db.exec(sql);
}

/** Runs inside a transaction that is always rolled back on failure. */
async function expectReject(sql: string, message: RegExp): Promise<void> {
  await expect(db.transaction(async (tx) => tx.exec(sql))).rejects.toThrow(message);
}

async function scalar<T>(sql: string): Promise<T> {
  const result = await db.query<{ v: T }>(sql);
  const row = result.rows[0];
  if (!row) throw new Error(`No row for: ${sql}`);
  return row.v;
}

function review(
  action: string,
  actor: string,
  role: string,
  target: { column: string; id: string },
) {
  const hash = action === "APPROVED" ? `'${HASH}'` : "NULL";
  const comment = action === "CHANGES_REQUESTED" ? "'Kaynak eksik'" : "NULL";
  return `INSERT INTO "EditorialReview"(id, action, "actorId", "actorRole", "contentHash", comment, "${target.column}")
          VALUES (gen_random_uuid(), '${action}', '${actor}', '${role}', ${hash}, ${comment}, '${target.id}');`;
}

/** Full audited path DRAFT -> PUBLISHED for one version. */
function publishFlow(table: string, column: string, versionId: string): string {
  const t = { column, id: versionId };
  return [
    review("SUBMITTED_FOR_REVIEW", EDITOR, "EDITOR", t),
    `UPDATE "${table}" SET status='IN_REVIEW', "submittedAt"=now() WHERE id='${versionId}';`,
    review("APPROVED", REVIEWER, "REVIEWER", t),
    `UPDATE "${table}" SET status='APPROVED', "approvedAt"=now() WHERE id='${versionId}';`,
    review("PUBLISHED", ADMIN, "ADMIN", t),
    `UPDATE "${table}" SET status='PUBLISHED', "publishedAt"=now() WHERE id='${versionId}';`,
  ].join("\n");
}

beforeAll(async () => {
  db = new PGlite();
  const migrations = readdirSync(MIGRATIONS_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  expect(migrations.length).toBeGreaterThanOrEqual(3);
  for (const name of migrations) {
    await db.exec(readFileSync(join(MIGRATIONS_DIR, name, "migration.sql"), "utf8"));
  }

  await run(`
    INSERT INTO "User"(id, email, role, "updatedAt") VALUES
      ('${EDITOR}', 'editor@example.test', 'EDITOR', now()),
      ('${REVIEWER}', 'reviewer@example.test', 'REVIEWER', now()),
      ('${ADMIN}', 'admin@example.test', 'ADMIN', now()),
      ('${LEARNER}', 'learner@example.test', 'STUDENT', now()),
      ('${STUDENT}', 'student@example.test', 'STUDENT', now());
    INSERT INTO "Subject"(id, slug, name, "updatedAt") VALUES ('${SUBJECT}', 'dahiliye', 'Dahiliye', now());
    INSERT INTO "Category"(id, "subjectId", slug, name, "updatedAt") VALUES
      ('${CARDIO}', '${SUBJECT}', 'kardiyoloji', 'Kardiyoloji', now());
    INSERT INTO "Category"(id, "subjectId", "parentId", slug, name, "updatedAt") VALUES
      ('${ARRHYTHMIA}', '${SUBJECT}', '${CARDIO}', 'aritmiler', 'Aritmiler', now());
    INSERT INTO "Topic"(id, slug, name, "updatedAt") VALUES ('${TOPIC}', 'test-konusu', 'Test konusu', now());
    INSERT INTO "TopicCategory"("topicId", "categoryId") VALUES ('${TOPIC}', '${ARRHYTHMIA}');
    INSERT INTO "SourceDocument"(id, kind, title, "publicationYear", url, "updatedAt")
      VALUES ('${SOURCE}', 'OTHER', 'Test kaynağı (yer tutucu)', 2024, 'https://example.test/kaynak', now());
  `);
}, 60_000);

describe("schema basics", () => {
  it("enables row level security on every application table", async () => {
    const withoutRls = await scalar<number>(`
      SELECT count(*)::int AS v FROM pg_class
      WHERE relkind = 'r' AND relnamespace = 'public'::regnamespace AND NOT relrowsecurity`);
    expect(withoutRls).toBe(0);
  });

  it("rejects malformed identity and catalog data", async () => {
    await expectReject(
      `INSERT INTO "User"(id, email, "updatedAt") VALUES (gen_random_uuid(), 'X@Y.test', now())`,
      /User_email_lowercase_chk/,
    );
    await expectReject(
      `INSERT INTO "Subject"(id, slug, name, "updatedAt") VALUES (gen_random_uuid(), 'Kötü Slug', 'x', now())`,
      /Subject_slug_chk/,
    );
    await expectReject(
      `UPDATE "Category" SET "parentId"='${ARRHYTHMIA}' WHERE id='${CARDIO}'`,
      /would create a cycle/,
    );
  });

  it("keeps child categories in their parent's subject", async () => {
    const other = id(2, 2);
    await expectReject(
      `INSERT INTO "Subject"(id, slug, name, "updatedAt") VALUES ('${other}', 'cerrahi', 'Cerrahi', now());
       INSERT INTO "Category"(id, "subjectId", "parentId", slug, name, "updatedAt")
       VALUES (gen_random_uuid(), '${other}', '${CARDIO}', 'x', 'x', now());`,
      /foreign key/,
    );
  });

  it("requires sources to be identifiable", async () => {
    await expectReject(
      `INSERT INTO "SourceDocument"(id, kind, title, "publicationYear", "updatedAt")
       VALUES (gen_random_uuid(), 'TEXTBOOK', 'Kitap', 2020, now())`,
      /SourceDocument_identifiable_chk/,
    );
    await expectReject(
      `UPDATE "SourceDocument" SET "verificationStatus"='VERIFIED' WHERE id='${SOURCE}'`,
      /SourceDocument_verified_chk/,
    );
  });

  it("rejects overlapping or inverted entitlement periods", async () => {
    await expectReject(
      `INSERT INTO "Entitlement"(id, "userId", source, "startsAt", "endsAt", "updatedAt")
       VALUES (gen_random_uuid(), '${LEARNER}', 'MANUAL_GRANT', now(), now() - interval '1 day', now())`,
      /Entitlement_period_chk/,
    );
  });
});

describe("topic versioning and editorial workflow", () => {
  const TV = id(6, 1);
  const SECTION = id(6, 101);
  const target = { column: "topicVersionId", id: TV };

  beforeAll(async () => {
    await run(`
      INSERT INTO "TopicVersion"(id, "topicId", "versionNumber", title, "authorId", "aiAssisted", "updatedAt")
        VALUES ('${TV}', '${TOPIC}', 1, 'Taslak', '${EDITOR}', true, now());
      INSERT INTO "TopicSection"(id, "topicVersionId", kind, heading, body, position, "updatedAt")
        VALUES ('${SECTION}', '${TV}', 'OTHER', 'Başlık', 'Yer tutucu metin', 0, now());
      INSERT INTO "Citation"(id, "sourceDocumentId", "locatorKind", locator, "topicVersionId", "topicSectionId", "updatedAt")
        VALUES (gen_random_uuid(), '${SOURCE}', 'SECTION', 'Bölüm 1', '${TV}', '${SECTION}', now());
    `);
  });

  it("forces new versions to start as DRAFT", async () => {
    await expectReject(
      `INSERT INTO "TopicVersion"(id, "topicId", "versionNumber", status, title, "authorId", "updatedAt")
       VALUES (gen_random_uuid(), '${TOPIC}', 9, 'PUBLISHED', 't', '${EDITOR}', now())`,
      /must start in DRAFT/,
    );
  });

  it("protects version identity and AI-assistance disclosure", async () => {
    await expectReject(
      `UPDATE "TopicVersion" SET "authorId"='${REVIEWER}' WHERE id='${TV}'`,
      /immutable/,
    );
    await expectReject(
      `UPDATE "TopicVersion" SET "aiAssisted"=false WHERE id='${TV}'`,
      /aiAssisted cannot be reset/,
    );
  });

  it("requires an audit record for every forward transition", async () => {
    await expectReject(
      `UPDATE "TopicVersion" SET status='IN_REVIEW', "submittedAt"=now() WHERE id='${TV}'`,
      /without a matching latest EditorialReview/,
    );
    await expectReject(
      `UPDATE "TopicVersion" SET status='APPROVED', "approvedAt"=now() WHERE id='${TV}'`,
      /invalid status transition DRAFT -> APPROVED/,
    );
  });

  it("restricts who may record which editorial action", async () => {
    await expectReject(review("SUBMITTED_FOR_REVIEW", STUDENT, "STUDENT", target), /STUDENT/);
    await expectReject(
      review("SUBMITTED_FOR_REVIEW", EDITOR, "ADMIN", target),
      /must match the actor's current role/,
    );
    // Approvals are only accepted while the version is IN_REVIEW (no pre-approval).
    await expectReject(review("APPROVED", REVIEWER, "REVIEWER", target), /only be recorded while/);
  });

  it("locks content once submitted and rejects stale approvals", async () => {
    await run(`${review("SUBMITTED_FOR_REVIEW", EDITOR, "EDITOR", target)}
      UPDATE "TopicVersion" SET status='IN_REVIEW', "submittedAt"=now() WHERE id='${TV}';`);
    await expectReject(`UPDATE "TopicVersion" SET title='değişti' WHERE id='${TV}'`, /immutable/);
    await expectReject(
      `UPDATE "TopicSection" SET body='x' WHERE id='${SECTION}'`,
      /cannot modify TopicSection/,
    );
    await expectReject(review("APPROVED", EDITOR, "EDITOR", target), /only REVIEWER/);

    // Reviewer approves, but the version is withdrawn and edited before the
    // status change: the earlier approval must not carry over.
    await run(`${review("APPROVED", REVIEWER, "REVIEWER", target)}
      UPDATE "TopicVersion" SET status='DRAFT' WHERE id='${TV}';
      UPDATE "TopicSection" SET body='Düzeltilmiş yer tutucu' WHERE id='${SECTION}';`);
    await expectReject(
      `UPDATE "TopicVersion" SET status='IN_REVIEW', "submittedAt"=now() WHERE id='${TV}'`,
      /found APPROVED/,
    );
    await run(`${review("SUBMITTED_FOR_REVIEW", EDITOR, "EDITOR", target)}
      UPDATE "TopicVersion" SET status='IN_REVIEW', "submittedAt"=now() WHERE id='${TV}';`);
    await expectReject(
      `UPDATE "TopicVersion" SET status='APPROVED', "approvedAt"=now() WHERE id='${TV}'`,
      /found SUBMITTED_FOR_REVIEW/,
    );
  });

  it("publishes only through approval by a reviewer and publication by an admin", async () => {
    await expectReject(review("PUBLISHED", ADMIN, "ADMIN", target), /APPROVED version/);
    await run(`${review("APPROVED", REVIEWER, "REVIEWER", target)}
      UPDATE "TopicVersion" SET status='APPROVED', "approvedAt"=now() WHERE id='${TV}';`);
    await expectReject(
      `UPDATE "Topic" SET "publishedVersionId"='${TV}' WHERE id='${TOPIC}'`,
      /must reference a PUBLISHED version/,
    );
    await expectReject(review("PUBLISHED", EDITOR, "EDITOR", target), /requires an ADMIN/);
    await run(`${review("PUBLISHED", ADMIN, "ADMIN", target)}
      UPDATE "TopicVersion" SET status='PUBLISHED', "publishedAt"=now() WHERE id='${TV}';
      UPDATE "Topic" SET "publishedVersionId"='${TV}' WHERE id='${TOPIC}';`);
    expect(
      await scalar<string>(`SELECT status::text AS v FROM "TopicVersion" WHERE id='${TV}'`),
    ).toBe("PUBLISHED");
  });

  it("keeps published content and its children immutable", async () => {
    await expectReject(`DELETE FROM "TopicVersion" WHERE id='${TV}'`, /cannot be deleted/);
    await expectReject(
      `INSERT INTO "Citation"(id, "sourceDocumentId", "locatorKind", locator, "topicVersionId", "updatedAt")
       VALUES (gen_random_uuid(), '${SOURCE}', 'PAGE', 's. 3', '${TV}', now())`,
      /cannot modify Citation/,
    );
    await run(`UPDATE "TopicVersion" SET "reviewDueAt"=now() + interval '1 year' WHERE id='${TV}'`);
  });

  it("never lets the published pointer dangle", async () => {
    await expectReject(
      `${review("SUPERSEDED", ADMIN, "ADMIN", target)}
       UPDATE "TopicVersion" SET status='SUPERSEDED', "supersededAt"=now() WHERE id='${TV}';`,
      /still the published version/,
    );
    await expectReject(
      `INSERT INTO "Topic"(id, slug, name, "publishedVersionId", "updatedAt")
       VALUES (gen_random_uuid(), 'baska-konu', 'Başka', '${TV}', now())`,
      /foreign key/,
    );
  });

  it("keeps the editorial log append-only", async () => {
    await expectReject(`UPDATE "EditorialReview" SET comment='x'`, /append-only/);
    await expectReject(`DELETE FROM "EditorialReview"`, /append-only/);
  });

  it("cascades deletion of an editable draft to its children", async () => {
    const draft = id(6, 3);
    const section = id(6, 301);
    await run(`
      INSERT INTO "TopicVersion"(id, "topicId", "versionNumber", title, "authorId", "updatedAt")
        VALUES ('${draft}', '${TOPIC}', 3, 'v3', '${EDITOR}', now());
      INSERT INTO "TopicSection"(id, "topicVersionId", kind, heading, body, position, "updatedAt")
        VALUES ('${section}', '${draft}', 'OTHER', 'h', 'b', 0, now());
      INSERT INTO "ClinicalPearl"(id, "topicVersionId", "sectionId", text, position, "updatedAt")
        VALUES (gen_random_uuid(), '${draft}', '${section}', 'p', 0, now());
      DELETE FROM "TopicVersion" WHERE id='${draft}';`);
    expect(
      await scalar<number>(
        `SELECT count(*)::int AS v FROM "TopicSection" WHERE "topicVersionId"='${draft}'`,
      ),
    ).toBe(0);
  });
});

describe("questions and attempts", () => {
  const Q = id(7, 1);
  const QV = id(7, 101);
  const QV2 = id(7, 102);
  const option = (version: number, i: number) => id(7, version * 1000 + i);

  beforeAll(async () => {
    const options = (versionId: string, version: number) =>
      ["A", "B", "C", "D", "E"]
        .map(
          (label, i) =>
            `('${option(version, i)}', '${versionId}', '${label}', 'Seçenek ${label}', ${i}, now())`,
        )
        .join(", ");
    await run(`
      INSERT INTO "Question"(id, "topicId", "updatedAt") VALUES ('${Q}', '${TOPIC}', now());
      INSERT INTO "QuestionVersion"(id, "questionId", "versionNumber", stem, "authorId", "updatedAt") VALUES
        ('${QV}', '${Q}', 1, 'Yer tutucu kök', '${EDITOR}', now()),
        ('${QV2}', '${Q}', 2, 'Yer tutucu kök 2', '${EDITOR}', now());
      INSERT INTO "QuestionOption"(id, "questionVersionId", label, text, position, "updatedAt") VALUES ${options(QV, 1)};
      INSERT INTO "QuestionOption"(id, "questionVersionId", label, text, position, "updatedAt") VALUES ${options(QV2, 2)};
      INSERT INTO "QuestionAnswerKey"("questionVersionId", "correctOptionId", explanation, "updatedAt")
        VALUES ('${QV}', '${option(1, 1)}', 'Yer tutucu açıklama', now());
    `);
  });

  it("allows exactly one answer key whose option belongs to the same version", async () => {
    await expectReject(
      `INSERT INTO "QuestionAnswerKey"("questionVersionId", "correctOptionId", explanation, "updatedAt")
       VALUES ('${QV2}', '${option(1, 0)}', 'x', now())`,
      /foreign key/,
    );
    await expectReject(
      `INSERT INTO "QuestionAnswerKey"("questionVersionId", "correctOptionId", explanation, "updatedAt")
       VALUES ('${QV}', '${option(1, 2)}', 'x', now())`,
      /duplicate key/,
    );
    await expectReject(
      `INSERT INTO "QuestionOption"(id, "questionVersionId", label, text, position, "updatedAt")
       VALUES (gen_random_uuid(), '${QV2}', 'F', 'x', 9, now())`,
      /QuestionOption_label_chk/,
    );
  });

  it("accepts attempts only on published versions", async () => {
    await expectReject(
      `INSERT INTO "QuestionAttempt"(id, "userId", "questionId", "questionVersionId", "selectedOptionId", "isCorrect")
       VALUES (gen_random_uuid(), '${LEARNER}', '${Q}', '${QV}', '${option(1, 1)}', true)`,
      /attempts require a PUBLISHED version/,
    );
    await run(publishFlow("QuestionVersion", "questionVersionId", QV));
    await run(`
      INSERT INTO "QuestionAttempt"(id, "userId", "questionId", "questionVersionId", "selectedOptionId", "isCorrect")
      VALUES (gen_random_uuid(), '${LEARNER}', '${Q}', '${QV}', '${option(1, 1)}', true)`);
  });

  it("rejects a selected option from another question version", async () => {
    await expectReject(
      `INSERT INTO "QuestionAttempt"(id, "userId", "questionId", "questionVersionId", "selectedOptionId", "isCorrect")
       VALUES (gen_random_uuid(), '${LEARNER}', '${Q}', '${QV}', '${option(2, 1)}', false)`,
      /QuestionAttempt_selectedOptionId_questionVersionId_fkey/,
    );
  });

  it("keeps attempts and published answer keys immutable", async () => {
    await expectReject(`UPDATE "QuestionAttempt" SET "isCorrect"=false`, /immutable/);
    await expectReject(
      `UPDATE "QuestionAnswerKey" SET explanation='x' WHERE "questionVersionId"='${QV}'`,
      /cannot modify QuestionAnswerKey/,
    );
  });

  it("allows only one published version per question", async () => {
    await expectReject(
      publishFlow("QuestionVersion", "questionVersionId", QV2),
      /already PUBLISHED/,
    );
  });
});

describe("clinical cases and attempts", () => {
  const C = id(8, 1);
  const CV = id(8, 101);
  const S1 = id(8, 201);
  const S2 = id(8, 202);
  const O1 = id(8, 301);
  const O2 = id(8, 302);
  const ATTEMPT = id(8, 401);
  const STAGE_ATTEMPT = id(8, 501);

  beforeAll(async () => {
    await run(`
      INSERT INTO "ClinicalCase"(id, slug, "topicId", "updatedAt") VALUES ('${C}', 'test-vakasi', '${TOPIC}', now());
      INSERT INTO "CaseVersion"(id, "caseId", "versionNumber", title, presentation, "authorId", "updatedAt")
        VALUES ('${CV}', '${C}', 1, 'Yer tutucu vaka', 'Yer tutucu sunum', '${EDITOR}', now());
      INSERT INTO "CaseStage"(id, "caseVersionId", position, title, narrative, prompt, "updatedAt") VALUES
        ('${S1}', '${CV}', 0, '1', 'n', 'p', now()), ('${S2}', '${CV}', 1, '2', 'n', 'p', now());
      INSERT INTO "CaseDecisionOption"(id, "stageId", "caseVersionId", label, text, position, "updatedAt") VALUES
        ('${O1}', '${S1}', '${CV}', 'A', 'x', 0, now()), ('${O2}', '${S2}', '${CV}', 'A', 'y', 0, now());
      INSERT INTO "CaseDecisionOptionKey"("optionId", "caseVersionId", "isCorrect", feedback, "updatedAt")
        VALUES ('${O1}', '${CV}', true, 'f', now());
      ${publishFlow("CaseVersion", "caseVersionId", CV)}
      INSERT INTO "CaseAttempt"(id, "userId", "caseId", "caseVersionId", "updatedAt")
        VALUES ('${ATTEMPT}', '${LEARNER}', '${C}', '${CV}', now());
      INSERT INTO "CaseStageAttempt"(id, "caseAttemptId", "caseVersionId", "stageId", "isCorrect")
        VALUES ('${STAGE_ATTEMPT}', '${ATTEMPT}', '${CV}', '${S1}', true);
      INSERT INTO "CaseStageSelection"("stageAttemptId", "stageId", "optionId") VALUES ('${STAGE_ATTEMPT}', '${S1}', '${O1}');
    `);
  });

  it("rejects selecting an option from another stage", async () => {
    await expectReject(
      `INSERT INTO "CaseStageSelection"("stageAttemptId", "stageId", "optionId") VALUES ('${STAGE_ATTEMPT}', '${S1}', '${O2}')`,
      /CaseStageSelection_optionId_stageId_fkey/,
    );
  });

  it("allows each stage to be answered once per attempt", async () => {
    await expectReject(
      `INSERT INTO "CaseStageAttempt"(id, "caseAttemptId", "caseVersionId", "stageId", "isCorrect")
       VALUES (gen_random_uuid(), '${ATTEMPT}', '${CV}', '${S1}', false)`,
      /duplicate key/,
    );
  });

  it("keeps completion state consistent and published stages immutable", async () => {
    await expectReject(
      `UPDATE "CaseAttempt" SET status='COMPLETED' WHERE id='${ATTEMPT}'`,
      /CaseAttempt_completed_chk/,
    );
    await expectReject(
      `UPDATE "CaseStage" SET narrative='z' WHERE id='${S1}'`,
      /cannot modify CaseStage/,
    );
  });
});

describe("deletion policies", () => {
  it("blocks deleting users with editorial history", async () => {
    await expectReject(`DELETE FROM "User" WHERE id='${EDITOR}'`, /foreign key/);
  });

  it("cascades learner deletion to attempts and progress", async () => {
    await run(`
      INSERT INTO "UserTopicProgress"("userId", "topicId", "questionsAnswered", "questionsCorrect", "updatedAt")
        VALUES ('${LEARNER}', '${TOPIC}', 1, 1, now());
      DELETE FROM "User" WHERE id='${LEARNER}';`);
    const remaining = await scalar<number>(`
      SELECT ((SELECT count(*) FROM "QuestionAttempt" WHERE "userId"='${LEARNER}')
            + (SELECT count(*) FROM "CaseAttempt" WHERE "userId"='${LEARNER}')
            + (SELECT count(*) FROM "UserTopicProgress" WHERE "userId"='${LEARNER}'))::int AS v`);
    expect(remaining).toBe(0);
  });
});
