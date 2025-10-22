-- CreateEnum
CREATE TYPE "public"."Role" AS ENUM ('ADMIN', 'STUDENT');

-- CreateEnum
CREATE TYPE "public"."QuestionType" AS ENUM ('INTERACTIVE', 'MULTIPLE_CHOICE', 'CASE_STUDY');

-- CreateEnum
CREATE TYPE "public"."AttemptStatus" AS ENUM ('IN_PROGRESS', 'FINISHED', 'TIMED_OUT');

-- CreateEnum
CREATE TYPE "public"."UiTemplate" AS ENUM ('P1', 'P2', 'P3');

-- CreateEnum
CREATE TYPE "public"."IntermissionStep" AS ENUM ('RESULTS', 'MINIGAME', 'FINISHED');

-- CreateEnum
CREATE TYPE "public"."CycleCode" AS ENUM ('T', 'G', 'P');

-- CreateTable
CREATE TABLE "public"."Intermission" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "subjectId" INTEGER NOT NULL,
    "blockFrom" INTEGER NOT NULL,
    "blockNext" INTEGER,
    "step" "public"."IntermissionStep" NOT NULL DEFAULT 'RESULTS',
    "minigameId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Intermission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."School" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "School_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Program" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "schoolId" INTEGER NOT NULL,
    "totalSemesters" INTEGER NOT NULL DEFAULT 8,
    "gridVersion" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Program_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Subject" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "credits" INTEGER NOT NULL DEFAULT 2,
    "semester" INTEGER NOT NULL DEFAULT 1,
    "gridVersion" TEXT,
    "programId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "uiTemplate" "public"."UiTemplate" NOT NULL DEFAULT 'P1',

    CONSTRAINT "Subject_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."SubjectCycle" (
    "id" SERIAL NOT NULL,
    "subjectId" INTEGER NOT NULL,
    "cycleCode" "public"."CycleCode" NOT NULL,

    CONSTRAINT "SubjectCycle_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Module" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "subjectId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Module_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."User" (
    "id" SERIAL NOT NULL,
    "cedula" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "role" "public"."Role" NOT NULL DEFAULT 'STUDENT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "schoolId" INTEGER,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."PreRegistered" (
    "id" SERIAL NOT NULL,
    "cedula" TEXT,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "name" TEXT,
    "lastName" TEXT,
    "role" "public"."Role",
    "schoolId" INTEGER,
    "programId" INTEGER,
    "semester" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PreRegistered_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Question" (
    "id" SERIAL NOT NULL,
    "text" TEXT NOT NULL,
    "type" "public"."QuestionType" NOT NULL,
    "block" INTEGER NOT NULL,
    "options" JSONB,
    "answer" JSONB NOT NULL,
    "subjectId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Question_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Result" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "subjectId" INTEGER NOT NULL,
    "score" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Result_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Attempt" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "subjectId" INTEGER NOT NULL,
    "block" INTEGER NOT NULL,
    "status" "public"."AttemptStatus" NOT NULL DEFAULT 'IN_PROGRESS',
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" TIMESTAMP(3),
    "score" INTEGER NOT NULL DEFAULT 0,
    "total" INTEGER NOT NULL DEFAULT 6,
    "attemptNumber" INTEGER NOT NULL DEFAULT 1,
    "timedOut" BOOLEAN NOT NULL DEFAULT false,
    "questionOrder" JSONB,
    "currentIndex" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "Attempt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."AttemptItem" (
    "id" SERIAL NOT NULL,
    "attemptId" INTEGER NOT NULL,
    "questionId" INTEGER NOT NULL,
    "answerGiven" JSONB NOT NULL,
    "isCorrect" BOOLEAN NOT NULL,
    "timeMs" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "AttemptItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Intermission_subjectId_idx" ON "public"."Intermission"("subjectId");

-- CreateIndex
CREATE INDEX "Intermission_userId_idx" ON "public"."Intermission"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Intermission_userId_subjectId_key" ON "public"."Intermission"("userId", "subjectId");

-- CreateIndex
CREATE UNIQUE INDEX "School_name_key" ON "public"."School"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Program_name_key" ON "public"."Program"("name");

