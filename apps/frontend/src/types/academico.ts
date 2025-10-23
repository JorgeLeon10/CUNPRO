// src/types/academico.ts
import type { ElementType } from "react";

export type UiTemplate = 'P1' | 'P2' | 'P3';

/**
 * Representa una Escuela o Facultad.
 */
export type Escuela = {
  id: number;
  nombre: string;
  icono?: ElementType | null;
};

/**
 * Representa un Programa académico que pertenece a una Escuela.
 */
export type Programa = {
  id: number;
  escuelaId: number;
  nombre: string;
  totalSemesters: number;      // <-- agrega esto
  gridVersion: string | null;  // <-- y esto (si lo usas en el mapper)
};

/**
 * Representa una Materia, que pertenece a un Programa y un Semestre.
 * Nota: mantenemos tu estructura (id, malla: number, codigo, creditos, etc.)
 */
export type Materia = {
  id: string;
  programaId: number;
  semestre: number;
  nombre: string;
  malla: number; // código de malla (en tu Excel se vería como "1036", aquí lo tienes numérico; está bien)
  codigo: string; // p.ej. "AED05"
  creditos: number;
  preguntas: number;
};

/**
 * Códigos de programa por nivel: Técnico, Tecnólogo, Profesional.
 */
export type ProgramCode = "1TC01" | "1GC01" | "1PC01";

export const PROGRAM_LABEL: Record<ProgramCode, string> = {
  "1TC01": "Técnico",
  "1GC01": "Tecnólogo",
  "1PC01": "Profesional",
};

/**
 * Usuario administrador (quien crea registros).
 */
export type AdminUser = {
  id: string;
  name: string;
  email: string;
};

/**
 * Representa a un Estudiante (estructura definitiva).
 * Extendemos tu modelo con programCode y auditoría.
 */
export type Estudiante = {
  id: string;
  nombre: string;
  apellido: string;
  email: string;
  documento: string;
  escuelaId: number;
  programaId: number;
  semestre: number;
  materiasAsignadas: string[]; // IDs de Materia (coinciden con Materia.id)
  // NUEVOS
  programCode?: ProgramCode; // '1TC01' | '1GC01' | '1PC01'
  createdByUserId?: string; // AdminUser.id
  createdAt?: string; // ISO string
  totalCredits?: number;
  creditosPorSemestre?: Record<number, number>;
};

/** Resultado simple por materia (tu modelo actual) */
export type Resultado = {
  id: string; // ID único del resultado
  studentId: string; // Estudiante.id
  materiaId: string; // Materia.id
  nota: number; // Calificación (mantén tu escala)
};
export interface Subject {
  id: number;
  name: string;
  code: string;
  credits: number;
  semester: number;
}

// apps/frontend/src/types/academico.ts
export type SemesterSummary = {
  id: number;                // número de semestre
  title: string;             // "Semestre 1"
  totalSubjects: number;     // materias en ese semestre
  completedSubjects: number; // si lo calculas luego
};

export type QuestionItem = {
  id: number;
  type: number;         // tu enum 1..6
  statement: string;
  options: string[];    // o la forma que tengas en DB
  answer: string;
  // ... cualquier otro campo que tengas
};

export type SubjectLite = {
  id: number;
  name: string;
  code: string;
  credits: number;
  semester: number;
  uiTemplate?: 'P1' | 'P2' | 'P3'; 


};

export type QuestionBlockResponse = {
  subject: { id: number; name: string; credits: number; uiTemplate?: 'P1'|'P2'|'P3' }; 
  block: number;
  items: QuestionItem[]; // SIEMPRE 6
//Para jorgue
};



