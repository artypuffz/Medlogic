-- MedLogic integrity constraints that Prisma's schema language cannot express.
-- Hand-written. See docs/DATABASE.md §6–7. Prisma Migrate does not introspect
-- CHECK constraints, functions or triggers, so these do not cause drift.
--
-- Contents:
--   1. CHECK constraints
--   2. Versioned content lifecycle guards (immutability + status transitions)
--   3. Version child-row guards (sections, options, keys, stages, citations)
--   4. Published-pointer guards
--   5. Category cycle prevention
--   6. Attempt guards
--   7. Append-only editorial audit log
--   8. Row Level Security (deny-by-default for Supabase API roles)

-- ===========================================================================
-- 1. CHECK constraints
-- ===========================================================================

ALTER TABLE "User"
  ADD CONSTRAINT "User_email_lowercase_chk" CHECK ("email" = lower("email")),
  ADD CONSTRAINT "User_targetExamYear_chk" CHECK ("targetExamYear" IS NULL OR "targetExamYear" BETWEEN 2000 AND 2100);

ALTER TABLE "Entitlement"
  ADD CONSTRAINT "Entitlement_period_chk" CHECK ("endsAt" IS NULL OR "endsAt" > "startsAt");

ALTER TABLE "Subject"
  ADD CONSTRAINT "Subject_slug_chk" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  ADD CONSTRAINT "Subject_position_chk" CHECK ("position" >= 0);

ALTER TABLE "Category"
  ADD CONSTRAINT "Category_slug_chk" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  ADD CONSTRAINT "Category_position_chk" CHECK ("position" >= 0),
  ADD CONSTRAINT "Category_not_own_parent_chk" CHECK ("parentId" IS NULL OR "parentId" <> "id");

ALTER TABLE "Topic"
  ADD CONSTRAINT "Topic_slug_chk" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$');

ALTER TABLE "TopicCategory"
  ADD CONSTRAINT "TopicCategory_position_chk" CHECK ("position" >= 0);

ALTER TABLE "ClinicalCase"
  ADD CONSTRAINT "ClinicalCase_slug_chk" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$');

-- Version rows: positive version numbers and consistent lifecycle timestamps.
ALTER TABLE "TopicVersion"
  ADD CONSTRAINT "TopicVersion_versionNumber_chk" CHECK ("versionNumber" >= 1),
  ADD CONSTRAINT "TopicVersion_approved_chk" CHECK ("status" NOT IN ('APPROVED', 'PUBLISHED', 'SUPERSEDED') OR "approvedAt" IS NOT NULL),
  ADD CONSTRAINT "TopicVersion_published_chk" CHECK ("status" NOT IN ('PUBLISHED', 'SUPERSEDED') OR "publishedAt" IS NOT NULL);

ALTER TABLE "QuestionVersion"
  ADD CONSTRAINT "QuestionVersion_versionNumber_chk" CHECK ("versionNumber" >= 1),
  ADD CONSTRAINT "QuestionVersion_approved_chk" CHECK ("status" NOT IN ('APPROVED', 'PUBLISHED', 'SUPERSEDED') OR "approvedAt" IS NOT NULL),
  ADD CONSTRAINT "QuestionVersion_published_chk" CHECK ("status" NOT IN ('PUBLISHED', 'SUPERSEDED') OR "publishedAt" IS NOT NULL);

ALTER TABLE "CaseVersion"
  ADD CONSTRAINT "CaseVersion_versionNumber_chk" CHECK ("versionNumber" >= 1),
  ADD CONSTRAINT "CaseVersion_approved_chk" CHECK ("status" NOT IN ('APPROVED', 'PUBLISHED', 'SUPERSEDED') OR "approvedAt" IS NOT NULL),
  ADD CONSTRAINT "CaseVersion_published_chk" CHECK ("status" NOT IN ('PUBLISHED', 'SUPERSEDED') OR "publishedAt" IS NOT NULL);

