// prisma/seeds/seed-questions.ts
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

    // Bloques que este seed define para esta materia
    const blocksToReplace = [...new Set(payload.map((q) => q.block))];

    const dataToCreate = payload.map((q) => ({
      ...q,             // text, type, block, options (Json/DbNull), answer
      subjectId: subject.id,
    }));

    await prisma.$transaction(async (tx) => {
      // 🔥 Reemplazo controlado: borra SOLO los bloques que definimos en el payload
      await tx.question.deleteMany({
        where: { subjectId: subject.id, block: { in: blocksToReplace } },
      });

      await tx.question.createMany({
        data: dataToCreate,
        // skipDuplicates: true, // ya no es necesario porque hicimos deleteMany
      });
    });

    // Validación rápida: 6 por block
    const stats = await prisma.question.groupBy({
      by: ['block'],
      where: { subjectId: subject.id, block: { in: blocksToReplace } },
      _count: { _all: true },
    });

    for (const row of stats) {
      if (row._count._all !== 6) {
        console.warn(`   -> ⚠️ subjectId=${subject.id} block=${row.block} tiene ${row._count._all}/6.`);
      }
    }

    console.log(`   -> ✅ ${dataToCreate.length} preguntas aseguradas para "${subject.name}".`);
  }
}
