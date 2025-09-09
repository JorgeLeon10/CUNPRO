/*
  Warnings:

  - You are about to drop the column `stem` on the `Question` table. All the data in the column will be lost.
  - Added the required column `answer` to the `Question` table without a default value. This is not possible if the table is not empty.
  - Added the required column `block` to the `Question` table without a default value. This is not possible if the table is not empty.
  - Added the required column `text` to the `Question` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `type` on the `Question` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
CREATE TYPE "public"."QuestionType" AS ENUM ('INTERACTIVE', 'MULTIPLE_CHOICE', 'CASE_STUDY');

-- AlterTable
ALTER TABLE "public"."PreRegistered" ADD COLUMN     "cedula" TEXT,
ADD COLUMN     "lastName" TEXT,
ADD COLUMN     "name" TEXT,
ADD COLUMN     "programId" INTEGER,
ADD COLUMN     "schoolId" INTEGER,
ADD COLUMN     "semester" INTEGER;

-- AlterTable
ALTER TABLE "public"."Program" ADD COLUMN     "gridVersion" TEXT,
ADD COLUMN     "totalSemesters" INTEGER NOT NULL DEFAULT 8;

-- AlterTable
ALTER TABLE "public"."Question" DROP COLUMN "stem",
ADD COLUMN     "answer" TEXT NOT NULL,
ADD COLUMN     "block" INTEGER NOT NULL,
ADD COLUMN     "options" JSONB,
ADD COLUMN     "text" TEXT NOT NULL,
DROP COLUMN "type",
ADD COLUMN     "type" "public"."QuestionType" NOT NULL;

-- AlterTable
ALTER TABLE "public"."Subject" ADD COLUMN     "code" TEXT;

-- CreateIndex
CREATE INDEX "PreRegistered_schoolId_idx" ON "public"."PreRegistered"("schoolId");

-- CreateIndex
CREATE INDEX "PreRegistered_programId_idx" ON "public"."PreRegistered"("programId");

-- CreateIndex
CREATE INDEX "PreRegistered_programId_semester_idx" ON "public"."PreRegistered"("programId", "semester");

-- CreateIndex
CREATE INDEX "Subject_programId_semester_idx" ON "public"."Subject"("programId", "semester");

-- AddForeignKey
ALTER TABLE "public"."PreRegistered" ADD CONSTRAINT "PreRegistered_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "public"."School"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PreRegistered" ADD CONSTRAINT "PreRegistered_programId_fkey" FOREIGN KEY ("programId") REFERENCES "public"."Program"("id") ON DELETE SET NULL ON UPDATE CASCADE;
