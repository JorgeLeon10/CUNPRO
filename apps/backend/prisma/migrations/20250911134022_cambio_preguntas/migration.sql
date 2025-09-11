/*
  Warnings:

  - A unique constraint covering the columns `[subjectId,block,text]` on the table `Question` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[programId,code]` on the table `Subject` will be added. If there are existing duplicate values, this will fail.
  - Made the column `code` on table `Subject` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "public"."Subject" ALTER COLUMN "code" SET NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Question_subjectId_block_text_key" ON "public"."Question"("subjectId", "block", "text");

-- CreateIndex
CREATE UNIQUE INDEX "Subject_programId_code_key" ON "public"."Subject"("programId", "code");
