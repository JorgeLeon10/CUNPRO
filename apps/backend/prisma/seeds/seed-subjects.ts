// prisma/seeds/seed-subjects.ts
import { PrismaClient, UiTemplate } from '@prisma/client';

const prisma = new PrismaClient();

// Debe coincidir EXACTO con lo que crea seed-core
const SCHOOL_NAME = 'Transformación Empresarial';
const PROGRAM_NAME = 'Administración de Empresas';
const GRID_VERSION = '1036';

// MAPEO DE PLANTILLAS POR MATERIA (usa el enum, no strings)
const SUBJECT_TEMPLATES: Record<string, UiTemplate> = {
  // S1
  'AED04-1': UiTemplate.P1, // Fundamentos Mercadeo
  'AED01-1': UiTemplate.P2, // Fundamentos de administración
  'AED02-1': UiTemplate.P3, // Contabilidad Básica
  'AE001-1': UiTemplate.P1,
  'AE009-1': UiTemplate.P2,
  'AED03-1': UiTemplate.P3,
  'TI010-1': UiTemplate.P1,
  'TI008-1': UiTemplate.P2,
  'TI004-1': UiTemplate.P3,

  // S2
  'AED05-2': UiTemplate.P1,
  'AED06-2': UiTemplate.P2,
  '61253-2': UiTemplate.P3,
  'AED08-2': UiTemplate.P1,
  'AED09-2': UiTemplate.P2,
  'AE002-2': UiTemplate.P3,
  'AEE01-2': UiTemplate.P1,

  // S3
  'AED11-3': UiTemplate.P1,
  'AED10-3': UiTemplate.P2,
  'AED12-3': UiTemplate.P3,
  'EL013-3': UiTemplate.P1,
  'AEE04A-3': UiTemplate.P2,
  'AEE04B-3': UiTemplate.P3,
  'AEP01-3': UiTemplate.P1,

  // S4
  'AED15-4': UiTemplate.P1,
  'AED16-4': UiTemplate.P2,
  'AED17-4': UiTemplate.P3,
  'TI005-4': UiTemplate.P1,
  'TI011-4': UiTemplate.P2,
  '56950-4': UiTemplate.P3,

  // S5
  'AED23-5': UiTemplate.P1,
  'AED18-5': UiTemplate.P2,
  'EL014-5': UiTemplate.P3,
  'EL015-5': UiTemplate.P1,
  'EL017-5': UiTemplate.P2,
  'AEP02-5': UiTemplate.P3,

  // S6
  'AED22-6': UiTemplate.P1,
  'AE004-6': UiTemplate.P2,
  'AED23B-6': UiTemplate.P3,
  'AED24-6': UiTemplate.P1,
  '61154-6': UiTemplate.P2,
  'AE006-6': UiTemplate.P3,
  'AED25-6': UiTemplate.P1,

  // S7
  'AED15-7': UiTemplate.P1,
  'AE008-7': UiTemplate.P2,
  '61153-7': UiTemplate.P3,
  'AED27-7': UiTemplate.P1,
  'AED28-7': UiTemplate.P2,
  'AE010-7': UiTemplate.P3,
  'AED29-7': UiTemplate.P1,
  'EL017-7': UiTemplate.P2,

  // S8
  'AED30-8': UiTemplate.P1,
  'AED31-8': UiTemplate.P2,
  'AED32-8': UiTemplate.P3,
  'AED33-8': UiTemplate.P1,

  // S9
  'TI012-9': UiTemplate.P1,
  'AED36-9': UiTemplate.P2,
  'AED37-9': UiTemplate.P3,
  'AED38-9': UiTemplate.P1,
  'AED39-9': UiTemplate.P2,
  'AED40-9': UiTemplate.P3,
  'EL052-9': UiTemplate.P1,
};

type S = { code: string; name: string; credits: number; semester: number };

const SEM1: S[] = [
  { code: 'AED04', name: 'Fundamentos de Mercadeo', credits: 3, semester: 1 },
  {
    code: 'AE001',
    name: 'Lógica para Ciencias Administrativas',
    credits: 3,
    semester: 1,
  },
  {
    code: 'AED01',
    name: 'Fundamentos de Administración',
    credits: 2,
    semester: 1,
  },
  {
    code: 'AE009',
    name: 'Introducción al Pensamiento Lógico',
    credits: 2,
    semester: 1,
  },
  { code: 'AED02', name: 'Contabilidad Básica', credits: 2, semester: 1 },
  { code: 'AED03', name: 'Fundamentos de Economía', credits: 2, semester: 1 },
  {
    code: 'TI010',
    name: 'Informática y Convergencia Tecnológica',
    credits: 2,
    semester: 1,
  },
  { code: 'TI008', name: 'Habilidades Comunicativas', credits: 2, semester: 1 },
  { code: 'TI004', name: 'Proyecto de Vida', credits: 2, semester: 1 },
];

