// apps/backend/prisma/seeds/seed-core.ts
import { PrismaClient, UiTemplate } from "@prisma/client"; 

const SCHOOL_NAME = "Escuela de transformación empresarial";
const PROGRAM_NAME = "Administración de Empresas";
const GRID_VERSION = "1036";
const TOTAL_SEMESTERS = 9;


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
  console.log("✅ Core listo.");
}
