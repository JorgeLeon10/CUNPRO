// apps/backend/prisma/seed-data/questions.data.ts
import { Prisma, QuestionType } from '@prisma/client';
export type QuestionSeedData = Omit<Prisma.QuestionCreateManyInput, 'subjectId'>;

// Helpers (déjalos como los tenías)
const mcq = (text: string, block: number, correct: string): QuestionSeedData => ({
  text,
  type: QuestionType.MULTIPLE_CHOICE,
  block,
  options: { a: 'Opción A', b: 'Opción B', c: 'Opción C', d: 'Opción D', correct } as Prisma.InputJsonValue,
  answer: correct,
});
const interactive = (text: string, block: number): QuestionSeedData => ({
  text,
  type: QuestionType.INTERACTIVE,
  block,
  options: { instruction: 'Arrastra los conceptos al lugar correcto' } as Prisma.InputJsonValue,
  answer: 'respuesta interactiva',
});
const caseStudy = (text: string, block: number): QuestionSeedData => ({
  text,
  type: QuestionType.CASE_STUDY,
  block,
  answer: 'respuesta abierta',
});

// Builder para materias de 2 créditos (4 rachas: R1, R2, R1, R2)
const build2C = (label: string): QuestionSeedData[] => {
  const R1 = [
    interactive(`${label} · R1 · Interactiva`, 1),
    mcq(`${label} · R1 · Múltiple #1`, 1, 'a'),
    caseStudy(`${label} · R1 · Caso #1`, 1),
    caseStudy(`${label} · R1 · Caso #2`, 1),
    caseStudy(`${label} · R1 · Caso #3`, 1),
    caseStudy(`${label} · R1 · Caso #4`, 1),
  ];
  const R2 = [
    mcq(`${label} · R2 · Múltiple #1`, 2, 'b'),
    caseStudy(`${label} · R2 · Caso #1`, 2),
    caseStudy(`${label} · R2 · Caso #2`, 2),
    caseStudy(`${label} · R2 · Caso #3`, 2),
    caseStudy(`${label} · R2 · Caso #4`, 2),
    caseStudy(`${label} · R2 · Caso #5`, 2),
  ];
  // R3 = R1 (block=3), R4 = R2 (block=4)
  const R3 = R1.map(q => ({ ...q, block: 3 }));
  const R4 = R2.map(q => ({ ...q, block: 4 }));
  // Ajusta respuestas correctas si quieres variar en R3/R4
  (R3[1] as any).answer = 'c'; (R3[1] as any).options = { a:'Opción A',b:'Opción B',c:'Opción C',d:'Opción D',correct:'c' } as Prisma.InputJsonValue;
  (R4[0] as any).answer = 'd'; (R4[0] as any).options = { a:'Opción A',b:'Opción B',c:'Opción C',d:'Opción D',correct:'d' } as Prisma.InputJsonValue;
  return [...R1, ...R2, ...R3, ...R4];
};
const build3C = (label: string): QuestionSeedData[] => {
  // Alterna A/B como en tu FE: A,B,A,B,A
  const makeA = (block: number) => ([
    interactive(`${label} · R${block} · Interactiva`, block),
    mcq(`${label} · R${block} · Múltiple #1`, block, 'a'),
    caseStudy(`${label} · R${block} · Caso #1`, block),
    caseStudy(`${label} · R${block} · Caso #2`, block),
    caseStudy(`${label} · R${block} · Caso #3`, block),
    caseStudy(`${label} · R${block} · Caso #4`, block),
  ]);

  const makeB = (block: number) => ([
    mcq(`${label} · R${block} · Múltiple #1`, block, 'b'),
    caseStudy(`${label} · R${block} · Caso #1`, block),
    caseStudy(`${label} · R${block} · Caso #2`, block),
    caseStudy(`${label} · R${block} · Caso #3`, block),
    caseStudy(`${label} · R${block} · Caso #4`, block),
    caseStudy(`${label} · R${block} · Caso #5`, block),
  ]);

  return [
    ...makeA(1),
    ...makeB(2),
    ...makeA(3),
    ...makeB(4),
    ...makeA(5),
  ];
};


export const questionsBySubjectCode: Record<string, QuestionSeedData[]> = {
  // Ya tenías estas 3:
  // AED04 (3C, 5 rachas = 30), AEE01 (3C, 5 rachas = 30), AED01 (2C, 4 rachas = 24)
  // (déjalas como las tenías)
  AED04: build3C('Fundamentos de Mercadeo'),                // 3C → 5 rachas
  AEE01: build3C('Lógica para Ciencias Administrativas'),   // 3C → 5 rachas
  AED01: build2C('Fundamentos de Administración'),          // 2C → 4 rachas

  // NUEVAS (todas 2 créditos → 24 cada una):
  AE009: build2C('Introducción al Pensamiento Lógico'),
  AED02: build2C('Contabilidad Básica'),
  AED03: build2C('Fundamentos de Economía'),
  TI010: build2C('Informática y Convergencia Tecnológica'),
  TI008: build2C('Habilidades Comunicativas'),
  TI004: build2C('Proyecto de Vida'),
};