ALTER TABLE "TopicSection"
  ADD CONSTRAINT "TopicSection_position_chk" CHECK ("position" >= 0);

ALTER TABLE "ClinicalPearl"
  ADD CONSTRAINT "ClinicalPearl_position_chk" CHECK ("position" >= 0);

ALTER TABLE "SourceDocument"
  -- A source must be identifiable by at least one persistent identifier.
  ADD CONSTRAINT "SourceDocument_identifiable_chk" CHECK (num_nonnulls("doi", "pmid", "isbn", "url") >= 1),
  ADD CONSTRAINT "SourceDocument_title_chk" CHECK (length(btrim("title")) > 0),
  ADD CONSTRAINT "SourceDocument_year_chk" CHECK ("publicationYear" BETWEEN 1800 AND 2100),
  ADD CONSTRAINT "SourceDocument_doi_chk" CHECK ("doi" IS NULL OR ("doi" = lower("doi") AND "doi" ~ '^10\.[0-9]{4,9}/\S+$')),
  ADD CONSTRAINT "SourceDocument_pmid_chk" CHECK ("pmid" IS NULL OR "pmid" ~ '^[0-9]{1,9}$'),
  ADD CONSTRAINT "SourceDocument_url_chk" CHECK ("url" IS NULL OR "url" ~ '^https?://'),
  ADD CONSTRAINT "SourceDocument_verified_chk" CHECK ("verificationStatus" <> 'VERIFIED' OR ("verifiedById" IS NOT NULL AND "verifiedAt" IS NOT NULL));

ALTER TABLE "Citation"
  -- Exactly one owning content version.
  ADD CONSTRAINT "Citation_single_owner_chk" CHECK (num_nonnulls("topicVersionId", "questionVersionId", "caseVersionId") = 1),
  -- Anchors require their owner so the composite FKs are actually enforced
  -- (PostgreSQL skips a composite FK when any of its columns is NULL).
  ADD CONSTRAINT "Citation_topic_anchor_chk" CHECK (("topicSectionId" IS NULL AND "clinicalPearlId" IS NULL) OR "topicVersionId" IS NOT NULL),
  ADD CONSTRAINT "Citation_single_topic_anchor_chk" CHECK (num_nonnulls("topicSectionId", "clinicalPearlId") <= 1),
  ADD CONSTRAINT "Citation_question_anchor_chk" CHECK ("questionOptionId" IS NULL OR "questionVersionId" IS NOT NULL),
  ADD CONSTRAINT "Citation_case_anchor_chk" CHECK ("caseStageId" IS NULL OR "caseVersionId" IS NOT NULL),
  ADD CONSTRAINT "Citation_locator_chk" CHECK (length(btrim("locator")) > 0),
  ADD CONSTRAINT "Citation_pages_chk" CHECK (("pageStart" IS NULL OR "pageStart" >= 1) AND ("pageEnd" IS NULL OR ("pageStart" IS NOT NULL AND "pageEnd" >= "pageStart"))),
  ADD CONSTRAINT "Citation_position_chk" CHECK ("position" >= 0);

ALTER TABLE "QuestionOption"
  ADD CONSTRAINT "QuestionOption_label_chk" CHECK ("label" IN ('A', 'B', 'C', 'D', 'E')),
  ADD CONSTRAINT "QuestionOption_position_chk" CHECK ("position" >= 0);

ALTER TABLE "QuestionAttempt"
  ADD CONSTRAINT "QuestionAttempt_timeSpent_chk" CHECK ("timeSpentMs" IS NULL OR "timeSpentMs" >= 0);

ALTER TABLE "CaseStage"
  ADD CONSTRAINT "CaseStage_position_chk" CHECK ("position" >= 0);

ALTER TABLE "CaseDecisionOption"
  ADD CONSTRAINT "CaseDecisionOption_position_chk" CHECK ("position" >= 0);

