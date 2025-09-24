// apps/backend/prisma/seeds/seed-core.ts
import { PrismaClient, UiTemplate } from "@prisma/client"; 

const SCHOOL_NAME = "Escuela de transformación empresarial";
const PROGRAM_NAME = "Administración de Empresas";
const GRID_VERSION = "V15";
const TOTAL_SEMESTERS = 9;

const SEM1_SUBJECTS = [
  { name: "Fundamentos de Mercadeo", code: "AED04", credits: 3, semester: 1 },
  { name: "Lógica para Ciencias Administrativas", code: "AEE01", credits: 3, semester: 1 },
  { name: "Fundamentos de Administración", code: "AED01", credits: 2, semester: 1 },
  { name: "Introducción al Pensamiento Lógico", code: "AE009", credits: 2, semester: 1 },
  { name: "Contabilidad Básica", code: "AED02", credits: 2, semester: 1 },
  { name: "Fundamentos de Economía", code: "AED03", credits: 2, semester: 1 },
  { name: "Informática y Convergencia Tecnológica", code: "TI010", credits: 2, semester: 1 },
  { name: "Habilidades Comunicativas", code: "TI008", credits: 2, semester: 1 },
  { name: "Proyecto de Vida", code: "TI004", credits: 2, semester: 1 },
];

const SUBJECT_TEMPLATES: Record<string, UiTemplate> = {
  AED04: 'P1', // Fundamentos de Mercadeo
  AED01: 'P2', // Fundamentos de Administración
  AED02: 'P3', // Contabilidad Básica
  // agrega más códigos cuando quieras
};

export async function seedCore(prisma: PrismaClient) {
  console.log("🏫 Asegurando escuela/programa...");

  // ---------- SCHOOL ----------
  let school = await prisma.school.findFirst({ where: { name: SCHOOL_NAME } });
  if (!school) {
    school = await prisma.school.create({ data: { name: SCHOOL_NAME } });
  }

  // ---------- PROGRAM ----------
  let program = await prisma.program.findFirst({
    where: { name: PROGRAM_NAME, schoolId: school.id },
  });
  if (!program) {
    program = await prisma.program.create({
      data: {
        name: PROGRAM_NAME,
        schoolId: school.id,
        gridVersion: GRID_VERSION,
        totalSemesters: TOTAL_SEMESTERS,
      },
    });
  } else {
    program = await prisma.program.update({
      where: { id: program.id },
      data: {
        gridVersion: GRID_VERSION,
        totalSemesters: TOTAL_SEMESTERS,
      },
    });
  }

  // ---------- SUBJECTS ----------
  for (const s of SEM1_SUBJECTS) {
    const existing = await prisma.subject.findFirst({
      where: { programId: program.id, code: s.code },
    });

    const uiTemplate = SUBJECT_TEMPLATES[s.code] ?? 'P1';

    if (existing) {
      await prisma.subject.update({
        where: { id: existing.id },
        data: {
          name: s.name,
          credits: s.credits,
          semester: s.semester,
          gridVersion: GRID_VERSION,
          uiTemplate,
        },
      });
    } else {
      await prisma.subject.create({
        data: {
          ...s,
          programId: program.id,
          gridVersion: GRID_VERSION,
          uiTemplate,
        },
      });
    }
  }

  console.log("✅ Core listo.");
}
