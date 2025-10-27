// apps/frontend/src/services/ProgressServicesUI.ts
import { http } from "@/services/http";
import api from "@/services/api"; // ✅ default import
import type { AxiosResponse } from "axios";

export type SubjectProgressUI = {
  id: number;
  name: string;
  completed: boolean;
  passed: boolean;
};



export type SemesterProgressRes = {
  semester: number;
  totalSubjects: number;
  completedSubjects: number;
  progress: number; // 0..100
  completeSemester: boolean;
  subjects: SubjectProgressUI[];
};

/**
 * GET /progress/:userId/:programId/:semester
 */
export async function getSemesterProgress(
  userId: number,
  programId: number,
  semester: number
): Promise<SemesterProgressRes> {
  const { data } = await http.get<SemesterProgressRes>(
    `/progress/${userId}/${programId}/${semester}`
  );
  return data;
}

/**
 * Carga el progreso de TODOS los semestres en paralelo.
 */
export async function getAllSemestersProgress(
  userId: number,
  programId: number,
  semesters: number[]
): Promise<Record<number, SemesterProgressRes>> {
  const out: Record<number, SemesterProgressRes> = {};

  const res = await Promise.all(
    semesters.map((s) =>
      getSemesterProgress(userId, programId, s).catch(() => null)
    )
  );

  res.forEach((r) => {
    if (r) out[r.semester] = r;
  });
  return out;
}

/**
 * Progreso global (sumando todos los semestres)
 */
type SemesterSummaryLite = { semester: number };

export async function getGlobalProgress(
  userId: number,
  programId: number
): Promise<{ totalSubjects: number; completedSubjects: number; progress: number }> {
  try {
    // 1) Semestres del programa
    const semestersRes = await api.get<SemesterSummaryLite[]>(
      `/questions/semesters-summary?programId=${programId}`
    );
    const semesters = semestersRes.data ?? [];

    // 2) Progreso por semestre (promesas de AxiosResponse<SemesterProgressRes>)
      const promises: Promise<AxiosResponse<SemesterProgressRes>>[] = semesters
        .map((raw) => {
          // el id puede venir como "semester" o como "id"
          const semId =
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (raw as any)?.semester ?? (raw as any)?.id;

          if (typeof semId !== "number" || !Number.isFinite(semId)) {
            // descartamos items inválidos silenciosamente
            return null;
          }

          return api.get<SemesterProgressRes>(
            `/progress/${userId}/${programId}/${semId}`
          );
        })
        .filter(Boolean) as Promise<AxiosResponse<SemesterProgressRes>>[];

    const results = await Promise.allSettled(promises);

    // 3) Qué resultados se cumplieron (type guard correcta)
    const fulfilled = results.filter(
      (r): r is PromiseFulfilledResult<AxiosResponse<SemesterProgressRes>> =>
        r.status === "fulfilled"
    );

    // 4) Extraer payloads válidos
    const valid: SemesterProgressRes[] = fulfilled.map((r) => r.value.data);

    // 5) Acumular totales
    const totalSubjects = valid.reduce<number>(
      (sum, s) => sum + (s.totalSubjects ?? 0),
      0
    );
    const completedSubjects = valid.reduce<number>(
      (sum, s) => sum + (s.completedSubjects ?? 0),
      0
    );
    const progress =
      totalSubjects > 0 ? Math.round((completedSubjects / totalSubjects) * 100) : 0;

    return { totalSubjects, completedSubjects, progress };
  } catch (err) {
    console.error("Error fetching global progress:", err);
    return { totalSubjects: 0, completedSubjects: 0, progress: 0 };
  }
}