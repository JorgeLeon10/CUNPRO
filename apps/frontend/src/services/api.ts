// apps/frontend/src/services/api.ts
import axios from "axios";
import type { Estudiante } from "@/types/academico";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://127.0.0.1:3000/api",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

// ✅ SIEMPRE adjuntar token en cada request leyendo de localStorage
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers = config.headers ?? {};
    if (!config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

export const setAuthToken = (token: string | null) => {
  if (token) {
    localStorage.setItem("token", token);
    api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  } else {
    localStorage.removeItem("token");
    delete api.defaults.headers.common["Authorization"];
  }
};

export const clearAuthToken = () => {
  localStorage.removeItem("token");
  delete api.defaults.headers.common["Authorization"];
};

// (opcional) logging de errores http para depurar
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err?.response?.status;
    const url = String(err?.config?.url ?? "");
    const skip = (
      // a) 404 del "last attempt" (esperado si no existe)
      (status === 404 && /\/attempts\/subject\/\d+\/last$/.test(url)) ||
      // b) bandera opcional por-request
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (err?.config as any)?._skipErrorLog === true
    );

    if (!skip) {
      console.error(
        "[HTTP]",
        err?.config?.method?.toUpperCase(),
        err?.config?.url,
        status,
        err?.response?.data || err?.message
      );
    }
    return Promise.reject(err);
  }
);

// ---------- CRUD demo ----------
type NewStudentData = Omit<
  Estudiante,
  "id" | "createdAt" | "createdByUserId" | "totalCredits" | "creditosPorSemestre"
>;

export const apiService = {
  getStudents: async () => (await api.get<Estudiante[]>("/estudiantes")).data,
  getSubjectDetails: async (subjectId: string) =>
    (await api.get(`/materias/${subjectId}/resultados`)).data,
  createStudent: async (studentData: NewStudentData) =>
    (await api.post("/estudiantes", studentData)).data,
  updateStudent: async (studentId: string, studentData: Estudiante) =>
    (await api.put(`/estudiantes/${studentId}`, studentData)).data,
  deleteStudent: async (studentId: string) => {
    await api.delete(`/estudiantes/${studentId}`);
  },
};

export default api;
