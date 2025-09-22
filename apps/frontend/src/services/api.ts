// apps/frontend/src/services/api.ts
import axios from "axios";
import type { Estudiante } from "@/types/academico";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://127.0.0.1:3000/api",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

export const setAuthToken = (token: string | null) => {
  if (token) api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  else delete api.defaults.headers.common["Authorization"];
};

export const clearAuthToken = () => {
  delete api.defaults.headers.common["Authorization"];
};

// (opcional) logging de errores http para depurar
api.interceptors.response.use(
  (res) => res,
  (err) => {
    console.error(
      "[HTTP]",
      err?.config?.method?.toUpperCase(),
      err?.config?.url,
      err?.response?.status,
      err?.response?.data || err?.message
    );
    return Promise.reject(err);
  }
);

// ---------- CRUD de ejemplo que antes usabas como apiService ----------
type NewStudentData = Omit<
  Estudiante,
  "id" | "createdAt" | "createdByUserId" | "totalCredits" | "creditosPorSemestre"
>;

export const apiService = {
  getStudents: async () => (await api.get<Estudiante[]>("/estudiantes")).data,
  getSubjectDetails: async (subjectId: string) => (await api.get(`/materias/${subjectId}/resultados`)).data,
  createStudent: async (studentData: NewStudentData) => (await api.post("/estudiantes", studentData)).data,
  updateStudent: async (studentId: string, studentData: Estudiante) =>
    (await api.put(`/estudiantes/${studentId}`, studentData)).data,
  deleteStudent: async (studentId: string) => {
    await api.delete(`/estudiantes/${studentId}`);
  },
};

export default api;
