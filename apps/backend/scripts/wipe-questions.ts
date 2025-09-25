import { PrismaClient } from "@prisma/client";
(async () => {
  const p = new PrismaClient();
  await p.question.deleteMany();
  await p.$disconnect();
})();