// apps/backend/prisma/seeds/seed-questions.ts
import { PrismaClient } from '@prisma/client';
import { questionsBySubjectCode } from '../seed-data/questions.data';

export async function seedQuestions(prisma: PrismaClient) {
  console.log('❓ Sembrando preguntas...');

  const subjects = await prisma.subject.findMany();

  for (const subject of subjects) {
    const payload = subject.code ? questionsBySubjectCode[subject.code] : undefined;

    if (!payload || payload.length === 0) {
      console.log(`   -> 🟡 Sin preguntas para "${subject.name}" (${subject.code}).`);
      continue;
    }

    const dataToCreate = payload.map((q) => ({ ...q, subjectId: subject.id }));

    await prisma.$transaction(async (tx) => {
      // 👇 BORRA TODO LO DE ESA MATERIA
      await tx.question.deleteMany({ where: { subjectId: subject.id } });
      // 👇 CREA EXACTO LO QUE DECLARAS
      await tx.question.createMany({ data: dataToCreate });
    });

    console.log(`   -> ✅ ${dataToCreate.length} preguntas aseguradas para "${subject.name}".`);
  }
}
