import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { questionsBySubjectCode } from './seed-data/questions.data'; // ✨ 1. IMPORTAMOS LOS DATOS
import { Prisma } from '@prisma/client';

const prisma = new PrismaClient();

// ---------- Datos base ----------
const SCHOOL_NAME = 'Escuela de transformación empresarial';
const PROGRAM_NAME = 'Administración de Empresas';
const GRID_VERSION = 'V15';
const TOTAL_SEMESTERS = 9;

// Materias Semestre 1
const SEM1_SUBJECTS = [
  { name: 'Fundamentos de Mercadeo', code: 'AED04', credits: 3, semester: 1 },
  {
    name: 'Lógica para Ciencias Administrativas',
    code: 'AEE01',
    credits: 3,
    semester: 1,
  },
  {
    name: 'Fundamentos de Administración',
    code: 'AED01',
    credits: 2,
    semester: 1,
  },
  // NOTA: Había un código duplicado 'AEE01' en tu original, lo ajusté a 'AE009' como estaba en la lista.
  // Si 'Lógica...' tiene dos versiones, asegúrate que los códigos sean únicos.
  {
    name: 'Introducción al Pensamiento Lógico',
    code: 'AE009',
    credits: 2,
    semester: 1,
  },
  { name: 'Contabilidad Básica', code: 'AED02', credits: 2, semester: 1 },
  { name: 'Fundamentos de Economía', code: 'AED03', credits: 2, semester: 1 },
  {
    name: 'Informática y Convergencia Tecnológica',
    code: 'TI010',
    credits: 2,
    semester: 1,
  },
  { name: 'Habilidades Comunicativas', code: 'TI008', credits: 2, semester: 1 },
  { name: 'Proyecto de Vida', code: 'TI004', credits: 2, semester: 1 },
];

// ❌ 2. ELIMINAMOS LAS FUNCIONES buildQuestionsForSubject, getDistributionForCredits, y spreadCountsEvenly.
// ¡Ya no son necesarias aquí!

async function main() {
  console.log('🌱 Empezando el proceso de sembrado...');

  // 1) Escuela
  const school = await prisma.school.upsert({
    where: { name: SCHOOL_NAME },
    update: {},
    create: { name: SCHOOL_NAME },
  });
  console.log(`🏫 Escuela "${school.name}" asegurada.`);

  // 2) Programa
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
  console.log(`🎓 Programa "${program.name}" asegurado.`);

  console.log('📚 Asegurando materias del semestre 1...');
  for (const subjectData of SEM1_SUBJECTS) {
    // Tipamos explícitamente el where para que use el índice compuesto
    const where: Prisma.SubjectWhereUniqueInput = {
      programId_code: {
        programId: program.id,
        code: subjectData.code, // code es string (NOT NULL en el schema)
      },
    };

    await prisma.subject.upsert({
      where,
      update: {
        name: subjectData.name,
        credits: subjectData.credits,
        semester: subjectData.semester,
        // si quieres también actualizar gridVersion por materia, agrégalo aquí
        // gridVersion: GRID_VERSION,
      },
      create: {
        ...subjectData,
        programId: program.id,
        // gridVersion: GRID_VERSION, // opcional por materia
      },
    });
  }
  console.log('✅ Materias del semestre 1 listas.');

  const sem1Subjects = await prisma.subject.findMany({
    where: { programId: program.id, semester: 1 },
  });

  // ✨ 4. NUEVA LÓGICA PARA SEMBRAR PREGUNTAS DESDE EL ARCHIVO EXTERNO
  console.log('❓ Sembrando preguntas desde el archivo de datos...');
  for (const subject of sem1Subjects) {
    // Buscamos si hay preguntas para esta materia usando su código
    if (subject.code && questionsBySubjectCode[subject.code]) {
      const questionsForThisSubject = questionsBySubjectCode[subject.code];

      // Mapeamos las preguntas para añadir el ID de la materia
      const dataToCreate = questionsForThisSubject.map((question) => ({
        ...question,
        subjectId: subject.id,
      }));

      if (dataToCreate.length > 0) {
        await prisma.question.createMany({
          data: dataToCreate,
          skipDuplicates: true, // Usamos la misma estrategia segura
        });
        console.log(
          `   -> ${dataToCreate.length} preguntas creadas para "${subject.name}"`,
        );
      }
    } else {
      console.log(
        `   -> 🟡 No se encontraron preguntas para "${subject.name}" (código: ${subject.code}). Saltando.`,
      );
    }
  }

  // 5) Usuarios preregistrados (sin cambios aquí)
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
  console.log('✅ Sembrado completado exitosamente.');
}

main()
  .catch((e) => {
    console.error('❌ Error durante el sembrado:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
