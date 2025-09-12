-- CreateIndex
CREATE INDEX "Question_subjectId_block_idx" ON "public"."Question"("subjectId", "block");

-- CreateIndex
CREATE INDEX "Question_type_idx" ON "public"."Question"("type");
