/*
  Warnings:

  - You are about to drop the column `score` on the `Result` table. All the data in the column will be lost.

*/
-- AlterEnum
ALTER TYPE "public"."QuestionType" ADD VALUE 'TRUE_FALSE';

-- DropIndex
DROP INDEX "public"."AttemptItem_questionId_idx";

-- AlterTable
ALTER TABLE "public"."Result" DROP COLUMN "score",
ADD COLUMN     "credits" INTEGER NOT NULL DEFAULT 2,
ADD COLUMN     "totalScore" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "totalScoreBlock1" INTEGER,
ADD COLUMN     "totalScoreBlock2" INTEGER,
ADD COLUMN     "totalScoreBlock3" INTEGER,
ADD COLUMN     "totalScoreBlock4" INTEGER,
ADD COLUMN     "totalScoreBlock5" INTEGER;

-- AddForeignKey
ALTER TABLE "public"."AttemptItem" ADD CONSTRAINT "AttemptItem_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "public"."Question"("id") ON DELETE CASCADE ON UPDATE CASCADE;
