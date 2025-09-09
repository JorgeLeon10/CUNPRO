// apps/backend/prisma/seed.ts
import { PrismaClient, QuestionType, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';


const prisma = new PrismaClient();


// ---------- Datos base ----------
const SCHOOL_NAME = 'Escuela de transformación empresarial';
const PROGRAM_NAME = 'Administración de Empresas';
const GRID_VERSION = 'V15';
const TOTAL_SEMESTERS = 9;


// Materias Semestre 1 (las que enviaste)
const SEM1_SUBJECTS: Array<{
  name: string;
  code: string;
  credits: number;
  semester: number;
}> = [
  { name: 'Fundamentos de Mercadeo',                code: 'AED04', credits: 3, semester: 1 },
  { name: 'Lógica para Ciencias Administrativas',   code: 'AEE01', credits: 3, semester: 1 },
  { name: 'Fundamentos de Administración',          code: 'AED01', credits: 2, semester: 1 },
  { name: 'Lógica para Ciencias Administrativas',   code: 'AE009', credits: 2, semester: 1 },
  { name: 'Contabilidad Básica',                    code: 'AED02', credits: 2, semester: 1 },
  { name: 'Fundamentos de Economía',                code: 'AED03', credits: 2, semester: 1 },
  { name: 'Informática y Convergencia Tecnológica', code: 'TI010', credits: 2, semester: 1 },
  { name: 'Habilidades Comunicativas',              code: 'TI008', credits: 2, semester: 1 },
  { name: 'Proyecto de Vida',                       code: 'TI004', credits: 2, semester: 1 },
];


// ---------- Utilidades para preguntas ----------
type Distribution = { interactive: number; multiple: number; cases: number; blocks: number };


function getDistributionForCredits(credits: number): Distribution {
  if (credits === 3) {
    // 30 preguntas, 5 bloques de 6
    return { interactive: 3, multiple: 5, cases: 22, blocks: 5 };
  }
  // 2 créditos → 24 preguntas, 4 bloques de 6
  // Opción A (bloques perfectos de 6 c/u):
  return { interactive: 2, multiple: 5, cases: 17, blocks: 4 };


  // Opción B (tu reparto literal 2/4/18 = 24, pero los bloques de 6 quedan menos uniformes):
  // return { interactive: 2, multiple: 4, cases: 18, blocks: 4 };
}


function spreadCountsEvenly(total: number, slots: number): number[] {
  // reparte total lo más parejo posible entre 'slots'
  const base = Math.floor(total / slots);
  let rem = total % slots;
  return Array.from({ length: slots }, (_, i) => base + (i < rem ? 1 : 0));
}


function buildQuestionsForSubject(subjectId: number, subjectName: string, credits: number) {
  const { interactive, multiple, cases, blocks } = getDistributionForCredits(credits);


  // Repartimos por bloque (cada bloque tendrá 6 preguntas)
  const perBlockInteractive = spreadCountsEvenly(interactive, blocks);
  const perBlockMultiple    = spreadCountsEvenly(multiple, blocks);
  const perBlockCases       = spreadCountsEvenly(cases, blocks);


  const data: any[] = [];
  for (let b = 1; b <= blocks; b++) {
    // interactivas
    for (let i = 0; i < perBlockInteractive[b - 1]; i++) {
      data.push({
        text: `[${subjectName}] Interactiva #${i + 1} (Bloque ${b})`,
        type: QuestionType.INTERACTIVE,
        block: b,
        options: { instruction: 'Arrastra/relaciona/ordena elementos (demo)' },
        answer: 'respuesta interactiva',
        subjectId,
      });
    }
    // opción múltiple
    for (let i = 0; i < perBlockMultiple[b - 1]; i++) {
      data.push({
        text: `[${subjectName}] Opción múltiple #${i + 1} (Bloque ${b})`,
        type: QuestionType.MULTIPLE_CHOICE,
        block: b,
        options: { a: 'Opción A', b: 'Opción B', c: 'Opción C', d: 'Opción D' },
        answer: 'a',
        subjectId,
      });
    }
    // casos de estudio
    for (let i = 0; i < perBlockCases[b - 1]; i++) {
      data.push({
        text: `[${subjectName}] Caso de estudio #${i + 1} (Bloque ${b})`,
        type: QuestionType.CASE_STUDY,
        block: b,
        options: null,
        answer: 'respuesta abierta',
        subjectId,
      });
    }
  }
  return data;
}


async function main() {
  // 1) Escuela
  const school = await prisma.school.upsert({
    where: { name: SCHOOL_NAME },
    update: {},
    create: { name: SCHOOL_NAME },
  });


  // 2) Programa
  const program = await prisma.program.upsert({
    where: { name: PROGRAM_NAME },
    update: {
      gridVersion: GRID_VERSION,
      totalSemesters: TOTAL_SEMESTERS,
      school: { connect: { id: school.id } },
    },
    create: {
      name: PROGRAM_NAME,
      schoolId: school.id,
      gridVersion: GRID_VERSION,
      totalSemesters: TOTAL_SEMESTERS,
    },
  });


  // 3) Materias semestre 1
  // Nota: si el par (name, code) puede repetirse, te conviene un @@unique([code]) en el modelo Subject.
  await prisma.subject.createMany({
    data: SEM1_SUBJECTS.map(s => ({
      name: s.name,
      code: s.code,
      credits: s.credits,
      semester: s.semester,
      programId: program.id,
    })),
    skipDuplicates: true,
  });


  const sem1Subjects = await prisma.subject.findMany({
    where: { programId: program.id, semester: 1 },
  });


  // 4) Preguntas por materia (según créditos)
  for (const s of sem1Subjects) {
    const qData = buildQuestionsForSubject(s.id, s.name, s.credits);
    if (qData.length) {
      await prisma.question.createMany({ data: qData, skipDuplicates: true });
    }
  }


  // 5) Usuarios preregistrados (admin + estudiante demo)
  const passAdmin = await bcrypt.hash('admin123', 10);
  await prisma.preRegistered.upsert({
    where: { email: 'admin@cun.edu.co' },
    update: {
      password: passAdmin,
      role: Role.ADMIN,
      schoolId: school.id,
      name: 'Admin', lastName: 'Demo',
    },
    create: {
      email: 'admin@cun.edu.co',
      password: passAdmin,
      role: Role.ADMIN,
      schoolId: school.id,
      name: 'Admin', lastName: 'Demo',
    },
  });


  const passStudent = await bcrypt.hash('student123', 10);
  await prisma.preRegistered.upsert({
    where: { email: 'estudiante@cun.edu.co' },
    update: {
      password: passStudent,
      role: Role.STUDENT,
      programId: program.id,
      semester: 1,
      schoolId: school.id,
      name: 'Estu', lastName: 'Demo',
    },
    create: {
      email: 'estudiante@cun.edu.co',
      password: passStudent,
      role: Role.STUDENT,
      programId: program.id,
      semester: 1,
      schoolId: school.id,
      name: 'Estu', lastName: 'Demo',
    },
  });


  console.log('✅ Seed OK (semestre 1 con preguntas)');
}


main()
  .catch((e) => { console.error('❌ Seed error:\n', e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
