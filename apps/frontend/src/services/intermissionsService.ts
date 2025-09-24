import api from "./api";

export type IntermissionStateRes = {
  id: number;
  userId: number;
  subjectId: number;
  blockFrom: number;
  blockNext: number | null;
  step: "RESULTS" | "MINIGAME" | "FINISHED";
  minigameId: string | null;
  createdAt: string;
  updatedAt: string;
};

/** Arranca (o reusa) una intermission para una materia */
export function startIntermission(subjectId: number, blockFrom: number, blockNext?: number, minigameId?: string) {
  return api.post<IntermissionStateRes>("/intermissions/start", {
    subjectId, blockFrom, blockNext, minigameId,
  }).then(r => r.data);
}

export function getIntermissionState(subjectId: number) {
  return api.get<IntermissionStateRes>(`/intermissions/${subjectId}/state`).then(r => r.data);
}

/** Avanza el paso (RESULTS → MINIGAME, etc.). Puede enviar minigameId en minúsculas. */
export function advanceIntermission(subjectId: number, step: "RESULTS"|"MINIGAME"|"FINISHED", minigameId?: string) {
  return api.post<IntermissionStateRes>("/intermissions/advance", {
    subjectId, step, minigameId,
  }).then(r => r.data);
}

/** Finaliza intermission (step = FINISHED) */
export function finishIntermission(subjectId: number) {
  return api.post<{ok: true}>("/intermissions/finish", { subjectId }).then(r => r.data);
}

/** Para GlobalFlowGuard */
export function getActiveIntermission() {
  return api.get<IntermissionStateRes | null>("/intermissions/active").then(r => r.data);
}
