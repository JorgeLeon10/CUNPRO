// apps/frontend/src/types/progreso.ts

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

// src/types/academico.ts

export interface StudentData {
  name: string;
  lastName: string;
  fullName: string;
  progress: number;
  approvedSubjects: number;
  credits: string;
  performance: string;
}

export interface Course {
  name: string;
  progressValue: number;
  averageGrade: number;
  status: "En curso" | "Aprobado" | "En riesgo";
}

export interface Announcement {
  title: string;
  description: string;
  url: string;
}

export interface PerformanceData {
  label: string;
  value: number;
}

// Estructura de la respuesta completa que esperas de tu API
export interface AcademicDataResponse {
  student: StudentData;
  coursesBySemester: Record<string, Course[]>;
  announcements: Announcement[];
  performanceData: PerformanceData[];
}
