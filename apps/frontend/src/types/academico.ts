// src/types/academico.ts
import type { ElementType } from 'react';


/**
 * Representa una Escuela o Facultad.
 */
export type Escuela = { 
  id: number; 
  nombre: string; 
  icono: ElementType; 
};

/**
 * Representa un Programa académico que pertenece a una Escuela.
 */
export type Programa = {
  id: number;
  escuelaId: number;
  nombre: string;
};

/**
 * Representa una Materia, que pertenece a un Programa y un Semestre.
 */
export type Materia = {
  id: string;
  programaId: number;
  semestre: number;
  nombre: string;
  malla: number;
  codigo: string;
  creditos: number;
  preguntas: number;
};

/**
 * Representa a un Estudiante. Esta es la ESTRUCTURA DEFINITIVA que usaremos.
 */
export type Estudiante = {
  id: string; // Usaremos string como en tus datos
  nombre: string;
  apellido: string; // Campo necesario para el formulario
  email: string; // Estandarizamos a 'email' en lugar de 'correo'
  documento: string; // Campo necesario para el formulario
  escuelaId: number;
  programaId: number;
  semestre: number;
  materiasAsignadas: string[]; // El array de IDs de materias que el admin asignará
};
/* Representa el resultado de un Estudiante en una Materia específica.*/
export type Resultado = {
  id: string; // ID único del resultado
  studentId: string; // ID del estudiante
  materiaId: string; // ID de la materia
  nota: number; // Calificación numérica (ej. sobre 100)
};