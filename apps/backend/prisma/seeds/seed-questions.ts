// apps/backend/prisma/seeds/seed-questions.ts
import { PrismaClient } from "@prisma/client";
import { questionsBySubjectCode } from "../../prisma/seed-data/questions.data";

export async function seedQuestions(prisma: PrismaClient) {
  console.log("🧩 Sembrando preguntas por materia...");

  for (const [subjectCode, questions] of Object.entries(questionsBySubjectCode)) {
    const subject = await prisma.subject.findFirst({ where: { code: subjectCode } });
    if (!subject) {
      console.warn(`⚠️  Subject con code=${subjectCode} no existe; omito sus preguntas.`);
      continue;
    }

    for (const q of questions) {
      await prisma.question.upsert({
        where: {
          subjectId_block_text: { subjectId: subject.id, block: q.block!, text: q.text },
        },
        update: {
          type: q.type!,
          options: q.options ?? undefined,
          answer: q.answer,
        },
        create: {
          subjectId: subject.id,
          text: q.text,
          type: q.type!,
          block: q.block!,
          options: q.options ?? undefined,
          answer: q.answer,
        },
      });
    }
  }
  
  console.log("✅ Preguntas listas.");
}


