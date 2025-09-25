-- CreateEnum
CREATE TYPE "public"."IntermissionStep" AS ENUM ('RESULTS', 'MINIGAME', 'FINISHED');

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

-- CreateIndex
CREATE INDEX "Intermission_subjectId_idx" ON "public"."Intermission"("subjectId");

-- CreateIndex
CREATE INDEX "Intermission_userId_idx" ON "public"."Intermission"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Intermission_userId_subjectId_key" ON "public"."Intermission"("userId", "subjectId");

-- AddForeignKey
ALTER TABLE "public"."Intermission" ADD CONSTRAINT "Intermission_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Intermission" ADD CONSTRAINT "Intermission_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "public"."Subject"("id") ON DELETE CASCADE ON UPDATE CASCADE;
