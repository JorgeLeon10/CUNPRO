// scripts/peek.ts
import { PrismaClient } from "@prisma/client";
(async () => {
  const p = new PrismaClient();
  const q = await p.question.findFirst({
    where: { text: { startsWith: "El Circuito", mode: "insensitive" } },
    select: {
      text: true, type: true, block: true, options: true, answer: true,
      subject: { select: { code: true } }
    }
  });
  console.dir(q, { depth: null });
  await p.$disconnect();
})();
