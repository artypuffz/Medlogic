-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('STUDENT', 'EDITOR', 'REVIEWER', 'ADMIN');

-- CreateEnum
CREATE TYPE "TrainingStage" AS ENUM ('STUDENT', 'INTERN', 'GENERAL_PRACTITIONER', 'RESIDENT', 'SPECIALIST', 'OTHER');

-- CreateEnum
CREATE TYPE "AccessTier" AS ENUM ('FREE', 'PREMIUM');

-- CreateEnum
CREATE TYPE "EntitlementPlan" AS ENUM ('PREMIUM');

-- CreateEnum
CREATE TYPE "EntitlementSource" AS ENUM ('MANUAL_GRANT', 'SUBSCRIPTION', 'PROMOTION');

-- CreateEnum
CREATE TYPE "ContentStatus" AS ENUM ('DRAFT', 'IN_REVIEW', 'CHANGES_REQUESTED', 'APPROVED', 'PUBLISHED', 'SUPERSEDED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "EditorialAction" AS ENUM ('SUBMITTED_FOR_REVIEW', 'CHANGES_REQUESTED', 'APPROVED', 'PUBLISHED', 'SUPERSEDED', 'ARCHIVED', 'COMMENTED');

-- CreateEnum
CREATE TYPE "TopicSectionKind" AS ENUM ('DEFINITION', 'EPIDEMIOLOGY', 'ETIOLOGY', 'PATHOPHYSIOLOGY', 'CLINICAL_FEATURES', 'DIAGNOSIS', 'DIFFERENTIAL_DIAGNOSIS', 'TREATMENT', 'PROGNOSIS', 'TUS_FOCUS', 'OTHER');

-- CreateEnum
CREATE TYPE "SourceKind" AS ENUM ('GUIDELINE', 'JOURNAL_ARTICLE', 'SYSTEMATIC_REVIEW', 'TEXTBOOK', 'CONSENSUS_STATEMENT', 'OFFICIAL_PUBLICATION', 'OTHER');

-- CreateEnum
CREATE TYPE "SourceVerificationStatus" AS ENUM ('UNVERIFIED', 'VERIFIED', 'RETRACTED');

-- CreateEnum
CREATE TYPE "CitationLocatorKind" AS ENUM ('SECTION', 'PAGE', 'TABLE', 'FIGURE', 'RECOMMENDATION', 'PARAGRAPH', 'OTHER');

-- CreateEnum
CREATE TYPE "QuestionDifficulty" AS ENUM ('EASY', 'MEDIUM', 'HARD');

-- CreateEnum
CREATE TYPE "DecisionSelectionMode" AS ENUM ('SINGLE', 'MULTIPLE');

-- CreateEnum
CREATE TYPE "CaseAttemptStatus" AS ENUM ('IN_PROGRESS', 'COMPLETED', 'ABANDONED');

-- CreateEnum
CREATE TYPE "ProgressStatus" AS ENUM ('NOT_STARTED', 'IN_PROGRESS', 'COMPLETED');

-- CreateTable
CREATE TABLE "User" (
    "id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "displayName" VARCHAR(120),
    "role" "UserRole" NOT NULL DEFAULT 'STUDENT',
    "trainingStage" "TrainingStage",
    "targetExamYear" INTEGER,
    "deactivatedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Entitlement" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "plan" "EntitlementPlan" NOT NULL DEFAULT 'PREMIUM',
    "source" "EntitlementSource" NOT NULL,
    "startsAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endsAt" TIMESTAMP(3),
    "revokedAt" TIMESTAMP(3),
    "grantedById" UUID,
    "externalRef" TEXT,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Entitlement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Subject" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Subject_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Category" (
    "id" UUID NOT NULL,
    "subjectId" UUID NOT NULL,
    "parentId" UUID,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Topic" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "accessTier" "AccessTier" NOT NULL DEFAULT 'PREMIUM',
    "publishedVersionId" UUID,
    "archivedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Topic_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TopicCategory" (
    "topicId" UUID NOT NULL,
    "categoryId" UUID NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TopicCategory_pkey" PRIMARY KEY ("topicId","categoryId")
);

-- CreateTable
CREATE TABLE "TopicVersion" (
    "id" UUID NOT NULL,
    "topicId" UUID NOT NULL,
    "versionNumber" INTEGER NOT NULL,
    "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "title" TEXT NOT NULL,
    "summary" TEXT,
    "learningObjectives" TEXT[],
    "changeNote" TEXT,
    "aiAssisted" BOOLEAN NOT NULL DEFAULT false,
    "authorId" UUID NOT NULL,
    "submittedAt" TIMESTAMP(3),
    "approvedAt" TIMESTAMP(3),
    "publishedAt" TIMESTAMP(3),
    "supersededAt" TIMESTAMP(3),
    "archivedAt" TIMESTAMP(3),
    "reviewDueAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TopicVersion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TopicSection" (
    "id" UUID NOT NULL,
    "topicVersionId" UUID NOT NULL,
    "kind" "TopicSectionKind" NOT NULL,
    "heading" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "accessTier" "AccessTier" NOT NULL DEFAULT 'PREMIUM',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TopicSection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ClinicalPearl" (
    "id" UUID NOT NULL,
    "topicVersionId" UUID NOT NULL,
    "sectionId" UUID,
    "text" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "accessTier" "AccessTier" NOT NULL DEFAULT 'PREMIUM',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ClinicalPearl_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SourceDocument" (
    "id" UUID NOT NULL,
    "kind" "SourceKind" NOT NULL,
    "title" TEXT NOT NULL,
    "organization" TEXT,
    "authors" TEXT[],
    "publicationYear" INTEGER NOT NULL,
    "edition" TEXT,
    "journal" TEXT,
    "volume" TEXT,
    "issue" TEXT,
    "pages" TEXT,
    "publisher" TEXT,
    "doi" TEXT,
    "pmid" TEXT,
    "isbn" TEXT,
    "url" TEXT,
    "language" VARCHAR(8),
    "accessedAt" TIMESTAMP(3),
    "verificationStatus" "SourceVerificationStatus" NOT NULL DEFAULT 'UNVERIFIED',
    "verifiedById" UUID,
    "verifiedAt" TIMESTAMP(3),
    "notes" TEXT,
    "createdById" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SourceDocument_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Citation" (
    "id" UUID NOT NULL,
    "sourceDocumentId" UUID NOT NULL,
    "locatorKind" "CitationLocatorKind" NOT NULL,
    "locator" TEXT NOT NULL,
    "pageStart" INTEGER,
    "pageEnd" INTEGER,
    "note" TEXT,
    "position" INTEGER NOT NULL DEFAULT 0,
    "topicVersionId" UUID,
    "topicSectionId" UUID,
    "clinicalPearlId" UUID,
    "questionVersionId" UUID,
    "questionOptionId" UUID,
    "caseVersionId" UUID,
    "caseStageId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Citation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Question" (
    "id" UUID NOT NULL,
    "topicId" UUID NOT NULL,
    "accessTier" "AccessTier" NOT NULL DEFAULT 'PREMIUM',
    "publishedVersionId" UUID,
    "archivedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Question_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QuestionVersion" (
    "id" UUID NOT NULL,
    "questionId" UUID NOT NULL,
    "versionNumber" INTEGER NOT NULL,
    "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "stem" TEXT NOT NULL,
    "difficulty" "QuestionDifficulty" NOT NULL DEFAULT 'MEDIUM',
    "changeNote" TEXT,
    "aiAssisted" BOOLEAN NOT NULL DEFAULT false,
    "authorId" UUID NOT NULL,
    "submittedAt" TIMESTAMP(3),
    "approvedAt" TIMESTAMP(3),
    "publishedAt" TIMESTAMP(3),
    "supersededAt" TIMESTAMP(3),
    "archivedAt" TIMESTAMP(3),
    "reviewDueAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "QuestionVersion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QuestionOption" (
    "id" UUID NOT NULL,
    "questionVersionId" UUID NOT NULL,
    "label" CHAR(1) NOT NULL,
    "text" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "QuestionOption_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QuestionAnswerKey" (
    "questionVersionId" UUID NOT NULL,
    "correctOptionId" UUID NOT NULL,
    "explanation" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "QuestionAnswerKey_pkey" PRIMARY KEY ("questionVersionId")
);

-- CreateTable
CREATE TABLE "QuestionOptionRationale" (
    "optionId" UUID NOT NULL,
    "questionVersionId" UUID NOT NULL,
    "rationale" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "QuestionOptionRationale_pkey" PRIMARY KEY ("optionId")
);

-- CreateTable
CREATE TABLE "QuestionAttempt" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "questionId" UUID NOT NULL,
    "questionVersionId" UUID NOT NULL,
    "selectedOptionId" UUID NOT NULL,
    "isCorrect" BOOLEAN NOT NULL,
    "timeSpentMs" INTEGER,
    "answeredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "QuestionAttempt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ClinicalCase" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "topicId" UUID NOT NULL,
    "accessTier" "AccessTier" NOT NULL DEFAULT 'PREMIUM',
    "publishedVersionId" UUID,
    "archivedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ClinicalCase_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CaseVersion" (
    "id" UUID NOT NULL,
    "caseId" UUID NOT NULL,
    "versionNumber" INTEGER NOT NULL,
    "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "title" TEXT NOT NULL,
    "presentation" TEXT NOT NULL,
    "learningPoints" TEXT[],
    "changeNote" TEXT,
    "aiAssisted" BOOLEAN NOT NULL DEFAULT false,
    "authorId" UUID NOT NULL,
    "submittedAt" TIMESTAMP(3),
    "approvedAt" TIMESTAMP(3),
    "publishedAt" TIMESTAMP(3),
    "supersededAt" TIMESTAMP(3),
    "archivedAt" TIMESTAMP(3),
    "reviewDueAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CaseVersion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CaseStage" (
    "id" UUID NOT NULL,
    "caseVersionId" UUID NOT NULL,
    "position" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "narrative" TEXT NOT NULL,
    "prompt" TEXT NOT NULL,
    "selectionMode" "DecisionSelectionMode" NOT NULL DEFAULT 'SINGLE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CaseStage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CaseDecisionOption" (
    "id" UUID NOT NULL,
    "stageId" UUID NOT NULL,
    "caseVersionId" UUID NOT NULL,
    "label" VARCHAR(2) NOT NULL,
    "text" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CaseDecisionOption_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CaseDecisionOptionKey" (
    "optionId" UUID NOT NULL,
    "caseVersionId" UUID NOT NULL,
    "isCorrect" BOOLEAN NOT NULL,
    "feedback" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CaseDecisionOptionKey_pkey" PRIMARY KEY ("optionId")
);

-- CreateTable
CREATE TABLE "CaseStageDebrief" (
    "stageId" UUID NOT NULL,
    "caseVersionId" UUID NOT NULL,
    "explanation" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CaseStageDebrief_pkey" PRIMARY KEY ("stageId")
);

-- CreateTable
CREATE TABLE "CaseAttempt" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "caseId" UUID NOT NULL,
    "caseVersionId" UUID NOT NULL,
    "status" "CaseAttemptStatus" NOT NULL DEFAULT 'IN_PROGRESS',
    "currentStagePosition" INTEGER NOT NULL DEFAULT 0,
    "correctStageCount" INTEGER NOT NULL DEFAULT 0,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CaseAttempt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CaseStageAttempt" (
    "id" UUID NOT NULL,
    "caseAttemptId" UUID NOT NULL,
    "caseVersionId" UUID NOT NULL,
    "stageId" UUID NOT NULL,
    "isCorrect" BOOLEAN NOT NULL,
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CaseStageAttempt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CaseStageSelection" (
    "stageAttemptId" UUID NOT NULL,
    "stageId" UUID NOT NULL,
    "optionId" UUID NOT NULL,

    CONSTRAINT "CaseStageSelection_pkey" PRIMARY KEY ("stageAttemptId","optionId")
);

-- CreateTable
CREATE TABLE "UserTopicProgress" (
    "userId" UUID NOT NULL,
    "topicId" UUID NOT NULL,
    "status" "ProgressStatus" NOT NULL DEFAULT 'NOT_STARTED',
    "lastViewedVersionId" UUID,
    "questionsAnswered" INTEGER NOT NULL DEFAULT 0,
    "questionsCorrect" INTEGER NOT NULL DEFAULT 0,
    "casesCompleted" INTEGER NOT NULL DEFAULT 0,
    "lastActivityAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UserTopicProgress_pkey" PRIMARY KEY ("userId","topicId")
);

-- CreateTable
CREATE TABLE "EditorialReview" (
    "id" UUID NOT NULL,
    "action" "EditorialAction" NOT NULL,
    "actorId" UUID NOT NULL,
    "actorRole" "UserRole" NOT NULL,
    "fromStatus" "ContentStatus",
    "toStatus" "ContentStatus",
    "comment" TEXT,
    "contentHash" CHAR(64),
    "topicVersionId" UUID,
    "questionVersionId" UUID,
    "caseVersionId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EditorialReview_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "User_role_idx" ON "User"("role");

-- CreateIndex
CREATE UNIQUE INDEX "Entitlement_externalRef_key" ON "Entitlement"("externalRef");

-- CreateIndex
CREATE INDEX "Entitlement_userId_plan_startsAt_endsAt_idx" ON "Entitlement"("userId", "plan", "startsAt", "endsAt");

-- CreateIndex
CREATE UNIQUE INDEX "Subject_slug_key" ON "Subject"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Subject_name_key" ON "Subject"("name");

-- CreateIndex
CREATE INDEX "Category_parentId_position_idx" ON "Category"("parentId", "position");

-- CreateIndex
CREATE UNIQUE INDEX "Category_subjectId_slug_key" ON "Category"("subjectId", "slug");

-- CreateIndex
CREATE UNIQUE INDEX "Category_id_subjectId_key" ON "Category"("id", "subjectId");

-- CreateIndex
CREATE UNIQUE INDEX "Topic_slug_key" ON "Topic"("slug");

-- CreateIndex
CREATE INDEX "Topic_accessTier_idx" ON "Topic"("accessTier");

-- CreateIndex
CREATE UNIQUE INDEX "Topic_publishedVersionId_id_key" ON "Topic"("publishedVersionId", "id");

-- CreateIndex
CREATE INDEX "TopicCategory_categoryId_position_idx" ON "TopicCategory"("categoryId", "position");

-- CreateIndex
CREATE INDEX "TopicVersion_topicId_status_idx" ON "TopicVersion"("topicId", "status");

-- CreateIndex
CREATE INDEX "TopicVersion_status_reviewDueAt_idx" ON "TopicVersion"("status", "reviewDueAt");

-- CreateIndex
CREATE UNIQUE INDEX "TopicVersion_topicId_versionNumber_key" ON "TopicVersion"("topicId", "versionNumber");

-- CreateIndex
CREATE UNIQUE INDEX "TopicVersion_id_topicId_key" ON "TopicVersion"("id", "topicId");

-- CreateIndex
CREATE UNIQUE INDEX "TopicSection_topicVersionId_position_key" ON "TopicSection"("topicVersionId", "position");

-- CreateIndex
CREATE UNIQUE INDEX "TopicSection_id_topicVersionId_key" ON "TopicSection"("id", "topicVersionId");

-- CreateIndex
CREATE INDEX "ClinicalPearl_sectionId_idx" ON "ClinicalPearl"("sectionId");

-- CreateIndex
CREATE UNIQUE INDEX "ClinicalPearl_topicVersionId_position_key" ON "ClinicalPearl"("topicVersionId", "position");

-- CreateIndex
CREATE UNIQUE INDEX "ClinicalPearl_id_topicVersionId_key" ON "ClinicalPearl"("id", "topicVersionId");

-- CreateIndex
CREATE UNIQUE INDEX "SourceDocument_doi_key" ON "SourceDocument"("doi");

-- CreateIndex
CREATE UNIQUE INDEX "SourceDocument_pmid_key" ON "SourceDocument"("pmid");

-- CreateIndex
CREATE INDEX "SourceDocument_kind_publicationYear_idx" ON "SourceDocument"("kind", "publicationYear");

-- CreateIndex
CREATE INDEX "SourceDocument_isbn_idx" ON "SourceDocument"("isbn");

-- CreateIndex
CREATE INDEX "Citation_sourceDocumentId_idx" ON "Citation"("sourceDocumentId");

-- CreateIndex
CREATE INDEX "Citation_topicVersionId_idx" ON "Citation"("topicVersionId");

-- CreateIndex
CREATE INDEX "Citation_topicSectionId_idx" ON "Citation"("topicSectionId");

-- CreateIndex
CREATE INDEX "Citation_clinicalPearlId_idx" ON "Citation"("clinicalPearlId");

-- CreateIndex
CREATE INDEX "Citation_questionVersionId_idx" ON "Citation"("questionVersionId");

-- CreateIndex
CREATE INDEX "Citation_questionOptionId_idx" ON "Citation"("questionOptionId");

-- CreateIndex
CREATE INDEX "Citation_caseVersionId_idx" ON "Citation"("caseVersionId");

-- CreateIndex
CREATE INDEX "Citation_caseStageId_idx" ON "Citation"("caseStageId");

-- CreateIndex
CREATE INDEX "Question_topicId_accessTier_idx" ON "Question"("topicId", "accessTier");

-- CreateIndex
CREATE UNIQUE INDEX "Question_publishedVersionId_id_key" ON "Question"("publishedVersionId", "id");

-- CreateIndex
CREATE INDEX "QuestionVersion_questionId_status_idx" ON "QuestionVersion"("questionId", "status");

-- CreateIndex
CREATE INDEX "QuestionVersion_status_reviewDueAt_idx" ON "QuestionVersion"("status", "reviewDueAt");

-- CreateIndex
CREATE UNIQUE INDEX "QuestionVersion_questionId_versionNumber_key" ON "QuestionVersion"("questionId", "versionNumber");

-- CreateIndex
CREATE UNIQUE INDEX "QuestionVersion_id_questionId_key" ON "QuestionVersion"("id", "questionId");

-- CreateIndex
CREATE UNIQUE INDEX "QuestionOption_questionVersionId_label_key" ON "QuestionOption"("questionVersionId", "label");

-- CreateIndex
CREATE UNIQUE INDEX "QuestionOption_questionVersionId_position_key" ON "QuestionOption"("questionVersionId", "position");

-- CreateIndex
CREATE UNIQUE INDEX "QuestionOption_id_questionVersionId_key" ON "QuestionOption"("id", "questionVersionId");

-- CreateIndex
CREATE UNIQUE INDEX "QuestionAnswerKey_correctOptionId_questionVersionId_key" ON "QuestionAnswerKey"("correctOptionId", "questionVersionId");

-- CreateIndex
CREATE INDEX "QuestionOptionRationale_questionVersionId_idx" ON "QuestionOptionRationale"("questionVersionId");

-- CreateIndex
CREATE UNIQUE INDEX "QuestionOptionRationale_optionId_questionVersionId_key" ON "QuestionOptionRationale"("optionId", "questionVersionId");

-- CreateIndex
CREATE INDEX "QuestionAttempt_userId_answeredAt_idx" ON "QuestionAttempt"("userId", "answeredAt" DESC);

-- CreateIndex
CREATE INDEX "QuestionAttempt_userId_questionId_idx" ON "QuestionAttempt"("userId", "questionId");

-- CreateIndex
CREATE INDEX "QuestionAttempt_questionVersionId_idx" ON "QuestionAttempt"("questionVersionId");

-- CreateIndex
CREATE INDEX "QuestionAttempt_selectedOptionId_questionVersionId_idx" ON "QuestionAttempt"("selectedOptionId", "questionVersionId");

-- CreateIndex
CREATE UNIQUE INDEX "ClinicalCase_slug_key" ON "ClinicalCase"("slug");

-- CreateIndex
CREATE INDEX "ClinicalCase_topicId_accessTier_idx" ON "ClinicalCase"("topicId", "accessTier");

-- CreateIndex
CREATE UNIQUE INDEX "ClinicalCase_publishedVersionId_id_key" ON "ClinicalCase"("publishedVersionId", "id");

-- CreateIndex
CREATE INDEX "CaseVersion_caseId_status_idx" ON "CaseVersion"("caseId", "status");

-- CreateIndex
CREATE INDEX "CaseVersion_status_reviewDueAt_idx" ON "CaseVersion"("status", "reviewDueAt");

-- CreateIndex
CREATE UNIQUE INDEX "CaseVersion_caseId_versionNumber_key" ON "CaseVersion"("caseId", "versionNumber");

-- CreateIndex
CREATE UNIQUE INDEX "CaseVersion_id_caseId_key" ON "CaseVersion"("id", "caseId");

-- CreateIndex
CREATE UNIQUE INDEX "CaseStage_caseVersionId_position_key" ON "CaseStage"("caseVersionId", "position");

-- CreateIndex
CREATE UNIQUE INDEX "CaseStage_id_caseVersionId_key" ON "CaseStage"("id", "caseVersionId");

-- CreateIndex
CREATE INDEX "CaseDecisionOption_caseVersionId_idx" ON "CaseDecisionOption"("caseVersionId");

-- CreateIndex
CREATE UNIQUE INDEX "CaseDecisionOption_stageId_label_key" ON "CaseDecisionOption"("stageId", "label");

-- CreateIndex
CREATE UNIQUE INDEX "CaseDecisionOption_stageId_position_key" ON "CaseDecisionOption"("stageId", "position");

-- CreateIndex
CREATE UNIQUE INDEX "CaseDecisionOption_id_stageId_key" ON "CaseDecisionOption"("id", "stageId");

-- CreateIndex
CREATE UNIQUE INDEX "CaseDecisionOption_id_caseVersionId_key" ON "CaseDecisionOption"("id", "caseVersionId");

-- CreateIndex
CREATE INDEX "CaseDecisionOptionKey_caseVersionId_idx" ON "CaseDecisionOptionKey"("caseVersionId");

-- CreateIndex
CREATE UNIQUE INDEX "CaseDecisionOptionKey_optionId_caseVersionId_key" ON "CaseDecisionOptionKey"("optionId", "caseVersionId");

-- CreateIndex
CREATE INDEX "CaseStageDebrief_caseVersionId_idx" ON "CaseStageDebrief"("caseVersionId");

-- CreateIndex
CREATE UNIQUE INDEX "CaseStageDebrief_stageId_caseVersionId_key" ON "CaseStageDebrief"("stageId", "caseVersionId");

-- CreateIndex
CREATE INDEX "CaseAttempt_userId_startedAt_idx" ON "CaseAttempt"("userId", "startedAt" DESC);

-- CreateIndex
CREATE INDEX "CaseAttempt_userId_caseId_status_idx" ON "CaseAttempt"("userId", "caseId", "status");

-- CreateIndex
CREATE INDEX "CaseAttempt_caseVersionId_idx" ON "CaseAttempt"("caseVersionId");

-- CreateIndex
CREATE UNIQUE INDEX "CaseAttempt_id_caseVersionId_key" ON "CaseAttempt"("id", "caseVersionId");

-- CreateIndex
CREATE INDEX "CaseStageAttempt_stageId_idx" ON "CaseStageAttempt"("stageId");

-- CreateIndex
CREATE UNIQUE INDEX "CaseStageAttempt_caseAttemptId_stageId_key" ON "CaseStageAttempt"("caseAttemptId", "stageId");

-- CreateIndex
CREATE UNIQUE INDEX "CaseStageAttempt_id_stageId_key" ON "CaseStageAttempt"("id", "stageId");

-- CreateIndex
CREATE INDEX "CaseStageSelection_optionId_stageId_idx" ON "CaseStageSelection"("optionId", "stageId");

-- CreateIndex
CREATE INDEX "UserTopicProgress_topicId_idx" ON "UserTopicProgress"("topicId");

-- CreateIndex
CREATE INDEX "UserTopicProgress_userId_lastActivityAt_idx" ON "UserTopicProgress"("userId", "lastActivityAt" DESC);

-- CreateIndex
CREATE INDEX "EditorialReview_topicVersionId_createdAt_idx" ON "EditorialReview"("topicVersionId", "createdAt");

-- CreateIndex
CREATE INDEX "EditorialReview_questionVersionId_createdAt_idx" ON "EditorialReview"("questionVersionId", "createdAt");

-- CreateIndex
CREATE INDEX "EditorialReview_caseVersionId_createdAt_idx" ON "EditorialReview"("caseVersionId", "createdAt");

-- CreateIndex
CREATE INDEX "EditorialReview_actorId_createdAt_idx" ON "EditorialReview"("actorId", "createdAt");

-- AddForeignKey
ALTER TABLE "Entitlement" ADD CONSTRAINT "Entitlement_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Entitlement" ADD CONSTRAINT "Entitlement_grantedById_fkey" FOREIGN KEY ("grantedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Category" ADD CONSTRAINT "Category_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "Subject"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Category" ADD CONSTRAINT "Category_parentId_subjectId_fkey" FOREIGN KEY ("parentId", "subjectId") REFERENCES "Category"("id", "subjectId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Topic" ADD CONSTRAINT "Topic_publishedVersionId_id_fkey" FOREIGN KEY ("publishedVersionId", "id") REFERENCES "TopicVersion"("id", "topicId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TopicCategory" ADD CONSTRAINT "TopicCategory_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "Topic"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TopicCategory" ADD CONSTRAINT "TopicCategory_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TopicVersion" ADD CONSTRAINT "TopicVersion_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "Topic"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TopicVersion" ADD CONSTRAINT "TopicVersion_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TopicSection" ADD CONSTRAINT "TopicSection_topicVersionId_fkey" FOREIGN KEY ("topicVersionId") REFERENCES "TopicVersion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClinicalPearl" ADD CONSTRAINT "ClinicalPearl_topicVersionId_fkey" FOREIGN KEY ("topicVersionId") REFERENCES "TopicVersion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClinicalPearl" ADD CONSTRAINT "ClinicalPearl_sectionId_topicVersionId_fkey" FOREIGN KEY ("sectionId", "topicVersionId") REFERENCES "TopicSection"("id", "topicVersionId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SourceDocument" ADD CONSTRAINT "SourceDocument_verifiedById_fkey" FOREIGN KEY ("verifiedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SourceDocument" ADD CONSTRAINT "SourceDocument_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Citation" ADD CONSTRAINT "Citation_sourceDocumentId_fkey" FOREIGN KEY ("sourceDocumentId") REFERENCES "SourceDocument"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Citation" ADD CONSTRAINT "Citation_topicVersionId_fkey" FOREIGN KEY ("topicVersionId") REFERENCES "TopicVersion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Citation" ADD CONSTRAINT "Citation_topicSectionId_topicVersionId_fkey" FOREIGN KEY ("topicSectionId", "topicVersionId") REFERENCES "TopicSection"("id", "topicVersionId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Citation" ADD CONSTRAINT "Citation_clinicalPearlId_topicVersionId_fkey" FOREIGN KEY ("clinicalPearlId", "topicVersionId") REFERENCES "ClinicalPearl"("id", "topicVersionId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Citation" ADD CONSTRAINT "Citation_questionVersionId_fkey" FOREIGN KEY ("questionVersionId") REFERENCES "QuestionVersion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Citation" ADD CONSTRAINT "Citation_questionOptionId_questionVersionId_fkey" FOREIGN KEY ("questionOptionId", "questionVersionId") REFERENCES "QuestionOption"("id", "questionVersionId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Citation" ADD CONSTRAINT "Citation_caseVersionId_fkey" FOREIGN KEY ("caseVersionId") REFERENCES "CaseVersion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Citation" ADD CONSTRAINT "Citation_caseStageId_caseVersionId_fkey" FOREIGN KEY ("caseStageId", "caseVersionId") REFERENCES "CaseStage"("id", "caseVersionId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Question" ADD CONSTRAINT "Question_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "Topic"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Question" ADD CONSTRAINT "Question_publishedVersionId_id_fkey" FOREIGN KEY ("publishedVersionId", "id") REFERENCES "QuestionVersion"("id", "questionId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuestionVersion" ADD CONSTRAINT "QuestionVersion_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "Question"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuestionVersion" ADD CONSTRAINT "QuestionVersion_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuestionOption" ADD CONSTRAINT "QuestionOption_questionVersionId_fkey" FOREIGN KEY ("questionVersionId") REFERENCES "QuestionVersion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuestionAnswerKey" ADD CONSTRAINT "QuestionAnswerKey_questionVersionId_fkey" FOREIGN KEY ("questionVersionId") REFERENCES "QuestionVersion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuestionAnswerKey" ADD CONSTRAINT "QuestionAnswerKey_correctOptionId_questionVersionId_fkey" FOREIGN KEY ("correctOptionId", "questionVersionId") REFERENCES "QuestionOption"("id", "questionVersionId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuestionOptionRationale" ADD CONSTRAINT "QuestionOptionRationale_optionId_questionVersionId_fkey" FOREIGN KEY ("optionId", "questionVersionId") REFERENCES "QuestionOption"("id", "questionVersionId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuestionOptionRationale" ADD CONSTRAINT "QuestionOptionRationale_questionVersionId_fkey" FOREIGN KEY ("questionVersionId") REFERENCES "QuestionVersion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuestionAttempt" ADD CONSTRAINT "QuestionAttempt_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuestionAttempt" ADD CONSTRAINT "QuestionAttempt_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "Question"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuestionAttempt" ADD CONSTRAINT "QuestionAttempt_questionVersionId_questionId_fkey" FOREIGN KEY ("questionVersionId", "questionId") REFERENCES "QuestionVersion"("id", "questionId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuestionAttempt" ADD CONSTRAINT "QuestionAttempt_selectedOptionId_questionVersionId_fkey" FOREIGN KEY ("selectedOptionId", "questionVersionId") REFERENCES "QuestionOption"("id", "questionVersionId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClinicalCase" ADD CONSTRAINT "ClinicalCase_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "Topic"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClinicalCase" ADD CONSTRAINT "ClinicalCase_publishedVersionId_id_fkey" FOREIGN KEY ("publishedVersionId", "id") REFERENCES "CaseVersion"("id", "caseId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CaseVersion" ADD CONSTRAINT "CaseVersion_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "ClinicalCase"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CaseVersion" ADD CONSTRAINT "CaseVersion_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CaseStage" ADD CONSTRAINT "CaseStage_caseVersionId_fkey" FOREIGN KEY ("caseVersionId") REFERENCES "CaseVersion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CaseDecisionOption" ADD CONSTRAINT "CaseDecisionOption_stageId_caseVersionId_fkey" FOREIGN KEY ("stageId", "caseVersionId") REFERENCES "CaseStage"("id", "caseVersionId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CaseDecisionOptionKey" ADD CONSTRAINT "CaseDecisionOptionKey_optionId_caseVersionId_fkey" FOREIGN KEY ("optionId", "caseVersionId") REFERENCES "CaseDecisionOption"("id", "caseVersionId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CaseStageDebrief" ADD CONSTRAINT "CaseStageDebrief_stageId_caseVersionId_fkey" FOREIGN KEY ("stageId", "caseVersionId") REFERENCES "CaseStage"("id", "caseVersionId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CaseAttempt" ADD CONSTRAINT "CaseAttempt_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CaseAttempt" ADD CONSTRAINT "CaseAttempt_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "ClinicalCase"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CaseAttempt" ADD CONSTRAINT "CaseAttempt_caseVersionId_caseId_fkey" FOREIGN KEY ("caseVersionId", "caseId") REFERENCES "CaseVersion"("id", "caseId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CaseStageAttempt" ADD CONSTRAINT "CaseStageAttempt_caseAttemptId_caseVersionId_fkey" FOREIGN KEY ("caseAttemptId", "caseVersionId") REFERENCES "CaseAttempt"("id", "caseVersionId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CaseStageAttempt" ADD CONSTRAINT "CaseStageAttempt_stageId_caseVersionId_fkey" FOREIGN KEY ("stageId", "caseVersionId") REFERENCES "CaseStage"("id", "caseVersionId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CaseStageSelection" ADD CONSTRAINT "CaseStageSelection_stageAttemptId_stageId_fkey" FOREIGN KEY ("stageAttemptId", "stageId") REFERENCES "CaseStageAttempt"("id", "stageId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CaseStageSelection" ADD CONSTRAINT "CaseStageSelection_optionId_stageId_fkey" FOREIGN KEY ("optionId", "stageId") REFERENCES "CaseDecisionOption"("id", "stageId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserTopicProgress" ADD CONSTRAINT "UserTopicProgress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserTopicProgress" ADD CONSTRAINT "UserTopicProgress_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "Topic"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserTopicProgress" ADD CONSTRAINT "UserTopicProgress_lastViewedVersionId_topicId_fkey" FOREIGN KEY ("lastViewedVersionId", "topicId") REFERENCES "TopicVersion"("id", "topicId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EditorialReview" ADD CONSTRAINT "EditorialReview_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EditorialReview" ADD CONSTRAINT "EditorialReview_topicVersionId_fkey" FOREIGN KEY ("topicVersionId") REFERENCES "TopicVersion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EditorialReview" ADD CONSTRAINT "EditorialReview_questionVersionId_fkey" FOREIGN KEY ("questionVersionId") REFERENCES "QuestionVersion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EditorialReview" ADD CONSTRAINT "EditorialReview_caseVersionId_fkey" FOREIGN KEY ("caseVersionId") REFERENCES "CaseVersion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
