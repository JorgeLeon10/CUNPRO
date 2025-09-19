-- AlterTable
ALTER TABLE "public"."Attempt" ADD COLUMN     "currentIndex" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "questionOrder" JSONB;
