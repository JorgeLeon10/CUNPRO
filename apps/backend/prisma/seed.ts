// prisma/seed.ts
import { PrismaClient } from "@prisma/client";
import { seedCore } from "./seeds/seed-core";
import { seedUsers } from "./seeds/seed-users"; // 👈 importa tu nuevo seed

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Iniciando seed...");

  // ⚡ Primero corre el core (escuela, programa, materias, preregistered)
  await seedCore(prisma);

  // ⚡ Luego corre los usuarios directos en tabla User
  await seedUsers();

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