ALTER TABLE "CaseAttempt"
  ADD CONSTRAINT "CaseAttempt_counters_chk" CHECK ("currentStagePosition" >= 0 AND "correctStageCount" >= 0),
  ADD CONSTRAINT "CaseAttempt_completed_chk" CHECK (("status" = 'COMPLETED') = ("completedAt" IS NOT NULL));

ALTER TABLE "UserTopicProgress"
  ADD CONSTRAINT "UserTopicProgress_counters_chk" CHECK ("questionsAnswered" >= 0 AND "questionsCorrect" BETWEEN 0 AND "questionsAnswered" AND "casesCompleted" >= 0);

ALTER TABLE "EditorialReview"
  ADD CONSTRAINT "EditorialReview_single_target_chk" CHECK (num_nonnulls("topicVersionId", "questionVersionId", "caseVersionId") = 1),
  ADD CONSTRAINT "EditorialReview_contentHash_chk" CHECK ("contentHash" IS NULL OR "contentHash" ~ '^[0-9a-f]{64}$'),
  ADD CONSTRAINT "EditorialReview_approval_hash_chk" CHECK ("action" <> 'APPROVED' OR "contentHash" IS NOT NULL),
  ADD CONSTRAINT "EditorialReview_decision_comment_chk" CHECK ("action" <> 'CHANGES_REQUESTED' OR length(btrim(coalesce("comment", ''))) > 0);

-- ===========================================================================
-- 2. Versioned content lifecycle guards
-- ===========================================================================

-- Content of a version is editable only while DRAFT or CHANGES_REQUESTED.
CREATE FUNCTION medlogic_is_editable_status(s "ContentStatus") RETURNS boolean
LANGUAGE sql IMMUTABLE AS $$
  SELECT s IN ('DRAFT', 'CHANGES_REQUESTED');
$$;

CREATE FUNCTION medlogic_is_allowed_transition(from_s "ContentStatus", to_s "ContentStatus") RETURNS boolean
LANGUAGE sql IMMUTABLE AS $$
  SELECT from_s = to_s OR (from_s, to_s) IN (
    ('DRAFT', 'IN_REVIEW'),
    ('DRAFT', 'ARCHIVED'),
    ('IN_REVIEW', 'DRAFT'),
    ('IN_REVIEW', 'CHANGES_REQUESTED'),
    ('IN_REVIEW', 'APPROVED'),
    ('CHANGES_REQUESTED', 'DRAFT'),
    ('CHANGES_REQUESTED', 'IN_REVIEW'),
    ('CHANGES_REQUESTED', 'ARCHIVED'),
    ('APPROVED', 'PUBLISHED'),
    ('APPROVED', 'ARCHIVED'),
    ('PUBLISHED', 'SUPERSEDED'),
    ('PUBLISHED', 'ARCHIVED'),
    ('SUPERSEDED', 'ARCHIVED')
  );
$$;

-- TG_ARGV[0] = parent table ("Topic" | "Question" | "ClinicalCase")
-- TG_ARGV[1] = parent FK column on the version table ("topicId" | ...)
-- TG_ARGV[2] = EditorialReview target column ("topicVersionId" | ...)
CREATE FUNCTION medlogic_guard_version() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
  parent_table  text := TG_ARGV[0];
  parent_column text := TG_ARGV[1];
  review_column text := TG_ARGV[2];
  lifecycle_keys text[] := ARRAY['status', 'updatedAt', 'submittedAt', 'approvedAt',
                                 'publishedAt', 'supersededAt', 'archivedAt', 'reviewDueAt'];
  parent_id uuid;
  found boolean;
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

  -- UPDATE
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

  -- Approval must be backed by an audit record from someone other than the author.
  IF NEW."status" = 'APPROVED' AND OLD."status" <> 'APPROVED' THEN
    EXECUTE format(
      'SELECT EXISTS (SELECT 1 FROM "EditorialReview" WHERE %I = $1 AND "action" = ''APPROVED'' AND "actorId" <> $2)',
      review_column)
    INTO found USING NEW."id", NEW."authorId";
    IF NOT found THEN
      RAISE EXCEPTION 'medlogic: % % cannot be APPROVED without an APPROVED EditorialReview by a non-author',
        TG_TABLE_NAME, NEW."id" USING ERRCODE = 'check_violation';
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

