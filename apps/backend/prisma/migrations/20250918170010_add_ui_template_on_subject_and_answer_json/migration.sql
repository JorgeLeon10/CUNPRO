/*
  Warnings:

  - You are about to drop the column `correctCount` on the `Attempt` table. All the data in the column will be lost.
  - You are about to drop the `QuestionAttempt` table. If the table is not empty, all the data it contains will be lost.
  - Changed the type of `answer` on the `Question` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
CREATE TYPE "public"."UiTemplate" AS ENUM ('P1', 'P2', 'P3');

-- DropForeignKey
ALTER TABLE "public"."QuestionAttempt" DROP CONSTRAINT "QuestionAttempt_attemptId_fkey";

-- DropForeignKey
ALTER TABLE "public"."QuestionAttempt" DROP CONSTRAINT "QuestionAttempt_questionId_fkey";

-- AlterTable
ALTER TABLE "public"."Attempt" DROP COLUMN "correctCount";

-- AlterTable
ALTER TABLE "public"."Question" DROP COLUMN "answer",
ADD COLUMN     "answer" JSONB NOT NULL;

-- AlterTable
ALTER TABLE "public"."Subject" ADD COLUMN     "uiTemplate" "public"."UiTemplate" NOT NULL DEFAULT 'P1';

-- DropTable
DROP TABLE "public"."QuestionAttempt";
