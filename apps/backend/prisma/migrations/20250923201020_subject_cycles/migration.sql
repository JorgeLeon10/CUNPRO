-- CreateTable
CREATE TABLE "public"."SubjectCycle" (
    "id" SERIAL NOT NULL,
    "cycleCode" TEXT NOT NULL,
    "subjectId" INTEGER NOT NULL,

    CONSTRAINT "SubjectCycle_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SubjectCycle_subjectId_cycleCode_key" ON "public"."SubjectCycle"("subjectId", "cycleCode");

-- AddForeignKey
ALTER TABLE "public"."SubjectCycle" ADD CONSTRAINT "SubjectCycle_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "public"."Subject"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
