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
async function resolveSemester(programId?: number): Promise<number> {
  if (!programId) return 1;
  const user = readUser();
  const userSem = Number(user?.semester);
  if (Number.isFinite(userSem) && userSem > 0) return userSem;

  try {
    const sems = await apiGetSemestersSummary(programId);
    const first = sems?.[0]?.id || 1;
    return Number(first) || 1;
  } catch {
    return 1;
  }
}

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

/**
 * Servicio principal consumido por tu UI (sin argumentos).
 * Usa el usuario actual para descubrir programId/semester,
 * pedir materias y su progreso real desde el backend.
 */
export async function fetchAcademicData(): Promise<AcademicDataResponse> {
  const user = readUser();
  const programId = Number(user?.programId) || undefined;

  // 1) Descubrir semestre
  const semester = await resolveSemester(programId);

  // 2) Materias del semestre (si programId está disponible, filtramos)
  const subjects = await apiGetSubjectsBySemester(semester, programId);

  // 3) Progreso por materia (llamadas en paralelo)
  const progresses = await Promise.all(subjects.map((s) => getSubjectProgress(s.id)));

  // 4) Cursos (shape que la UI consume)
  const courses: Course[] = subjects.map((s, i) => toCourse(s, progresses[i]));

  // 5) Métricas globales del estudiante para el panel superior
  const totalRachas = progresses.reduce((acc, p) => acc + p.totalRachas, 0);
  const completedRachas = progresses.reduce((acc, p) => acc + p.completedRachas, 0);

  // Estado "Completado" se define por rachas completadas = totales
  const approvedSubjects = courses.filter((c) => c.status === "Completado").length;

  // Créditos cursados solo cuando la materia está completada
  const credits = courses
    .filter((c) => c.status === "Completado")
    .reduce((acc, c) => acc + c.credits, 0);

  // “performance” = promedio de scorePct (0..100)
  const performance = courses.length
    ? Math.round(courses.reduce((acc, c) => acc + c.scorePct, 0) / courses.length)
    : 0;

  const overallProgress =
    totalRachas > 0 ? Math.round((completedRachas / totalRachas) * 100) : 0;

  // 6) Agrupar por semestre (tu tabla necesita coursesBySemester)
  const coursesBySemester: Record<string, Course[]> = {
    [String(semester)]: courses,
  };

  // 7) Radar
  const performanceData = toPerformanceData(courses);

  // 8) Anuncios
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