const SEM2: S[] = [
  { code: 'AED05', name: 'Proceso administrativo', credits: 3, semester: 2 },
  {
    code: 'AED06',
    name: 'Tecnologías Aplicadas a la Administración',
    credits: 2,
    semester: 2,
  },
  { code: '61253', name: 'Costos y Presupuesto', credits: 3, semester: 2 },
  { code: 'AED08', name: 'Gestión por Procesos', credits: 2, semester: 2 },
  { code: 'AED09', name: 'Derecho Laboral', credits: 2, semester: 2 },
  {
    code: 'AE002',
    name: 'Estadística Descriptiva para Ciencias Administrativas',
    credits: 2,
    semester: 2,
  },
  {
    code: 'AEE01',
    name: 'Electiva Complementaria 1-Coworking',
    credits: 2,
    semester: 2,
  },
];

const SEM3: S[] = [
  {
    code: 'AED11',
    name: 'Procesos de la producción y operaciones',
    credits: 3,
    semester: 3,
  },
  { code: 'AED10', name: 'Legislación Comercial', credits: 2, semester: 3 },
  { code: 'AED12', name: 'Proceso de capital humano', credits: 2, semester: 3 },
  {
    code: 'EL013',
    name: 'Electiva de Profundización 1 - Branding',
    credits: 2,
    semester: 3,
  },
  {
    code: 'AEE04A',
    name: 'Electiva de Profundización 1 - Técnicas para Presentación de Entrevistas (Opción 1)',
    credits: 2,
    semester: 3,
  },
  {
    code: 'AEE04B',
    name: 'Electiva de Énfasis 1 - Técnica para Presentación de Entrevistas (Opción 2)',
    credits: 2,
    semester: 3,
  },
  {
    code: 'AEP01',
    name: 'Estadística Inferencial (Propedéutica)',
    credits: 2,
    semester: 3,
  },
];

const SEM4: S[] = [
  { code: 'AED15', name: 'Planeación Estratégica', credits: 3, semester: 4 },
  { code: 'AED16', name: 'Investigación de Mercados', credits: 3, semester: 4 },
  { code: 'AED17', name: 'Gestión de Capital Humano', credits: 2, semester: 4 },
  { code: 'TI005', name: 'Formación Ciudadana', credits: 2, semester: 4 },
  { code: 'TI011', name: 'Razonamiento Cuantitativo', credits: 2, semester: 4 },
  {
    code: '56950',
    name: 'Electiva Complementaria 2 - Pensamiento Latinoamericano',
    credits: 2,
    semester: 4,
  },
];

const SEM5: S[] = [
  {
    code: 'AED23',
    name: 'Administración de la Producción y Operaciones',
    credits: 3,
    semester: 5,
  },
  { code: 'AED18', name: 'Control Administrativo', credits: 3, semester: 5 },
  {
    code: 'EL014',
    name: 'Electiva de Profundización 2 - Marca Personal',
    credits: 2,
    semester: 5,
  },
  {
    code: 'EL015',
    name: 'Electiva de Profundización 2 - Seis Sigma',
    credits: 2,
    semester: 5,
  },
  {
    code: 'EL017',
    name: 'Electiva Profundización II - Branding',
    credits: 2,
    semester: 5,
  },
  {
    code: 'AEP02',
    name: 'Matemática Financiera (Propedéutica)',
    credits: 2,
    semester: 5,
  },
];

const SEM6: S[] = [
  {
    code: 'AED22',
    name: 'Innovación y Modelos Gerenciales',
    credits: 3,
    semester: 6,
  },
  {
    code: 'AE004',
    name: 'Plan de Negocio para Ciencias Administrativas',
    credits: 2,
    semester: 6,
  },
  { code: 'AED23B', name: 'Administración Pública', credits: 2, semester: 6 },
  {
    code: 'AED24',
    name: 'Legislación Tributaria y Aduanera',
    credits: 2,
    semester: 6,
  },
  { code: '61154', name: 'Microeconomía', credits: 2, semester: 6 },
  {
    code: 'AE006',
    name: 'Álgebra Lineal para Ciencias Administrativas',
    credits: 2,
    semester: 6,
  },
  {
    code: 'AED25',
    name: 'Gestión de la Calidad / Gestión de Calidad',
    credits: 2,
    semester: 6,
  },
];

