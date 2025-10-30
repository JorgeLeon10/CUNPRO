// prisma/seed.ts
import { PrismaClient } from '@prisma/client';
import { seedCore } from './seeds/seed-core';
import { seedSubjects } from './seeds/seed-subjects';
import { seedQuestions } from './seeds/seed-questions';
import { seedCycles } from './seeds/seed-cycles';
import { seedUsers } from './seeds/seed-users';

const prisma = new PrismaClient();

export async function main() {
  console.log('🌱 Iniciando seed...');
  await seedCore(prisma); // 1) Schools + Programs
  await seedSubjects(prisma); // 2) Subjects (malla)
  await seedQuestions(prisma); // 3) Questions (desde CSV / keys) → ya existen Subjects
  await seedCycles(prisma); // 4) SubjectCycle (depende de Subjects)
  await seedUsers(prisma); // 5) Users (depende de School/Program)
  console.log('✅ Seed completo.');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
