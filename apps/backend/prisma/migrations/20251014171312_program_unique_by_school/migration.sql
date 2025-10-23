/*
  Warnings:

  - A unique constraint covering the columns `[schoolId,name]` on the table `Program` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "public"."Program_name_key";

-- CreateIndex
CREATE UNIQUE INDEX "Program_schoolId_name_key" ON "public"."Program"("schoolId", "name");
