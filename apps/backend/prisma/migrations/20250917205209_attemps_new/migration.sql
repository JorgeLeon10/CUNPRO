-- AlterTable
ALTER TABLE "public"."Attempt" ADD COLUMN     "correctCount" INTEGER NOT NULL DEFAULT 0;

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

-- AddForeignKey
ALTER TABLE "public"."AttemptItem" ADD CONSTRAINT "AttemptItem_attemptId_fkey" FOREIGN KEY ("attemptId") REFERENCES "public"."Attempt"("id") ON DELETE CASCADE ON UPDATE CASCADE;
