// apps/frontend/src/services/questionService.ts
import api from "./api";
import type { SemesterSummary, SubjectLite, QuestionBlockResponse } from "@/types/academico";

// ► Resumen de semestres por programa
export async function apiGetSemestersSummary(programId: number) {
  const { data } = await api.get<SemesterSummary[]>(
    "/questions/semesters-summary",
    { params: { programId } }
  );
  return data;
}

// ► Materias de un semestre (filtradas por programa)
export async function apiGetSubjectsBySemester(semester: number, programId?: number) {
  const { data } = await api.get<SubjectLite[]>(
    "/questions/subjects-by-semester",
    { params: { semester, ...(programId ? { programId } : {}) } }
  );
  return data;
}

// ► Rachas disponibles (blocks) para una materia
export async function apiGetBlocks(subjectId: number) {
  const { data } = await api.get<number[]>("/questions/blocks", { params: { subjectId } });
  return data; // p.ej. [1,2,3,4] ó [1..5]
}

// ► Preguntas de una racha (6 items)
export async function apiGetQuestions(subjectId: number, block: number) {
  const { data } = await api.get<QuestionBlockResponse>("/questions", {
    params: { subjectId, block },
  });
  return data;
}
