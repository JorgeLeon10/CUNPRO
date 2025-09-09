// src/services/api.ts
import axios from "axios";
// Importamos el tipo de dato Estudiante para que TypeScript sepa su estructura
import type { Estudiante } from "@/types/academico";

const api = axios.create({
  baseURL: "http://localhost:3000/api",
});

// Definimos un tipo para los datos que se enviarán al crear un estudiante
type NewStudentData = Omit<
  Estudiante,
  | "id"
  | "createdAt"
  | "createdByUserId"
  | "totalCredits"
  | "creditosPorSemestre"
>;

export const apiService = {
  // Obtener todos los estudiantes
  getStudents: async () => {
    const response = await api.get<Estudiante[]>("/estudiantes"); // <--- Tipado de la respuesta
    return response.data;
  },

  // Obtener una materia específica
  getSubjectDetails: async (subjectId: string) => {
    // <--- Tipado del parámetro
    const response = await api.get(`/materias/${subjectId}/resultados`);
    return response.data;
  },

  // Crear un nuevo estudiante
  createStudent: async (studentData: NewStudentData) => {
    // <--- Tipado del parámetro
    const response = await api.post("/estudiantes", studentData);
    return response.data;
  },

  // Editar un estudiante existente
  updateStudent: async (studentId: string, studentData: Estudiante) => {
    // <--- Tipado de los parámetros
    const response = await api.put(`/estudiantes/${studentId}`, studentData);
    return response.data;
  },

  // Eliminar un estudiante
  deleteStudent: async (studentId: string) => {
    // <--- Tipado del parámetro
    await api.delete(`/estudiantes/${studentId}`);
  },
};

export default api;
