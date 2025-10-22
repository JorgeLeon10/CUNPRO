  //apps/backend/prisma/seeds/seed-questions.ts
 import { PrismaClient } from "@prisma/client";
 import { questionsBySubjectCode } from "../../prisma/seed-data/questions.data";

 const PROGRAM_NAME = "Administración de Empresas";  //ajusta si aplica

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

// apps/backend/prisma/seeds/seed-questions.ts
// import { PrismaClient } from "@prisma/client";
// import { questionsBySubjectCode } from "../../prisma/seed-data/questions.data";

// const PROGRAM_NAME = "Administración de Empresas";

// export async function seedQuestions(prisma: PrismaClient) {
//   console.log("🧩 Sembrando preguntas por materia...");

//   const program = await prisma.program.findFirst({ where: { name: PROGRAM_NAME } });
//   if (!program) throw new Error(`Program "${PROGRAM_NAME}" no existe`);

//   for (const [subjectKey, questions] of Object.entries(questionsBySubjectCode)) {
//     const m = subjectKey.match(/^([A-Z0-9]+)(?:-(\d+))?$/i);
//     const code = m?.[1] ?? subjectKey;
//     const semester = m?.[2] ? Number(m[2]) : 1;

//     const subject = await prisma.subject.findFirst({
//       where: { programId: program.id, code, semester },
//       select: { id: true },
//     });

//     if (!subject) {
//       console.warn(`⚠️ No existe Subject para key=${subjectKey} (code=${code}, semester=${semester})`);
//       continue;
//     }

//     for (const q of questions) {
//       const text = q.text ?? "Pregunta sin texto"; // evita undefined/null
//       const type = q.type!;
//       const block = q.block ?? 1;

//       // Si las opciones vienen en formato JSON (como antes)
//       const optionsRaw = q.options as any;
//       let optionsToCreate: { text: string; isCorrect: boolean }[] = [];

//       if (optionsRaw?.a || optionsRaw?.b || optionsRaw?.c || optionsRaw?.d) {
//         const correctKey = optionsRaw?.correctKey;
//         const choices = ["a", "b", "c", "d"];
//         optionsToCreate = choices
//           .filter((k) => optionsRaw[k])
//           .map((k) => ({
//             text: optionsRaw[k],
//             isCorrect: k === correctKey,
//           }));
//       }

//       // Si es interactiva o case study, adaptamos
//       if (!optionsToCreate.length && Array.isArray(optionsRaw?.choices)) {
//         optionsToCreate = optionsRaw.choices.map((opt: string) => ({
//           text: opt,
//           isCorrect: opt === q.answer,
//         }));
//       }

//       // Finalmente, creamos o actualizamos
//       await prisma.question.upsert({
//         where: {
//           // Si no existe la combinación única, Prisma creará
//           subjectId_block_text: { subjectId: subject.id, block, text },
//         },
//         update: {
//           type,
//           options: {
//             deleteMany: {}, // limpia opciones previas si se actualiza
//             create: optionsToCreate,
//           },
//         },
//         create: {
//           subjectId: subject.id,
//           text,
//           type,
//           block,
//           options: {
//             create: optionsToCreate,
//           },
//         },
//       });
//     }
//   }

//   console.log("✅ Preguntas listas.");
// }
