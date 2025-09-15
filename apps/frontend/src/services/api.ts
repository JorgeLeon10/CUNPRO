// apps/frontend/src/services/api.ts
import axios from "axios";
import type { Estudiante } from "@/types/academico";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:3000/api",
  // 👉 MUY IMPORTANTE si tu backend autentica con cookie HttpOnly:
  withCredentials: true,
});

export const setAuthToken = (token: string | null) => {
  if (token) {
    api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common["Authorization"];
  }
};

export const clearAuthToken = () => {
  delete api.defaults.headers.common["Authorization"];
};

// -------------------- Ejemplo de servicio existente --------------------
type NewStudentData = Omit<
  Estudiante,
  "id" | "createdAt" | "createdByUserId" | "totalCredits" | "creditosPorSemestre"
>;

export const apiService = {
  getStudents: async () => {
    const response = await api.get<Estudiante[]>("/estudiantes");
    return response.data;
  },
  getSubjectDetails: async (subjectId: string) => {
    const response = await api.get(`/materias/${subjectId}/resultados`);
    return response.data;
  },
  createStudent: async (studentData: NewStudentData) => {
    const response = await api.post("/estudiantes", studentData);
    return response.data;
  },
  updateStudent: async (studentId: string, studentData: Estudiante) => {
    const response = await api.put(`/estudiantes/${studentId}`, studentData);
    return response.data;
  },
  deleteStudent: async (studentId: string) => {
    await api.delete(`/estudiantes/${studentId}`);
  },
};

export default api;