CREATE TRIGGER "TopicVersion_guard"
  BEFORE INSERT OR UPDATE OR DELETE ON "TopicVersion"
  FOR EACH ROW EXECUTE FUNCTION medlogic_guard_version('Topic', 'topicId', 'topicVersionId');

CREATE TRIGGER "QuestionVersion_guard"
  BEFORE INSERT OR UPDATE OR DELETE ON "QuestionVersion"
  FOR EACH ROW EXECUTE FUNCTION medlogic_guard_version('Question', 'questionId', 'questionVersionId');

CREATE TRIGGER "CaseVersion_guard"
  BEFORE INSERT OR UPDATE OR DELETE ON "CaseVersion"
  FOR EACH ROW EXECUTE FUNCTION medlogic_guard_version('ClinicalCase', 'caseId', 'caseVersionId');

-- ===========================================================================
-- 3. Version child-row guards
-- ===========================================================================

-- Raises unless the referenced version is editable. A missing version is
-- allowed: that only happens while the version itself is being deleted
-- (cascade), which section 2 already restricts to editable versions.
CREATE FUNCTION medlogic_assert_version_editable(version_table text, version_id uuid, child_table text)
RETURNS void LANGUAGE plpgsql AS $$
DECLARE
  current_status "ContentStatus";
BEGIN
  IF version_id IS NULL THEN
    RETURN;
  END IF;
  EXECUTE format('SELECT "status" FROM %I WHERE "id" = $1', version_table)
    INTO current_status USING version_id;
  IF current_status IS NOT NULL AND NOT medlogic_is_editable_status(current_status) THEN
    RAISE EXCEPTION 'medlogic: cannot modify % of % % in status %',
      child_table, version_table, version_id, current_status USING ERRCODE = 'restrict_violation';
  END IF;
END;
$$;

-- TG_ARGV[0] = version table, TG_ARGV[1] = version id column on the child.
CREATE FUNCTION medlogic_guard_version_child() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP IN ('UPDATE', 'DELETE') THEN
    PERFORM medlogic_assert_version_editable(TG_ARGV[0], (to_jsonb(OLD) ->> TG_ARGV[1])::uuid, TG_TABLE_NAME);
  END IF;
  IF TG_OP IN ('INSERT', 'UPDATE') THEN
    PERFORM medlogic_assert_version_editable(TG_ARGV[0], (to_jsonb(NEW) ->> TG_ARGV[1])::uuid, TG_TABLE_NAME);
    RETURN NEW;
  END IF;
  RETURN OLD;
END;
$$;

CREATE TRIGGER "TopicSection_guard" BEFORE INSERT OR UPDATE OR DELETE ON "TopicSection"
  FOR EACH ROW EXECUTE FUNCTION medlogic_guard_version_child('TopicVersion', 'topicVersionId');
CREATE TRIGGER "ClinicalPearl_guard" BEFORE INSERT OR UPDATE OR DELETE ON "ClinicalPearl"
  FOR EACH ROW EXECUTE FUNCTION medlogic_guard_version_child('TopicVersion', 'topicVersionId');
CREATE TRIGGER "QuestionOption_guard" BEFORE INSERT OR UPDATE OR DELETE ON "QuestionOption"
  FOR EACH ROW EXECUTE FUNCTION medlogic_guard_version_child('QuestionVersion', 'questionVersionId');
