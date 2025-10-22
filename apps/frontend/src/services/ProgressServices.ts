// apps/frontend/src/services/ProgressServices.ts
import { apiGetSemestersSummary, apiGetSubjectsBySemester } from "./questionService";
import { getSubjectProgress } from "./attemptsService";
import { readUser } from "@/services/session";
import type { SubjectLite } from "@/types/academico";
import type {
  AcademicDataResponse,
  Course,
  Announcement,
  PerformanceData,
} from "@/types/progreso";

/**
 * Heurística de “semestre actual”:
 * - Si el usuario tiene "semester" numérico, úsalo.
 * - Si no, tomamos el 1er semestre del resumen del programa.
 */


/**
 * Mapea la respuesta de progreso del BE a la forma de Course usada por la UI.
 * - progressValue: 0..100 según rachas completadas / totales.
 * - scorePct: 0..100 según subjectScore / subjectTotal (rendimiento).
 * - status: Pendiente | En curso | Completado (solo por avance).
 */
function toCourse(
  subject: SubjectLite,
  prog: {
    totalRachas: number;
    completedRachas: number;
    subjectScore: number;
    subjectTotal: number;
    passed: boolean; // compatibilidad, no define el estado
  }
): Course {
  const progressPct =
    prog.totalRachas > 0
      ? Math.round((prog.completedRachas / prog.totalRachas) * 100)
      : 0;

  const scorePct =
    prog.subjectTotal > 0
      ? Math.round((prog.subjectScore / prog.subjectTotal) * 100)
      : 0;

  const status =
    prog.totalRachas > 0 && prog.completedRachas >= prog.totalRachas
      ? "Completado"
      : progressPct > 0
      ? "En curso"
      : "Pendiente";

  return {
    subjectId: subject.id,         
    name: subject.name,
    code: subject.code,
    credits: subject.credits,

    progressValue: progressPct,
    rachas: { completed: prog.completedRachas, total: prog.totalRachas },

    status,
    scorePct,
  };
}

/** Anuncios de ejemplo (puedes conectar a tu CMS luego). */
function getAnnouncements(): Announcement[] {
  return [
    {
      title: "Bienvenido a tu progreso académico",
      description: "Aquí verás tu avance por materia y recomendaciones.",
      url: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?q=80&w=1200&auto=format&fit=crop",
    },
    {
      title: "Sigue con tu siguiente racha",
      description: "Completa tus rachas para mejorar tu puntaje.",
      url: "https://images.unsplash.com/photo-1523580846011-d3a5bc25702b?q=80&w=1200&auto=format&fit=crop",
    },
  ];
}

/** Mapea cursos -> datos para radar (0..100) usando scorePct. */
function toPerformanceData(courses: Course[]): PerformanceData[] {
  const base = courses
    .map((c) => ({ label: c.name, value: Math.round(c.scorePct) }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);
  if (base.length < 3) {
    return [
      ...base,
      { label: "Práctica", value: 20 },
      { label: "Lectura", value: 35 },
      { label: "Proyecto", value: 25 },
    ].slice(0, 6);
  }
  return base;
}

/** Devuelve array de ids de semestre del programa (como números). */
async function getProgramSemesterIds(programId?: number): Promise<number[]> {
  if (!programId) return [1];
  try {
    const sems = await apiGetSemestersSummary(programId);
    // El summary suele venir como [{ id: 1, count: ...}, ...]
    const ids = (sems ?? [])
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .map((s: any) => Number(s?.id))
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .filter((n: any) => Number.isFinite(n) && n > 0);
    return ids.length ? ids : [1];
  } catch {
    return [1];
  }
}

/** Trae las materias de un semestre y las mapea a Course con su progreso real. */
async function fetchSemesterCourses(semester: number, programId?: number): Promise<Course[]> {
  const subjects = await apiGetSubjectsBySemester(semester, programId);
  if (!subjects || !subjects.length) return [];
  const progresses = await Promise.all(
    subjects.map((s) => getSubjectProgress(s.id))
  );
  return subjects.map((s, i) => toCourse(s, progresses[i]));
}



/**
 * Servicio principal consumido por tu UI (sin argumentos).
 * Usa el usuario actual para descubrir programId/semester,
 * pedir materias y su progreso real desde el backend.
 */
export async function fetchAcademicData(): Promise<AcademicDataResponse> {
  const user = readUser();
  const programId = Number(user?.programId) || undefined;

  // 1) Descubrir todos los semestres del programa
  const semesterIds = await getProgramSemesterIds(programId);

  // 2) Traer cursos por semestre en paralelo
  const coursesBySemesterEntries = await Promise.all(
    semesterIds.map(async (sem) => {
      const courses = await fetchSemesterCourses(sem, programId);
      return [String(sem), courses] as const;
    })
  );

  // 3) Construir diccionario { "1": Course[], "2": Course[], ... }
  const coursesBySemester: Record<string, Course[]> = {};
  for (const [k, v] of coursesBySemesterEntries) {
    coursesBySemester[k] = v;
  }

  // 4) Aplanar para métricas globales
  const allCourses = Object.values(coursesBySemester).flat();

  // 5) Métricas globales
  const totalRachas = allCourses.reduce((acc, c) => acc + (c.rachas?.total ?? 0), 0);
  const completedRachas = allCourses.reduce((acc, c) => acc + (c.rachas?.completed ?? 0), 0);

  const approvedSubjects = allCourses.filter((c) => c.status === "Completado").length;

  const credits = allCourses
    .filter((c) => c.status === "Completado")
    .reduce((acc, c) => acc + (c.credits ?? 0), 0);

  const performance = allCourses.length
    ? Math.round(allCourses.reduce((acc, c) => acc + (c.scorePct ?? 0), 0) / allCourses.length)
    : 0;

  const overallProgress =
    totalRachas > 0 ? Math.round((completedRachas / totalRachas) * 100) : 0;

  // 6) Radar (sobre todas las materias)
  const performanceData = toPerformanceData(allCourses);

  // 7) Anuncios (mock)
  const announcements = getAnnouncements();

  return {
    student: {
      name: user?.name ?? "",
      lastName: user?.lastName ?? "",
      fullName: user?.fullName ?? "",
      progress: overallProgress,
      approvedSubjects,
      credits,
      performance, // 0..100
    },
    coursesBySemester,
    announcements,
    performanceData,
  };
}

