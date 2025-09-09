//seed.cjs
const path = require('path');
const fs = require('fs');

const prismaEnv = path.join(__dirname, '.env');
if (fs.existsSync(prismaEnv)) require('dotenv').config({ path: prismaEnv });

const backendEnv = path.join(__dirname, '..', '.env');
if (fs.existsSync(backendEnv)) require('dotenv').config({ path: backendEnv });

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  // 1) School
  const school = await prisma.school.upsert({
    where: { name: 'Escuela de transformación empresarial' },
    update: {},
    create: { name: 'Escuela de transformación empresarial' },
  });

  // 2) Program
  const program = await prisma.program.upsert({
    where: { name: 'Administración de Empresas' },
    update: {
      gridVersion: 'V15',
      totalSemesters: 9,
      school: { connect: { id: school.id } },
    },
    create: {
      name: 'Administración de Empresas',
      schoolId: school.id,
      gridVersion: 'V15',
      totalSemesters: 9,
    },
  });

  // 3) Subjects (semestre 2 demo)
  await prisma.subject.createMany({
    data: [
      {
        name: 'Procesos administrativos',
        code: 'AED05',
        credits: 3,
        semester: 2,
        programId: program.id,
      },
      {
        name: 'Tecnologías aplicadas a la administración',
        code: 'AED06',
        credits: 2,
        semester: 2,
        programId: program.id,
      },
      {
        name: 'Matemáticas financieras I',
        code: 'AED07',
        credits: 3,
        semester: 2,
        programId: program.id,
      },
    ],
    skipDuplicates: true,
  });

  // 4) Questions acorde al nuevo esquema
  const subjects = await prisma.subject.findMany({
    where: { programId: program.id, semester: 2 },
  });

  for (const s of subjects) {
    await prisma.question.createMany({
      data: [
        {
          text: `Pregunta 1 de ${s.name}`,
          type: 'MULTIPLE_CHOICE', // Debe coincidir con tu enum en schema.prisma
          block: 1,
          options: {
            a: 'Opción A',
            b: 'Opción B',
            c: 'Opción C',
            d: 'Opción D',
          }, // JSON
          answer: 'a',
          subjectId: s.id,
        },
        {
          text: `Pregunta 2 de ${s.name}`,
          type: 'MULTIPLE_CHOICE',
          block: 1,
          options: {
            a: 'Opción A',
            b: 'Opción B',
            c: 'Opción C',
            d: 'Opción D',
          },
          answer: 'b',
          subjectId: s.id,
        },
        {
          text: `Caso práctico de ${s.name}`,
          type: 'CASE_STUDY',
          block: 2,
          options: null, // si options es Json? en tu schema, null está bien
          answer: 'respuesta libre',
          subjectId: s.id,
        },
      ],
      skipDuplicates: true,
    });
  }

  // 5) Pre-registered (admin y estudiante demo)
  const passAdmin = await bcrypt.hash('admin123', 10);
  await prisma.preRegistered.upsert({
    where: { email: 'admin@cun.edu.co' },
    update: {
      password: passAdmin,
      role: 'ADMIN',
      school: { connect: { id: school.id } },
      name: 'Admin',
      lastName: 'Demo',
    },
    create: {
      email: 'admin@cun.edu.co',
      password: passAdmin,
      role: 'ADMIN',
      schoolId: school.id,
      name: 'Admin',
      lastName: 'Demo',
    },
  });

  const passStudent = await bcrypt.hash('student123', 10);
  await prisma.preRegistered.upsert({
    where: { email: 'laura@cun.edu.co' },
    update: {
      password: passStudent,
      role: 'STUDENT',
      program: { connect: { id: program.id } },
      semester: 2,
      school: { connect: { id: school.id } },
      name: 'Laura',
      lastName: 'Caro',
    },
    create: {
      email: 'laura@cun.edu.co',
      password: passStudent,
      role: 'STUDENT',
      programId: program.id,
      semester: 2,
      schoolId: school.id,
      name: 'Laura',
      lastName: 'Caro',
    },
  });
}

main()
  .then(() => console.log('✅ Seed OK'))
  .catch((e) => {
    console.error('❌ Seed error:\n', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