-- CreateIndex
CREATE INDEX "Program_schoolId_idx" ON "public"."Program"("schoolId");

-- CreateIndex
CREATE INDEX "Subject_programId_idx" ON "public"."Subject"("programId");

-- CreateIndex
CREATE INDEX "Subject_programId_semester_idx" ON "public"."Subject"("programId", "semester");

-- CreateIndex
CREATE INDEX "SubjectCycle_subjectId_idx" ON "public"."SubjectCycle"("subjectId");

-- CreateIndex
CREATE UNIQUE INDEX "SubjectCycle_subjectId_cycleCode_key" ON "public"."SubjectCycle"("subjectId", "cycleCode");

-- CreateIndex
CREATE INDEX "Module_subjectId_idx" ON "public"."Module"("subjectId");

-- CreateIndex
CREATE UNIQUE INDEX "User_cedula_key" ON "public"."User"("cedula");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "public"."User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "PreRegistered_email_key" ON "public"."PreRegistered"("email");

-- CreateIndex
CREATE INDEX "PreRegistered_schoolId_idx" ON "public"."PreRegistered"("schoolId");

-- CreateIndex
CREATE INDEX "PreRegistered_programId_idx" ON "public"."PreRegistered"("programId");

-- CreateIndex
CREATE INDEX "PreRegistered_programId_semester_idx" ON "public"."PreRegistered"("programId", "semester");

-- CreateIndex
CREATE INDEX "Question_subjectId_idx" ON "public"."Question"("subjectId");

-- CreateIndex
CREATE INDEX "Question_subjectId_block_idx" ON "public"."Question"("subjectId", "block");

-- CreateIndex
CREATE INDEX "Question_type_idx" ON "public"."Question"("type");

-- CreateIndex
CREATE UNIQUE INDEX "Question_subjectId_block_text_key" ON "public"."Question"("subjectId", "block", "text");

-- CreateIndex
CREATE INDEX "Result_subjectId_idx" ON "public"."Result"("subjectId");

-- CreateIndex
CREATE UNIQUE INDEX "Result_userId_subjectId_key" ON "public"."Result"("userId", "subjectId");

-- CreateIndex
CREATE INDEX "Attempt_userId_idx" ON "public"."Attempt"("userId");

-- CreateIndex
CREATE INDEX "Attempt_subjectId_block_idx" ON "public"."Attempt"("subjectId", "block");

-- CreateIndex
CREATE UNIQUE INDEX "Attempt_userId_subjectId_block_key" ON "public"."Attempt"("userId", "subjectId", "block");

-- CreateIndex
CREATE INDEX "AttemptItem_questionId_idx" ON "public"."AttemptItem"("questionId");

-- AddForeignKey
ALTER TABLE "public"."Intermission" ADD CONSTRAINT "Intermission_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Intermission" ADD CONSTRAINT "Intermission_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "public"."Subject"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Program" ADD CONSTRAINT "Program_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "public"."School"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Subject" ADD CONSTRAINT "Subject_programId_fkey" FOREIGN KEY ("programId") REFERENCES "public"."Program"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."SubjectCycle" ADD CONSTRAINT "SubjectCycle_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "public"."Subject"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Module" ADD CONSTRAINT "Module_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "public"."Subject"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."User" ADD CONSTRAINT "User_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "public"."School"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PreRegistered" ADD CONSTRAINT "PreRegistered_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "public"."School"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PreRegistered" ADD CONSTRAINT "PreRegistered_programId_fkey" FOREIGN KEY ("programId") REFERENCES "public"."Program"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Question" ADD CONSTRAINT "Question_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "public"."Subject"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Result" ADD CONSTRAINT "Result_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Result" ADD CONSTRAINT "Result_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "public"."Subject"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Attempt" ADD CONSTRAINT "Attempt_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Attempt" ADD CONSTRAINT "Attempt_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "public"."Subject"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."AttemptItem" ADD CONSTRAINT "AttemptItem_attemptId_fkey" FOREIGN KEY ("attemptId") REFERENCES "public"."Attempt"("id") ON DELETE CASCADE ON UPDATE CASCADE;
