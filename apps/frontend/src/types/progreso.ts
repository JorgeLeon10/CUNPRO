// Etiquetas de semestre
export const semesterLabels: Record<string, string> = {
  "1": "Primer semestre",
  "2": "Segundo semestre",
  "3": "Tercer semestre",
  "4": "Cuarto semestre",
  "5": "Quinto semestre",
  "6": "Sexto semestre",
  "7": "Séptimo semestre",
  "8": "Octavo semestre",
  "9": "Noveno semestre",
};

// Datos del estudiante (panel superior)
export type StudentData = {
  name?: string;
  lastName?: string;
  fullName?: string;
  progress: number;          // 0..100 (progreso global por rachas)
  approvedSubjects: number;  // materias con passed = true
  credits: number;           // créditos cursados (aprobados)
  performance: number;       // 0..100 promedio de scorePct
};

// Curso/materia en la tabla
export interface Course {
  subjectId: number;
  name: string;
  code: string;
  credits: number;

  progressValue: number; // 0..100 (rachas completadas / totales)
  rachas: { completed: number; total: number };
  scorePct: number;      // 0..100 (aciertos acumulados / total)

  status: "Completado" | "En curso" | "Pendiente";
}

// Anuncios
export interface Announcement {
  title: string;
  description: string;
  url: string;
}

// Datos para el radar (0..100)
export interface PerformanceData {
  label: string;
  value: number;
}

// Respuesta completa al cargar la página
export interface AcademicDataResponse {
  student: StudentData;
  coursesBySemester: Record<string, Course[]>;
  announcements: Announcement[];
  performanceData: PerformanceData[];
}
