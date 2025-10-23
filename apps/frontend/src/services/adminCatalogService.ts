import { http } from "@/services/http";

export type School  = { id: number; name?: string; nombre?: string; createdAt?: string };
export type Program = { id: number; schoolId: number; name?: string; nombre?: string; totalSemesters?: number; gridVersion?: string; createdAt?: string };
export type Subject = {
  id: number;
  programId: number;
  name: string;          // viene como 'name' desde el backend
  code: string;          // código de la materia
  credits: number;       // 👈 necesario para la UI
  semester: number;      // 👈 necesario para agrupar
  gridVersion?: string | null;
  uiTemplate?: "P1" | "P2" | "P3"; // opcional, si lo seleccionas en el backend
  createdAt?: string;
};

export type AdminSchool = {
  id: number;
  name: string;
  code?: string;
};

// GET /api/schools
export async function listAdminSchools(params?: { search?: string }) {
  const res = await http.get("/schools", { params });
  const raw = res.data;
  if (Array.isArray(raw)) return raw as AdminSchool[];
  if (raw?.data && Array.isArray(raw.data)) return raw.data as AdminSchool[];
  return [];
}

// GET /api/schools/:id
export async function getAdminSchool(schoolId: number) {
  const { data } = await http.get<School>(`/schools/${schoolId}`);
  return data;
}

// GET /api/programs/school/:schoolId   (así lo tienes en el backend)
// src/services/adminCatalogService.ts
export async function listAdminProgramsBySchool(schoolId: number) {
  const { data } = await http.get<Program[]>(`/programs/school/${schoolId}`);
  return Array.isArray(data) ? data : [];
}


// GET /api/programs/:programId/subjects
export async function listAdminSubjectsByProgram(
  programId: number,
  params?: { search?: string; page?: number; pageSize?: number; sort?: string }
) {
  const { data } = await http.get<Subject[]>(`/subjects/program/${programId}`, { params });
  return data;
}
export async function getAdminProgram(programId: number) {
  const { data } = await http.get<Program>(`/programs/${programId}`);
  return data;
}
