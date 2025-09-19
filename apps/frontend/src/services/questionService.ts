// apps/frontend/src/services/questionService.ts
import api from "./api";
import type { SemesterSummary, SubjectLite, QuestionBlockResponse } from "@/types/academico";
import type { StartAttemptRes, SubmitAttemptRes, SubmitItem } from "@/types/attempts";

// ► Resumen de semestres por programa
export async function apiGetSemestersSummary(programId: number) {
  const { data } = await api.get<SemesterSummary[]>("/questions/semesters-summary", {
    params: { programId },
  });
  return data;
}

// ► Materias de un semestre (opcionalmente filtradas por programa)
export async function apiGetSubjectsBySemester(semester: number, programId?: number) {
  const { data } = await api.get<SubjectLite[]>("/questions/subjects-by-semester", {
    params: { semester, ...(programId ? { programId } : {}) },
  });
  return data;
}

// ► Rachas disponibles (blocks) para una materia
export async function apiGetBlocks(subjectId: number) {
  const { data } = await api.get<number[]>("/questions/blocks", { params: { subjectId } });
  return data;
}

// ► Preguntas de una racha (6 items)
export async function apiGetQuestions(subjectId: number, block: number) {
  const { data } = await api.get<QuestionBlockResponse>("/questions", {
    params: { subjectId, block },
  });
  return data; // data.subject.uiTemplate ahora viene del BE
}

// ► Iniciar intento (IMPORTANTE: usar 'api' y mandar claves exactas)
export async function apiStartAttempt(subjectId: number, block: number): Promise<StartAttemptRes> {
  const payload = { subjectId: Number(subjectId), block: Number(block) };
  console.debug("[apiStartAttempt] payload →", payload);
  const { data } = await api.post("/attempts/start", payload);
  return data;
}

// ► Enviar racha
export async function apiSubmitAttempt(attemptId: number, items: SubmitItem[]): Promise<SubmitAttemptRes> {
  const { data } = await api.post(`/attempts/${attemptId}/submit`, { items });
  return data;
}

// ► Progreso por materia
export async function apiGetProgress(subjectId: number) {
  const { data } = await api.get(`/attempts/progress/subject/${subjectId}`);
  return data;
}
