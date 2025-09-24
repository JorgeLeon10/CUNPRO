import api from "./api";

export type StartAttemptRes = {
  attemptId: number;
  subjectId: number;
  block: number;
  status: "IN_PROGRESS" | "FINISHED" | "TIMED_OUT";
  total: number;
  startedAt: string;
};

export type AttemptStateRes = {
  attemptId: number;
  status: "IN_PROGRESS" | "FINISHED" | "TIMED_OUT";
  total: number;
  currentIndex: number;
  questionId: number | null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  question: any | null;
  subjectId: number;
  block: number;
  uiTemplate: "P1" | "P2" | "P3";
};

export type AnswerOneDto = {
  questionId: number;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  answerGiven: any;
  timeMs?: number;
};

export async function startAttempt(subjectId: number, block: number): Promise<StartAttemptRes> {
  const { data } = await api.post<StartAttemptRes>("/attempts/start", { subjectId, block });
  sessionStorage.setItem("EXAM_ATTEMPT_ID", String(data.attemptId));
  return data;
}

export async function getAttemptState(attemptId?: number): Promise<AttemptStateRes> {
  const id = attemptId ?? Number(sessionStorage.getItem("EXAM_ATTEMPT_ID") || 0);
  if (!id) throw new Error("attemptId no definido");
  const { data } = await api.get<AttemptStateRes>(`/attempts/${id}/state`);
  return data;
}

export async function answerAttemptQuestion(attemptId: number, payload: AnswerOneDto): Promise<AttemptStateRes> {
  const { data } = await api.post<AttemptStateRes>(`/attempts/${attemptId}/answer`, payload);
  return data;
}

/** 👉 faltaba: progreso por materia (total de rachas reales) */
export async function getSubjectProgress(subjectId: number) {
  const { data } = await api.get<{
    subjectId: number;
    totalRachas: number;
    completedRachas: number;
    completedBlocks: number[];
    subjectScore: number;
    subjectTotal: number;
    passed: boolean;
  }>(`/attempts/progress/subject/${subjectId}`);
  return data;
}