CREATE TRIGGER "QuestionAnswerKey_guard" BEFORE INSERT OR UPDATE OR DELETE ON "QuestionAnswerKey"
  FOR EACH ROW EXECUTE FUNCTION medlogic_guard_version_child('QuestionVersion', 'questionVersionId');
CREATE TRIGGER "QuestionOptionRationale_guard" BEFORE INSERT OR UPDATE OR DELETE ON "QuestionOptionRationale"
  FOR EACH ROW EXECUTE FUNCTION medlogic_guard_version_child('QuestionVersion', 'questionVersionId');
CREATE TRIGGER "CaseStage_guard" BEFORE INSERT OR UPDATE OR DELETE ON "CaseStage"
  FOR EACH ROW EXECUTE FUNCTION medlogic_guard_version_child('CaseVersion', 'caseVersionId');
CREATE TRIGGER "CaseDecisionOption_guard" BEFORE INSERT OR UPDATE OR DELETE ON "CaseDecisionOption"
  FOR EACH ROW EXECUTE FUNCTION medlogic_guard_version_child('CaseVersion', 'caseVersionId');
CREATE TRIGGER "CaseDecisionOptionKey_guard" BEFORE INSERT OR UPDATE OR DELETE ON "CaseDecisionOptionKey"
  FOR EACH ROW EXECUTE FUNCTION medlogic_guard_version_child('CaseVersion', 'caseVersionId');
CREATE TRIGGER "CaseStageDebrief_guard" BEFORE INSERT OR UPDATE OR DELETE ON "CaseStageDebrief"
  FOR EACH ROW EXECUTE FUNCTION medlogic_guard_version_child('CaseVersion', 'caseVersionId');

-- Citations have one of three possible owners.
CREATE FUNCTION medlogic_guard_citation() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
  rec "Citation";
BEGIN
  FOREACH rec IN ARRAY (
    CASE TG_OP
      WHEN 'INSERT' THEN ARRAY[NEW]
      WHEN 'DELETE' THEN ARRAY[OLD]
      ELSE ARRAY[OLD, NEW]
    END
  ) LOOP
    PERFORM medlogic_assert_version_editable('TopicVersion', rec."topicVersionId", 'Citation');
    PERFORM medlogic_assert_version_editable('QuestionVersion', rec."questionVersionId", 'Citation');
    PERFORM medlogic_assert_version_editable('CaseVersion', rec."caseVersionId", 'Citation');
  END LOOP;
  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER "Citation_guard" BEFORE INSERT OR UPDATE OR DELETE ON "Citation"
  FOR EACH ROW EXECUTE FUNCTION medlogic_guard_citation();

-- ===========================================================================
-- 4. Published-pointer guards
-- ===========================================================================

-- TG_ARGV[0] = version table. The composite FK already guarantees the
-- version belongs to this parent; this checks that it is PUBLISHED.
CREATE FUNCTION medlogic_guard_published_pointer() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
  current_status "ContentStatus";
BEGIN
  IF NEW."publishedVersionId" IS NOT NULL THEN
    EXECUTE format('SELECT "status" FROM %I WHERE "id" = $1', TG_ARGV[0])
      INTO current_status USING NEW."publishedVersionId";
    IF current_status IS DISTINCT FROM 'PUBLISHED' THEN
      RAISE EXCEPTION 'medlogic: %.publishedVersionId must reference a PUBLISHED version (got %)',
        TG_TABLE_NAME, current_status USING ERRCODE = 'check_violation';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER "Topic_published_pointer" BEFORE INSERT OR UPDATE OF "publishedVersionId" ON "Topic"
  FOR EACH ROW EXECUTE FUNCTION medlogic_guard_published_pointer('TopicVersion');
CREATE TRIGGER "Question_published_pointer" BEFORE INSERT OR UPDATE OF "publishedVersionId" ON "Question"
  FOR EACH ROW EXECUTE FUNCTION medlogic_guard_published_pointer('QuestionVersion');
