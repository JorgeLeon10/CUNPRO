// prisma/seed.ts
import { PrismaClient } from "@prisma/client";
import { seedCore } from "./seeds/seed-core";
import { seedQuestions} from "./seeds/seed-questions";
import { seedUsers } from "./seeds/seed-users";
import { seedCycles } from "./seeds/seed-cycles";
import { seedSubjects } from "./seeds/seed-subjects";

const prisma = new PrismaClient();

 export async function main() {
  console.log("🌱 Iniciando seed...");
  
  
  // corre el core (escuela, programa, materias, preregistered)
  await seedCore(prisma);
  await seedQuestions(prisma);
  await seedSubjects(prisma);
  await seedCycles(prisma);
  await seedUsers(prisma)
  //  corre los usuarios directos en tabla User
  

  console.log("✅ Seed completo.");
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
