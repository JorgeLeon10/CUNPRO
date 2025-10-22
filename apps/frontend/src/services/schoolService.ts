// src/services/schoolsService.ts
import { http } from "@/services/http";

export type Escuela = { id: number; name?: string; nombre?: string };

export async function listSchools() {
  const { data } = await http.get<Escuela[]>("/schools");
  return Array.isArray(data) ? data : (data as any)?.data ?? [];
}
