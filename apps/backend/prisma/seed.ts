// prisma/seed.ts
import { PrismaClient } from '@prisma/client';
import { seedCore } from './seeds/seed-core';
import { seedQuestions } from './seeds/seed-questions';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed...');
  await seedCore(prisma);
  await seedQuestions(prisma);
  console.log('✅ Seed completo.');
}

main()
  .catch((e) => {
    console.error('❌ Error en seed:', e);
    process.exit(1);
  })
  .finally(async () => prisma.$disconnect());
