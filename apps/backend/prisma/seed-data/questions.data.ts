import { Prisma, QuestionType } from '@prisma/client';

// Tipo que usamos para el seed
export type QuestionSeedData = Omit<Prisma.QuestionCreateManyInput, 'subjectId'>;

// Helper para múltiples opciones
const mcq = (text: string, block: number, correct: string): QuestionSeedData => ({
  text,
  type: QuestionType.MULTIPLE_CHOICE,
  block,
  options: { a: 'Opción A', b: 'Opción B', c: 'Opción C', d: 'Opción D', correct } as Prisma.InputJsonValue,
  answer: correct,
});

// Helper para interactiva
const interactive = (text: string, block: number): QuestionSeedData => ({
  text,
  type: QuestionType.INTERACTIVE,
  block,
  options: { instruction: 'Arrastra los conceptos al lugar correcto' } as Prisma.InputJsonValue,
  answer: 'respuesta interactiva',
});

// Helper para case study
const caseStudy = (text: string, block: number): QuestionSeedData => ({
  text,
  type: QuestionType.CASE_STUDY,
  block,
  answer: 'respuesta abierta',
});

export const questionsBySubjectCode: Record<string, QuestionSeedData[]> = {
  // ======================
  // Materia 3 créditos
  // ======================
  AED04: [
    // --- R1
    interactive('Fundamentos de Mercadeo · R1 · Interactiva', 1),
    mcq('Fundamentos de Mercadeo · R1 · Múltiple #1', 1, 'a'),
    caseStudy('Fundamentos de Mercadeo · R1 · Caso #1', 1),
    caseStudy('Fundamentos de Mercadeo · R1 · Caso #2', 1),
    caseStudy('Fundamentos de Mercadeo · R1 · Caso #3', 1),
    caseStudy('Fundamentos de Mercadeo · R1 · Caso #4', 1),

    // --- R2
    mcq('Fundamentos de Mercadeo · R2 · Múltiple #1', 2, 'b'),
    caseStudy('Fundamentos de Mercadeo · R2 · Caso #1', 2),
    caseStudy('Fundamentos de Mercadeo · R2 · Caso #2', 2),
    caseStudy('Fundamentos de Mercadeo · R2 · Caso #3', 2),
    caseStudy('Fundamentos de Mercadeo · R2 · Caso #4', 2),
    caseStudy('Fundamentos de Mercadeo · R2 · Caso #5', 2),

    // --- R3
    interactive('Fundamentos de Mercadeo · R3 · Interactiva', 3),
    mcq('Fundamentos de Mercadeo · R3 · Múltiple #1', 3, 'c'),
    caseStudy('Fundamentos de Mercadeo · R3 · Caso #1', 3),
    caseStudy('Fundamentos de Mercadeo · R3 · Caso #2', 3),
    caseStudy('Fundamentos de Mercadeo · R3 · Caso #3', 3),
    caseStudy('Fundamentos de Mercadeo · R3 · Caso #4', 3),

    // --- R4
    mcq('Fundamentos de Mercadeo · R4 · Múltiple #1', 4, 'd'),
    caseStudy('Fundamentos de Mercadeo · R4 · Caso #1', 4),
    caseStudy('Fundamentos de Mercadeo · R4 · Caso #2', 4),
    caseStudy('Fundamentos de Mercadeo · R4 · Caso #3', 4),
    caseStudy('Fundamentos de Mercadeo · R4 · Caso #4', 4),
    caseStudy('Fundamentos de Mercadeo · R4 · Caso #5', 4),

    // --- R5
    interactive('Fundamentos de Mercadeo · R5 · Interactiva', 5),
    mcq('Fundamentos de Mercadeo · R5 · Múltiple #1', 5, 'a'),
    caseStudy('Fundamentos de Mercadeo · R5 · Caso #1', 5),
    caseStudy('Fundamentos de Mercadeo · R5 · Caso #2', 5),
    caseStudy('Fundamentos de Mercadeo · R5 · Caso #3', 5),
    caseStudy('Fundamentos de Mercadeo · R5 · Caso #4', 5),
  ],

  // ======================
  // Materia 2 créditos
  // ======================
  AED01: [
    // --- R1
    interactive('Fundamentos de Administración · R1 · Interactiva', 1),
    mcq('Fundamentos de Administración · R1 · Múltiple #1', 1, 'a'),
    caseStudy('Fundamentos de Administración · R1 · Caso #1', 1),
    caseStudy('Fundamentos de Administración · R1 · Caso #2', 1),
    caseStudy('Fundamentos de Administración · R1 · Caso #3', 1),
    caseStudy('Fundamentos de Administración · R1 · Caso #4', 1),

    // --- R2
    mcq('Fundamentos de Administración · R2 · Múltiple #1', 2, 'b'),
    caseStudy('Fundamentos de Administración · R2 · Caso #1', 2),
    caseStudy('Fundamentos de Administración · R2 · Caso #2', 2),
    caseStudy('Fundamentos de Administración · R2 · Caso #3', 2),
    caseStudy('Fundamentos de Administración · R2 · Caso #4', 2),
    caseStudy('Fundamentos de Administración · R2 · Caso #5', 2),

    // --- R3
    interactive('Fundamentos de Administración · R3 · Interactiva', 3),
    mcq('Fundamentos de Administración · R3 · Múltiple #1', 3, 'c'),
    caseStudy('Fundamentos de Administración · R3 · Caso #1', 3),
    caseStudy('Fundamentos de Administración · R3 · Caso #2', 3),
    caseStudy('Fundamentos de Administración · R3 · Caso #3', 3),
    caseStudy('Fundamentos de Administración · R3 · Caso #4', 3),

    // --- R4
    mcq('Fundamentos de Administración · R4 · Múltiple #1', 4, 'd'),
    caseStudy('Fundamentos de Administración · R4 · Caso #1', 4),
    caseStudy('Fundamentos de Administración · R4 · Caso #2', 4),
    caseStudy('Fundamentos de Administración · R4 · Caso #3', 4),
    caseStudy('Fundamentos de Administración · R4 · Caso #4', 4),
    caseStudy('Fundamentos de Administración · R4 · Caso #5', 4),
  ],

  // ======================
  // Otra materia 3 créditos
  // ======================
  AEE01: [
    // --- R1
    interactive('Lógica para Ciencias Administrativas · R1 · Interactiva', 1),
    mcq('Lógica para Ciencias Administrativas · R1 · Múltiple #1', 1, 'b'),
    caseStudy('Lógica para Ciencias Administrativas · R1 · Caso #1', 1),
    caseStudy('Lógica para Ciencias Administrativas · R1 · Caso #2', 1),
    caseStudy('Lógica para Ciencias Administrativas · R1 · Caso #3', 1),
    caseStudy('Lógica para Ciencias Administrativas · R1 · Caso #4', 1),

    // --- R2
    mcq('Lógica para Ciencias Administrativas · R2 · Múltiple #1', 2, 'c'),
    caseStudy('Lógica para Ciencias Administrativas · R2 · Caso #1', 2),
    caseStudy('Lógica para Ciencias Administrativas · R2 · Caso #2', 2),
    caseStudy('Lógica para Ciencias Administrativas · R2 · Caso #3', 2),
    caseStudy('Lógica para Ciencias Administrativas · R2 · Caso #4', 2),
    caseStudy('Lógica para Ciencias Administrativas · R2 · Caso #5', 2),

    // --- R3
    interactive('Lógica para Ciencias Administrativas · R3 · Interactiva', 3),
    mcq('Lógica para Ciencias Administrativas · R3 · Múltiple #1', 3, 'a'),
    caseStudy('Lógica para Ciencias Administrativas · R3 · Caso #1', 3),
    caseStudy('Lógica para Ciencias Administrativas · R3 · Caso #2', 3),
    caseStudy('Lógica para Ciencias Administrativas · R3 · Caso #3', 3),
    caseStudy('Lógica para Ciencias Administrativas · R3 · Caso #4', 3),

    // --- R4
    mcq('Lógica para Ciencias Administrativas · R4 · Múltiple #1', 4, 'd'),
    caseStudy('Lógica para Ciencias Administrativas · R4 · Caso #1', 4),
    caseStudy('Lógica para Ciencias Administrativas · R4 · Caso #2', 4),
    caseStudy('Lógica para Ciencias Administrativas · R4 · Caso #3', 4),
    caseStudy('Lógica para Ciencias Administrativas · R4 · Caso #4', 4),
    caseStudy('Lógica para Ciencias Administrativas · R4 · Caso #5', 4),

    // --- R5
    interactive('Lógica para Ciencias Administrativas · R5 · Interactiva', 5),
    mcq('Lógica para Ciencias Administrativas · R5 · Múltiple #1', 5, 'b'),
    caseStudy('Lógica para Ciencias Administrativas · R5 · Caso #1', 5),
    caseStudy('Lógica para Ciencias Administrativas · R5 · Caso #2', 5),
    caseStudy('Lógica para Ciencias Administrativas · R5 · Caso #3', 5),
    caseStudy('Lógica para Ciencias Administrativas · R5 · Caso #4', 5),
  ],
};
