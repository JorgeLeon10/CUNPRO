// apps/frontend/src/services/attemptsService.ts
import api from "./api";

/** Respuesta de /attempts/start */
export type StartAttemptRes = {
  attemptId: number;
  subjectId: number;
  block: number;
  status: "IN_PROGRESS" | "FINISHED" | "TIMED_OUT";
  total: number;
  startedAt: string;
};

/** Estado que devuelve GET /attempts/:id/state y POST /attempts/:id/answer */
export type AttemptStateRes = {
  attemptId: number;
  status: "IN_PROGRESS" | "FINISHED" | "TIMED_OUT";
  total: number;
  currentIndex: number;
  questionId: number | null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  question: any | null;

  // usados para plantilla dinámica por materia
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

/** Inicia (o reanuda) un intento para subjectId + block */
export async function startAttempt(
  subjectId: number,
  block: number
): Promise<StartAttemptRes> {
  const { data } = await api.post<StartAttemptRes>("/attempts/start", {
    subjectId,
    block,
  });
  // guardamos para reanudar en /exam/:id
  sessionStorage.setItem("EXAM_ATTEMPT_ID", String(data.attemptId));
  return data;
}

/** Lee el estado actual del intento (sirve para reanudar si se recarga) */
export async function getAttemptState(
  attemptId?: number
): Promise<AttemptStateRes> {
  const id =
    attemptId ?? Number(sessionStorage.getItem("EXAM_ATTEMPT_ID") || 0);
  if (!id) throw new Error("attemptId no definido");

  const { data } = await api.get<AttemptStateRes>(`/attempts/${id}/state`);
  return data;
}

/** Responde una pregunta y avanza a la siguiente */
export async function answerAttemptQuestion(
  attemptId: number,
  payload: AnswerOneDto
): Promise<AttemptStateRes> {
  const { data } = await api.post<AttemptStateRes>(
    `/attempts/${attemptId}/answer`,
    payload
  );
  return data;
}