const SEM7: S[] = [
  { code: 'AED15', name: 'Planeación Prospectiva', credits: 3, semester: 7 },
  {
    code: 'AE008',
    name: 'Plan de Negocio Aplicado para Ciencias Administrativas',
    credits: 3,
    semester: 7,
  },
  { code: '61153', name: 'Macroeconomía', credits: 3, semester: 7 },
  { code: 'AED27', name: 'Visión Financiera', credits: 3, semester: 7 },
  {
    code: 'AED28',
    name: 'Redes Empresariales y Asociaciones',
    credits: 3,
    semester: 7,
  },
  {
    code: 'AE010',
    name: 'Investigación de Operaciones',
    credits: 3,
    semester: 7,
  },
  { code: 'AED29', name: 'Habilidades Gerenciales', credits: 3, semester: 7 },
  {
    code: 'EL017',
    name: 'Electiva Complementaria 3 - Marketing Digital',
    credits: 3,
    semester: 7,
  },
];

const SEM8: S[] = [
  {
    code: 'AED30',
    name: 'Responsabilidad Social Empresarial',
    credits: 3,
    semester: 8,
  },
  { code: 'AED31', name: 'Gestión Logística', credits: 3, semester: 8 },
  { code: 'AED32', name: 'Juego Gerencial', credits: 3, semester: 8 },
  {
    code: 'AED33',
    name: 'Sistemas de Información Gerencial',
    credits: 3,
    semester: 8,
  },
];

const SEM9: S[] = [
  { code: 'TI012', name: 'Ética del administrador', credits: 3, semester: 9 },
  {
    code: 'AED36',
    name: 'Formulación y Evaluación de Proyectos',
    credits: 2,
    semester: 9,
  },
  { code: 'AED37', name: 'Gerencia de Mercadeo', credits: 3, semester: 9 },
  {
    code: 'AED38',
    name: 'Gerencia de la Producción y Operaciones',
    credits: 2,
    semester: 9,
  },
  { code: 'AED39', name: 'Gestión Ambiental', credits: 2, semester: 9 },
  {
    code: 'AED40',
    name: 'Gerencia del capital intelectual',
    credits: 2,
    semester: 9,
  },
  {
    code: 'EL052',
    name: 'Electiva de Profundización 3 - Networking',
    credits: 2,
    semester: 9,
  },
];

const ALL_SUBJECTS: S[] = [
  ...SEM1,
  ...SEM2,
  ...SEM3,
  ...SEM4,
  ...SEM5,
  ...SEM6,
  ...SEM7,
  ...SEM8,
  ...SEM9,
];

export async function seedSubjects(prismaClient?: PrismaClient) {
  const p = prismaClient ?? prisma;
  console.log('📚 Seed de subjects (toda la malla)...');

  // School por nombre único (findUnique es más preciso si tienes @unique)
  const school = await p.school.findUnique({ where: { name: SCHOOL_NAME } });
  if (!school)
    throw new Error(
      `School "${SCHOOL_NAME}" no existe (corre seed-core primero).`,
    );

  // Program por unique compuesto (schoolId + name)
  const program = await p.program.findUnique({
    where: { schoolId_name: { schoolId: school.id, name: PROGRAM_NAME } },
    select: { id: true },
  });
  if (!program)
    throw new Error(
      `Program "${PROGRAM_NAME}" no existe en "${SCHOOL_NAME}" (corre seed-core primero).`,
    );

  // Upsert por índice único @@unique([programId, code, semester])
  for (const s of ALL_SUBJECTS) {
    const key = `${s.code}-${s.semester}`;
    const uiTemplate = SUBJECT_TEMPLATES[key] ?? UiTemplate.P1;

    await p.subject.upsert({
      where: {
        programId_code_semester: {
          programId: program.id,
          code: s.code,
          semester: s.semester,
        },
      },
      update: {
        name: s.name,
        credits: s.credits,
        semester: s.semester,
        gridVersion: GRID_VERSION,
        uiTemplate,
      },
      create: {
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

  console.log(`✅ Subjects listos. Total procesados: ${ALL_SUBJECTS.length}`);
}
