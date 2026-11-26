-- Sprint 0 audit hardening (see docs/SPRINT_0_REPORT.md, findings DB-1..DB-5).
-- Additive only: one new column, new CHECK constraints, and replacements of
-- two trigger functions. No data is dropped or rewritten.

-- ===========================================================================
-- 1. Strict ordering of editorial records (Prisma-generated part)
-- ===========================================================================

-- AlterTable
ALTER TABLE "EditorialReview" ADD COLUMN     "seq" BIGSERIAL NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "EditorialReview_seq_key" ON "EditorialReview"("seq");

-- ===========================================================================
-- 2. Submitted versions must carry submittedAt
-- ===========================================================================

ALTER TABLE "TopicVersion"
  ADD CONSTRAINT "TopicVersion_submitted_chk" CHECK ("status" NOT IN ('IN_REVIEW', 'APPROVED', 'PUBLISHED', 'SUPERSEDED') OR "submittedAt" IS NOT NULL);
ALTER TABLE "QuestionVersion"
  ADD CONSTRAINT "QuestionVersion_submitted_chk" CHECK ("status" NOT IN ('IN_REVIEW', 'APPROVED', 'PUBLISHED', 'SUPERSEDED') OR "submittedAt" IS NOT NULL);
ALTER TABLE "CaseVersion"
  ADD CONSTRAINT "CaseVersion_submitted_chk" CHECK ("status" NOT IN ('IN_REVIEW', 'APPROVED', 'PUBLISHED', 'SUPERSEDED') OR "submittedAt" IS NOT NULL);

-- ===========================================================================
-- 3. Version guard: identity immutability + every transition is audited
-- ===========================================================================

-- Status reached by an editorial action (NULL for COMMENTED).
CREATE FUNCTION medlogic_status_for_action(a "EditorialAction") RETURNS "ContentStatus"
LANGUAGE sql IMMUTABLE AS $$
  SELECT CASE a
    WHEN 'SUBMITTED_FOR_REVIEW' THEN 'IN_REVIEW'::"ContentStatus"
    WHEN 'CHANGES_REQUESTED' THEN 'CHANGES_REQUESTED'::"ContentStatus"
    WHEN 'APPROVED' THEN 'APPROVED'::"ContentStatus"
    WHEN 'PUBLISHED' THEN 'PUBLISHED'::"ContentStatus"
    WHEN 'SUPERSEDED' THEN 'SUPERSEDED'::"ContentStatus"
    WHEN 'ARCHIVED' THEN 'ARCHIVED'::"ContentStatus"
    ELSE NULL
  END;
$$;