CREATE TRIGGER "ClinicalCase_published_pointer" BEFORE INSERT OR UPDATE OF "publishedVersionId" ON "ClinicalCase"
  FOR EACH ROW EXECUTE FUNCTION medlogic_guard_published_pointer('CaseVersion');

-- ===========================================================================
-- 5. Category cycle prevention
-- ===========================================================================

CREATE FUNCTION medlogic_guard_category_cycle() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
  has_cycle boolean;
BEGIN
  IF NEW."parentId" IS NULL THEN
    RETURN NEW;
  END IF;
  WITH RECURSIVE ancestors(id) AS (
    SELECT NEW."parentId"
    UNION
    SELECT c."parentId" FROM "Category" c JOIN ancestors a ON c."id" = a.id
    WHERE c."parentId" IS NOT NULL
  )
  SELECT EXISTS (SELECT 1 FROM ancestors WHERE id = NEW."id") INTO has_cycle;
  IF has_cycle THEN
    RAISE EXCEPTION 'medlogic: category % would create a cycle', NEW."id"
      USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER "Category_no_cycle" BEFORE INSERT OR UPDATE OF "parentId" ON "Category"
  FOR EACH ROW EXECUTE FUNCTION medlogic_guard_category_cycle();

-- ===========================================================================
-- 6. Attempt guards
-- ===========================================================================

-- New attempts only against live content. SUPERSEDED is accepted so that a
-- learner who loaded a version just before it was replaced can still submit.
-- TG_ARGV[0] = version table, TG_ARGV[1] = version id column.
CREATE FUNCTION medlogic_guard_attempt_version() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
  current_status "ContentStatus";
BEGIN
  EXECUTE format('SELECT "status" FROM %I WHERE "id" = $1', TG_ARGV[0])
    INTO current_status USING (to_jsonb(NEW) ->> TG_ARGV[1])::uuid;
  IF current_status IS NULL OR current_status NOT IN ('PUBLISHED', 'SUPERSEDED') THEN
    RAISE EXCEPTION 'medlogic: attempts require a PUBLISHED version (got %)', current_status
      USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER "QuestionAttempt_version" BEFORE INSERT ON "QuestionAttempt"
  FOR EACH ROW EXECUTE FUNCTION medlogic_guard_attempt_version('QuestionVersion', 'questionVersionId');
CREATE TRIGGER "CaseAttempt_version" BEFORE INSERT ON "CaseAttempt"
  FOR EACH ROW EXECUTE FUNCTION medlogic_guard_attempt_version('CaseVersion', 'caseVersionId');

-- Submitted answers are historical facts: no updates. Deletion is allowed
-- only through user deletion (cascade) for data-protection requests.
CREATE FUNCTION medlogic_forbid_update() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'medlogic: % rows are immutable', TG_TABLE_NAME USING ERRCODE = 'restrict_violation';
END;
$$;

CREATE TRIGGER "QuestionAttempt_immutable" BEFORE UPDATE ON "QuestionAttempt"
  FOR EACH ROW EXECUTE FUNCTION medlogic_forbid_update();
CREATE TRIGGER "CaseStageAttempt_immutable" BEFORE UPDATE ON "CaseStageAttempt"
  FOR EACH ROW EXECUTE FUNCTION medlogic_forbid_update();
CREATE TRIGGER "CaseStageSelection_immutable" BEFORE UPDATE ON "CaseStageSelection"
  FOR EACH ROW EXECUTE FUNCTION medlogic_forbid_update();

-- ===========================================================================
-- 7. Append-only editorial audit log
-- ===========================================================================

CREATE FUNCTION medlogic_guard_editorial_review() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
  current_role_value "UserRole";
  author_id uuid;
