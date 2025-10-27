// apps/backend/prisma/seeds/seed-questions.ts
import { PrismaClient } from "@prisma/client";
import { questionsBySubjectCode } from "../../prisma/seed-data/questions.data";

const PROGRAM_NAME = "Administración de Empresas"; // ajusta si aplica

export async function seedQuestions(prisma: PrismaClient) {
  console.log("🧩 Sembrando preguntas por materia...");

  const program = await prisma.program.findFirst({ where: { name: PROGRAM_NAME } });
  if (!program) throw new Error(`Program "${PROGRAM_NAME}" no existe`);

  for (const [subjectKey, questions] of Object.entries(questionsBySubjectCode)) {
    const m = subjectKey.match(/^([A-Z0-9]+)(?:-(\d+))?$/i);
    const code = m?.[1] ?? subjectKey;
    const semester = m?.[2] ? Number(m[2]) : 1;

    const subject = await prisma.subject.findFirst({
      where: { programId: program.id, code, semester },
      select: { id: true },
    });

    if (!subject) {
      console.warn(`⚠️ No existe Subject para key=${subjectKey} (code=${code}, semester=${semester})`);
      continue;
    }

    for (const q of questions) {
      await prisma.question.upsert({
        where: { subjectId_block_text: { subjectId: subject.id, block: q.block!, text: q.text } },
        update: { type: q.type!, options: q.options ?? undefined, answer: q.answer },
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