CREATE OR REPLACE FUNCTION medlogic_guard_version() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
  parent_table  text := TG_ARGV[0];
  parent_column text := TG_ARGV[1];
  review_column text := TG_ARGV[2];
  lifecycle_keys text[] := ARRAY['status', 'updatedAt', 'submittedAt', 'approvedAt',
                                 'publishedAt', 'supersededAt', 'archivedAt', 'reviewDueAt'];
  parent_id uuid;
  found boolean;
  latest_action "EditorialAction";
  latest_actor uuid;
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW."status" <> 'DRAFT' THEN
      RAISE EXCEPTION 'medlogic: new % rows must start in DRAFT', TG_TABLE_NAME
        USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
  END IF;

  IF TG_OP = 'DELETE' THEN
    IF NOT medlogic_is_editable_status(OLD."status") THEN
      RAISE EXCEPTION 'medlogic: % % is % and cannot be deleted (archive it instead)',
        TG_TABLE_NAME, OLD."id", OLD."status" USING ERRCODE = 'restrict_violation';
    END IF;
    RETURN OLD;
  END IF;

  -- Identity of a version never changes, in any status (DB-2).
  IF NEW."authorId" IS DISTINCT FROM OLD."authorId"
     OR NEW."versionNumber" IS DISTINCT FROM OLD."versionNumber"
     OR (to_jsonb(NEW) ->> parent_column) IS DISTINCT FROM (to_jsonb(OLD) ->> parent_column) THEN
    RAISE EXCEPTION 'medlogic: authorId, versionNumber and % of % % are immutable',
      parent_column, TG_TABLE_NAME, OLD."id" USING ERRCODE = 'restrict_violation';
  END IF;

  -- AI assistance cannot be un-declared (DB-3).
  IF OLD."aiAssisted" AND NOT NEW."aiAssisted" THEN
    RAISE EXCEPTION 'medlogic: aiAssisted cannot be reset to false on % %', TG_TABLE_NAME, OLD."id"
      USING ERRCODE = 'restrict_violation';
  END IF;

  IF NOT medlogic_is_editable_status(OLD."status")
     AND (to_jsonb(NEW) - lifecycle_keys) IS DISTINCT FROM (to_jsonb(OLD) - lifecycle_keys) THEN
    RAISE EXCEPTION 'medlogic: % % is % and its content is immutable; create a new version',
      TG_TABLE_NAME, OLD."id", OLD."status" USING ERRCODE = 'restrict_violation';
  END IF;

  IF NOT medlogic_is_allowed_transition(OLD."status", NEW."status") THEN
    RAISE EXCEPTION 'medlogic: invalid status transition % -> % on % %',
      OLD."status", NEW."status", TG_TABLE_NAME, OLD."id" USING ERRCODE = 'check_violation';
  END IF;

  parent_id := (to_jsonb(NEW) ->> parent_column)::uuid;

  -- Every forward transition must be backed by the most recent editorial
  -- record for this version (COMMENTED excluded). Combined with the insert
  -- guard below, an APPROVED record can only exist for content that has been
  -- locked IN_REVIEW since its latest submission (DB-1).
  IF NEW."status" <> OLD."status" AND NEW."status" <> 'DRAFT' THEN
    EXECUTE format(
      'SELECT "action", "actorId" FROM "EditorialReview"
         WHERE %I = $1 AND "action" <> ''COMMENTED''
         ORDER BY "seq" DESC LIMIT 1',
      review_column)
    INTO latest_action, latest_actor USING NEW."id";
    IF latest_action IS NULL OR medlogic_status_for_action(latest_action) <> NEW."status" THEN
      RAISE EXCEPTION 'medlogic: % % cannot move to % without a matching latest EditorialReview (found %)',
        TG_TABLE_NAME, NEW."id", NEW."status", coalesce(latest_action::text, 'none')
        USING ERRCODE = 'check_violation';
    END IF;
    IF NEW."status" = 'APPROVED' AND latest_actor = NEW."authorId" THEN
      RAISE EXCEPTION 'medlogic: % % cannot be approved by its author', TG_TABLE_NAME, NEW."id"
        USING ERRCODE = 'check_violation';
    END IF;
  END IF;

  -- At most one PUBLISHED version per parent. Callers must lock the parent
  -- row (SELECT ... FOR UPDATE) when publishing to avoid concurrent races.
  IF NEW."status" = 'PUBLISHED' AND OLD."status" <> 'PUBLISHED' THEN
    EXECUTE format(
      'SELECT EXISTS (SELECT 1 FROM %I WHERE %I = $1 AND "status" = ''PUBLISHED'' AND "id" <> $2)',
      TG_TABLE_NAME, parent_column)
    INTO found USING parent_id, NEW."id";
    IF found THEN
      RAISE EXCEPTION 'medlogic: another % for % % is already PUBLISHED; supersede it first',
        TG_TABLE_NAME, parent_table, parent_id USING ERRCODE = 'unique_violation';
    END IF;
  END IF;

  -- A version still referenced as the published pointer cannot leave PUBLISHED.
  IF OLD."status" = 'PUBLISHED' AND NEW."status" <> 'PUBLISHED' THEN
    EXECUTE format('SELECT EXISTS (SELECT 1 FROM %I WHERE "publishedVersionId" = $1)', parent_table)
    INTO found USING OLD."id";
    IF found THEN
      RAISE EXCEPTION 'medlogic: % % is still the published version of its %; repoint or clear publishedVersionId first',
        TG_TABLE_NAME, OLD."id", parent_table USING ERRCODE = 'restrict_violation';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

-- ===========================================================================
-- 4. Editorial record guard: who may record what, and when (DB-1, DB-4, DB-5)
-- ===========================================================================

CREATE OR REPLACE FUNCTION medlogic_guard_editorial_review() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
  actor_role "UserRole";
  actor_deactivated timestamp(3);
  target_status "ContentStatus";
  author_id uuid;
