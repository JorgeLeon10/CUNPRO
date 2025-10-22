/*
  Warnings:

  - A unique constraint covering the columns `[programId,code,semester]` on the table `Subject` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Subject_programId_code_semester_key" ON "public"."Subject"("programId", "code", "semester");