BEGIN
  IF TG_OP <> 'INSERT' THEN
    RAISE EXCEPTION 'medlogic: EditorialReview is append-only' USING ERRCODE = 'restrict_violation';
  END IF;

  SELECT "role" INTO current_role_value FROM "User" WHERE "id" = NEW."actorId";
  IF current_role_value IS DISTINCT FROM NEW."actorRole" THEN
    RAISE EXCEPTION 'medlogic: EditorialReview.actorRole must match the actor''s current role'
      USING ERRCODE = 'check_violation';
  END IF;

  IF NEW."action" IN ('APPROVED', 'CHANGES_REQUESTED') THEN
    IF NEW."actorRole" <> 'REVIEWER' THEN
      RAISE EXCEPTION 'medlogic: only REVIEWER users may record % actions', NEW."action"
        USING ERRCODE = 'insufficient_privilege';
    END IF;

    SELECT coalesce(
      (SELECT "authorId" FROM "TopicVersion" WHERE "id" = NEW."topicVersionId"),
      (SELECT "authorId" FROM "QuestionVersion" WHERE "id" = NEW."questionVersionId"),
      (SELECT "authorId" FROM "CaseVersion" WHERE "id" = NEW."caseVersionId")
    ) INTO author_id;
    IF author_id = NEW."actorId" THEN
      RAISE EXCEPTION 'medlogic: authors cannot review their own content'
        USING ERRCODE = 'check_violation';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER "EditorialReview_guard" BEFORE INSERT OR UPDATE OR DELETE ON "EditorialReview"
  FOR EACH ROW EXECUTE FUNCTION medlogic_guard_editorial_review();

-- ===========================================================================
-- 8. Row Level Security
-- ===========================================================================
-- The application connects as the table owner through Prisma, which bypasses
-- RLS. Enabling RLS without policies denies all access for Supabase's
-- `anon` and `authenticated` API roles, so the public Supabase key can never
-- read application data directly.

ALTER TABLE "User" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Entitlement" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Subject" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Category" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Topic" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "TopicCategory" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "TopicVersion" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "TopicSection" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ClinicalPearl" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "SourceDocument" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Citation" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Question" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "QuestionVersion" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "QuestionOption" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "QuestionAnswerKey" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "QuestionOptionRationale" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "QuestionAttempt" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ClinicalCase" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "CaseVersion" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "CaseStage" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "CaseDecisionOption" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "CaseDecisionOptionKey" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "CaseStageDebrief" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "CaseAttempt" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "CaseStageAttempt" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "CaseStageSelection" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "UserTopicProgress" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "EditorialReview" ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF to_regclass('"_prisma_migrations"') IS NOT NULL THEN
    EXECUTE 'ALTER TABLE "_prisma_migrations" ENABLE ROW LEVEL SECURITY';
  END IF;
END;
$$;

-- Supabase exposes functions in the public schema over its REST API (RPC).
-- None of these functions are meant to be called directly.
DO $$
DECLARE
  fn text;
  api_role text;
BEGIN
  FOREACH fn IN ARRAY ARRAY[
    'medlogic_is_editable_status("ContentStatus")',
    'medlogic_is_allowed_transition("ContentStatus", "ContentStatus")',
    'medlogic_guard_version()',
    'medlogic_assert_version_editable(text, uuid, text)',
    'medlogic_guard_version_child()',
    'medlogic_guard_citation()',
    'medlogic_guard_published_pointer()',
    'medlogic_guard_category_cycle()',
    'medlogic_guard_attempt_version()',
    'medlogic_forbid_update()',
    'medlogic_guard_editorial_review()'
  ] LOOP
    EXECUTE format('REVOKE EXECUTE ON FUNCTION %s FROM PUBLIC', fn);
    FOREACH api_role IN ARRAY ARRAY['anon', 'authenticated'] LOOP
      IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = api_role) THEN
        EXECUTE format('REVOKE EXECUTE ON FUNCTION %s FROM %I', fn, api_role);
      END IF;
    END LOOP;
  END LOOP;
END;
$$;