BEGIN
  IF TG_OP <> 'INSERT' THEN
    RAISE EXCEPTION 'medlogic: EditorialReview is append-only' USING ERRCODE = 'restrict_violation';
  END IF;

  SELECT "role", "deactivatedAt" INTO actor_role, actor_deactivated
    FROM "User" WHERE "id" = NEW."actorId";
  IF actor_role IS DISTINCT FROM NEW."actorRole" THEN
    RAISE EXCEPTION 'medlogic: EditorialReview.actorRole must match the actor''s current role'
      USING ERRCODE = 'check_violation';
  END IF;
  IF actor_deactivated IS NOT NULL THEN
    RAISE EXCEPTION 'medlogic: deactivated users cannot record editorial actions'
      USING ERRCODE = 'insufficient_privilege';
  END IF;
  IF actor_role = 'STUDENT' THEN
    RAISE EXCEPTION 'medlogic: STUDENT users cannot record editorial actions'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  SELECT v."status", v."authorId" INTO target_status, author_id FROM (
    SELECT "status", "authorId" FROM "TopicVersion" WHERE "id" = NEW."topicVersionId"
    UNION ALL
    SELECT "status", "authorId" FROM "QuestionVersion" WHERE "id" = NEW."questionVersionId"
    UNION ALL
    SELECT "status", "authorId" FROM "CaseVersion" WHERE "id" = NEW."caseVersionId"
  ) v;

  IF NEW."fromStatus" IS NOT NULL AND NEW."fromStatus" IS DISTINCT FROM target_status THEN
    RAISE EXCEPTION 'medlogic: EditorialReview.fromStatus % does not match the version status %',
      NEW."fromStatus", target_status USING ERRCODE = 'check_violation';
  END IF;
  IF NEW."toStatus" IS NOT NULL
     AND NEW."toStatus" IS DISTINCT FROM medlogic_status_for_action(NEW."action") THEN
    RAISE EXCEPTION 'medlogic: EditorialReview.toStatus % does not match action %',
      NEW."toStatus", NEW."action" USING ERRCODE = 'check_violation';
  END IF;

  CASE NEW."action"
    WHEN 'SUBMITTED_FOR_REVIEW' THEN
      IF actor_role NOT IN ('EDITOR', 'ADMIN') OR target_status NOT IN ('DRAFT', 'CHANGES_REQUESTED') THEN
        RAISE EXCEPTION 'medlogic: SUBMITTED_FOR_REVIEW requires an EDITOR/ADMIN and a DRAFT or CHANGES_REQUESTED version'
          USING ERRCODE = 'check_violation';
      END IF;
    WHEN 'APPROVED', 'CHANGES_REQUESTED' THEN
      IF actor_role <> 'REVIEWER' THEN
        RAISE EXCEPTION 'medlogic: only REVIEWER users may record % actions', NEW."action"
          USING ERRCODE = 'insufficient_privilege';
      END IF;
      IF target_status <> 'IN_REVIEW' THEN
        RAISE EXCEPTION 'medlogic: % can only be recorded while the version is IN_REVIEW (is %)',
          NEW."action", target_status USING ERRCODE = 'check_violation';
      END IF;
      IF author_id = NEW."actorId" THEN
        RAISE EXCEPTION 'medlogic: authors cannot review their own content'
          USING ERRCODE = 'check_violation';
      END IF;
    WHEN 'PUBLISHED' THEN
      IF actor_role <> 'ADMIN' OR target_status <> 'APPROVED' THEN
        RAISE EXCEPTION 'medlogic: PUBLISHED requires an ADMIN and an APPROVED version'
          USING ERRCODE = 'check_violation';
      END IF;
    WHEN 'SUPERSEDED' THEN
      IF actor_role <> 'ADMIN' OR target_status <> 'PUBLISHED' THEN
        RAISE EXCEPTION 'medlogic: SUPERSEDED requires an ADMIN and a PUBLISHED version'
          USING ERRCODE = 'check_violation';
      END IF;
    WHEN 'ARCHIVED' THEN
      IF actor_role <> 'ADMIN' OR target_status = 'ARCHIVED' THEN
        RAISE EXCEPTION 'medlogic: ARCHIVED requires an ADMIN and a non-archived version'
          USING ERRCODE = 'check_violation';
      END IF;
    ELSE
      NULL; -- COMMENTED: any non-student, active user
  END CASE;

  RETURN NEW;
END;
$$;

DO $$
DECLARE
  api_role text;
BEGIN
  REVOKE EXECUTE ON FUNCTION medlogic_status_for_action("EditorialAction") FROM PUBLIC;
  FOREACH api_role IN ARRAY ARRAY['anon', 'authenticated'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = api_role) THEN
      EXECUTE format('REVOKE EXECUTE ON FUNCTION medlogic_status_for_action("EditorialAction") FROM %I', api_role);
    END IF;
  END LOOP;
END;
$$;
