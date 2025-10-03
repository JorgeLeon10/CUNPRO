// prisma/seeds/index.ts
import { PrismaClient } from '@prisma/client';
import { seedUsers } from '../../prisma/seeds/seed-users';
import { seedSubjects } from '../seeds/seed-subjects';           // <- el que crea materias
import { seedCycles } from '../seeds/seed-cycles';               // <- ciclos
import { seedQuestions } from '../../prisma/seeds/seed-questions'; // <- PREGUNTAS

const prisma = new PrismaClient();

async function main() {
  console.log('🚀 Running seeds...');
  await seedSubjects(prisma);  // crea/actualiza Subjects
  await seedCycles(prisma);    // relaciones SubjectCycle
  await seedUsers(prisma);     // usuarios demo
  await seedQuestions(prisma); // ⬅️ IMPORTANTE: inserta preguntas
  console.log('✅ All seeds done');
}

main().finally(async () => prisma.$disconnect());
