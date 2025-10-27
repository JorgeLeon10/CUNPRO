import api from "./api";
import type { UiTemplate } from "@/types/academico";
import type {
  StartAttemptRes,        // ya lo definiste en apps/src/types/attempts.ts
  SubmitAttemptRes,       // idem
  SubmitItem,             // idem
  SubjectProgressRes,     // idem
} from "@/types/attempts";

/** Clave única para recordar el intento activo en la sesión del navegador */
export const EXAM_ATTEMPT_ID_KEY = "EXAM_ATTEMPT_ID";

/** Estado del intento mientras se resuelve pregunta por pregunta */
export type AttemptStateRes = {
  attemptId: number;
  status: "IN_PROGRESS" | "FINISHED" | "TIMED_OUT";
  total: number;
  currentIndex: number;
  questionId: number | null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  question: any | null; // el BE devuelve distintos shapes según tipo de pregunta
  subjectId: number;
  block: number;
  uiTemplate: UiTemplate; // 'P1' | 'P2' | 'P3'
};

/** Payload para responder una sola pregunta */
export type AnswerOneDto = {
  questionId: number;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  answerGiven: any;  // string | string[] | objeto según el tipo
  timeMs?: number;   // tiempo empleado en esta pregunta (opcional)
};

/* ----------------------------- helpers sesión ----------------------------- */

export function readCurrentAttemptId(): number | null {
  const raw = sessionStorage.getItem(EXAM_ATTEMPT_ID_KEY);
  const id = Number(raw);
  return Number.isFinite(id) && id > 0 ? id : null;
}

export function clearCurrentAttemptId() {
  try {
    sessionStorage.removeItem(EXAM_ATTEMPT_ID_KEY);
  } catch {
    /* no-op */
  }
}

/* --------------------------------- API ----------------------------------- */

/** Inicia un intento para una materia+racha. El BE devuelve IN_PROGRESS. */
export async function startAttempt(
  subjectId: number,
  block: number
): Promise<StartAttemptRes> {
  const { data } = await api.post<StartAttemptRes>("/attempts/start", {
    subjectId,
    block,
  });
  sessionStorage.setItem(EXAM_ATTEMPT_ID_KEY, String(data.attemptId));
  return data;
}

/** Pide el estado actual del intento (o del que está en sessionStorage). */
export async function getAttemptState(attemptId?: number): Promise<AttemptStateRes> {
  const id = attemptId ?? readCurrentAttemptId();
  if (!id) throw new Error("attemptId no definido");
  const { data } = await api.get<AttemptStateRes>(`/attempts/${id}/state`);
  return data;
}

/** Responde una pregunta del intento y devuelve el siguiente estado. */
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

/** Envía el bloque/racha completo (6 items). */
export async function submitAttempt(
  attemptId: number,
  items: SubmitItem[]
): Promise<SubmitAttemptRes> {
  const { data } = await api.post<SubmitAttemptRes>(`/attempts/${attemptId}/submit`, {
    items,
  });
  // si terminó, limpiamos el attemptId de la sesión
  if (data.status === "FINISHED" || data.status === "TIMED_OUT") {
    clearCurrentAttemptId();
  }
  return data;
}

/**
 * Progreso agregado por materia (lo usas en el Dashboard de Progreso):
 * - totalRachas, completedRachas, completedBlocks[]
 * - subjectScore / subjectTotal (para % de rendimiento)
 * - passed (si esa materia ya fue aprobada según tus reglas)
 */
export async function getSubjectProgress(
  subjectId: number
): Promise<SubjectProgressRes> {
  const { data } = await api.get<SubjectProgressRes>(
    `/attempts/progress/subject/${subjectId}`
  );
  return data;
}
export type LastAttemptSummary = {
  attemptId: number;
  subjectId: number;
  block: number;
  total: number;
  correctCount: number;
  score: number;
  timedOut: boolean;
  startedAt: string;
  finishedAt: string | null;
  durationMs: number;
  perQuestion: { questionId: number; isCorrect: boolean; timeMs: number }[];
};


export async function getLastAttemptSummary(
  subjectId: number
): Promise<LastAttemptSummary | null> {
  try {
    const { data } = await api.get<LastAttemptSummary>(`/attempts/subject/${subjectId}/last`);
    return data;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (e: any) {
    if (e?.response?.status === 404) return null; // ← manejar “no existe”
    throw e; // otros errores sí se propagan
  }
}
