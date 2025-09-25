// prisma/seeds/seed-subjects.ts
import {PrismaClient, UiTemplate} from '@prisma/client';
import { SrvRecord } from 'dns';

<<<<<<< HEAD
console.log("⚡ Cargando seed-subjects.ts");

export async function seedSubjects(prisma: PrismaClient){
  console.log('📚 Seed de subjects (toda la malla)...');

=======
const prisma = new PrismaClient();
>>>>>>> 4bfaa76 (Sebastian camnios con prisma y rama, malla y ciclos!)
const SCHOOL_NAME = "Escuela de transformación empresarial";
const PROGRAM_NAME = "Administración de Empresas"
const GRID_VERSION = "1036";


<<<<<<< HEAD



  //MAPEO DE PLANTILLAS POR MATERIA
=======
//MAPEO DE PLANTILLAS POR MATERIA
>>>>>>> 4bfaa76 (Sebastian camnios con prisma y rama, malla y ciclos!)

const SUBJECT_TEMPLATES: Record<string, UiTemplate> = {
    ADE04: 'P1', // Fundametos Mercadeo
    AED01: 'P2', // Fundamentos de administracion
    AED02: 'P3', // Contabilidad Basica
};

type S = { code: string; name: string; credits: number; semester: number };

const SEM1: S[]=[

  { code: 'AED04', name: 'Fundamentos de Mercadeo', credits: 3, semester: 1 },
  { code: 'AEE01', name: 'Lógica para Ciencias Administrativas', credits: 3, semester: 1 },
  { code: 'AED01', name: 'Fundamentos de Administración', credits: 2, semester: 1 },
  { code: 'AE009', name: 'Introducción al Pensamiento Lógico', credits: 2, semester: 1 },
  { code: 'AED02', name: 'Contabilidad Básica', credits: 2, semester: 1 },
  { code: 'AED03', name: 'Fundamentos de Economía', credits: 2, semester: 1 },
  { code: 'TI010', name: 'Informática y Convergencia Tecnológica', credits: 2, semester: 1 },
  { code: 'TI008', name: 'Habilidades Comunicativas', credits: 2, semester: 1 },
  { code: 'TI004', name: 'Proyecto de Vida', credits: 2, semester: 1 },

];

// Constantes vacias con excel 
// ya lsta para las demas materias por semestre
const SEM2: S[] = [];
const SEM3: S[] = [];
const SEM4: S[] = [];
const SEM5: S[] = [];
const SEM6: S[] = [];
const SEM7: S[] = [];
const SEM8: S[] = [];
const SEM9: S[] = [];

// Jutar todo los semestres

const ALL_SUBJECTS: S[] = [
    ...SEM1,
    ...SEM2, ...SEM3, ...SEM4,
    ...SEM5, ...SEM6, ...SEM7,
    ...SEM8, ...SEM9,

];
<<<<<<< HEAD
=======

export async function seedSubjects(prisma: PrismaClient){
  console.log('📚 Seed de subjects (toda la malla)...');

>>>>>>> 4bfaa76 (Sebastian camnios con prisma y rama, malla y ciclos!)
// Funcion de busqueda de escuaela y programas

const school = await prisma.school.findFirst({where: { name: SCHOOL_NAME}});
if (!school) throw new Error(`School "${SCHOOL_NAME}" no existe (corre seed-core primero).`);

  const program = await prisma.program.findFirst({
    where: { name: PROGRAM_NAME, schoolId: school.id },
  });
  if (!program) throw new Error(`Program "${PROGRAM_NAME}" no existe (corre seed-core primero).`);

  for (const s of ALL_SUBJECTS) {
    const existing = await prisma.subject.findFirst({
      where: { programId: program.id, code: s.code },
      select: { id: true },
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
          code: s.code,
          name: s.name,
          credits: s.credits,
          semester: s.semester,
          gridVersion: GRID_VERSION,
          uiTemplate,
          programId: program.id,
        },
      });
    }
  }

  console.log(`✅ Subjects listos. Total procesados: ${ALL_SUBJECTS.length}`);
}