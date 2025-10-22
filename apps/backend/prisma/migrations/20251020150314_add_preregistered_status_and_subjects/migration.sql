-- CreateEnum
CREATE TYPE "public"."PreRegisteredStatus" AS ENUM ('PENDING', 'INVITED', 'ACCEPTED', 'EXPIRED', 'REVOKED');

-- AlterTable
ALTER TABLE "public"."PreRegistered" ADD COLUMN     "createdByUserId" INTEGER,
ADD COLUMN     "inviteExpiresAt" TIMESTAMP(3),
ADD COLUMN     "inviteToken" TEXT,
ADD COLUMN     "status" "public"."PreRegisteredStatus" NOT NULL DEFAULT 'PENDING';

-- CreateTable
CREATE TABLE "public"."PreRegisteredSubject" (
    "id" SERIAL NOT NULL,
    "preRegisteredId" INTEGER NOT NULL,
    "subjectId" INTEGER NOT NULL,

    CONSTRAINT "PreRegisteredSubject_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PreRegisteredSubject_preRegisteredId_idx" ON "public"."PreRegisteredSubject"("preRegisteredId");

-- CreateIndex
CREATE INDEX "PreRegisteredSubject_subjectId_idx" ON "public"."PreRegisteredSubject"("subjectId");

-- CreateIndex
CREATE UNIQUE INDEX "PreRegisteredSubject_preRegisteredId_subjectId_key" ON "public"."PreRegisteredSubject"("preRegisteredId", "subjectId");

-- CreateIndex
CREATE INDEX "PreRegistered_createdByUserId_idx" ON "public"."PreRegistered"("createdByUserId");

-- AddForeignKey
ALTER TABLE "public"."PreRegistered" ADD CONSTRAINT "PreRegistered_createdByUserId_fkey" FOREIGN KEY ("createdByUserId") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PreRegisteredSubject" ADD CONSTRAINT "PreRegisteredSubject_preRegisteredId_fkey" FOREIGN KEY ("preRegisteredId") REFERENCES "public"."PreRegistered"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PreRegisteredSubject" ADD CONSTRAINT "PreRegisteredSubject_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "public"."Subject"("id") ON DELETE CASCADE ON UPDATE CASCADE;
