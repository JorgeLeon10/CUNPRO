// src/types/backend.d.ts
export type QuestionTypeBE = "MULTIPLE_CHOICE" | "INTERACTIVE" | "CASE_STUDY";

export type QuestionBE = {
  id: number;
  text: string;
  type: QuestionTypeBE;
  block: number;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  options?: any;  // vendrá con shape distinto por tipo
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  answer?: any;
};

export type QuestionsByBlockBE = {
  subject: { id: number; name: string; credits: 2 | 3; uiTemplate?: 'P1' | 'P2' | 'P3' }; // 👈 añadido
  block: number;
  items: QuestionBE[];
};