// prisma/seeds/seed-core.ts
import { PrismaClient, Role, Prisma } from '@prisma/client';
// @ts-ignore
import * as bcrypt from 'bcryptjs';

const SCHOOL_NAME = 'Escuela de transformación empresarial';
const PROGRAM_NAME = 'Administración de Empresas';
const GRID_VERSION = 'V15';
const TOTAL_SEMESTERS = 9;

const SEM1_SUBJECTS = [
  { name: 'Fundamentos de Mercadeo', code: 'AED04', credits: 3, semester: 1 },
  { name: 'Lógica para Ciencias Administrativas', code: 'AEE01', credits: 3, semester: 1 },
  { name: 'Fundamentos de Administración', code: 'AED01', credits: 2, semester: 1 },
  { name: 'Introducción al Pensamiento Lógico', code: 'AE009', credits: 2, semester: 1 },
  { name: 'Contabilidad Básica', code: 'AED02', credits: 2, semester: 1 },
  { name: 'Fundamentos de Economía', code: 'AED03', credits: 2, semester: 1 },
  { name: 'Informática y Convergencia Tecnológica', code: 'TI010', credits: 2, semester: 1 },
  { name: 'Habilidades Comunicativas', code: 'TI008', credits: 2, semester: 1 },
  { name: 'Proyecto de Vida', code: 'TI004', credits: 2, semester: 1 },
];

export async function seedCore(prisma: PrismaClient) {
  console.log('🏫 Asegurando escuela/programa...');

  const school = await prisma.school.upsert({
    where: { name: SCHOOL_NAME },
    update: {},
    create: { name: SCHOOL_NAME },
  });

  const program = await prisma.program.upsert({
    where: { name: PROGRAM_NAME },
    update: { gridVersion: GRID_VERSION, totalSemesters: TOTAL_SEMESTERS },
    create: {
      name: PROGRAM_NAME,
      schoolId: school.id,
      gridVersion: GRID_VERSION,
      totalSemesters: TOTAL_SEMESTERS,
    },
  });

  console.log('📚 Asegurando materias del semestre 1...');
  for (const subjectData of SEM1_SUBJECTS) {
    const where: Prisma.SubjectWhereUniqueInput = {
      programId_code: { programId: program.id, code: subjectData.code },
    };

    await prisma.subject.upsert({
      where,
      update: {
        name: subjectData.name,
        credits: subjectData.credits,
        semester: subjectData.semester,
        gridVersion: GRID_VERSION,
      },
      create: {
        ...subjectData,
        programId: program.id,
        gridVersion: GRID_VERSION,
      },
    });
  }

  console.log('👤 Asegurando usuarios de demostración...');
  const passAdmin = await bcrypt.hash('admin123', 10);
  await prisma.preRegistered.upsert({
    where: { email: 'admin@cun.edu.co' },
    update: {},
    create: {
      email: 'admin@cun.edu.co',
      password: passAdmin,
      role: Role.ADMIN,
      schoolId: school.id,
      name: 'Admin',
      lastName: 'Demo',
    },
  });

  const passStudent = await bcrypt.hash('student123', 10);
  await prisma.preRegistered.upsert({
    where: { email: 'estudiante@cun.edu.co' },
    update: {},
    create: {
      email: 'estudiante@cun.edu.co',
      password: passStudent,
      role: Role.STUDENT,
      programId: program.id,
      semester: 1,
      schoolId: school.id,
      name: 'Estu',
      lastName: 'Demo',
    },
  });

  console.log('✅ Core listo.');
}
