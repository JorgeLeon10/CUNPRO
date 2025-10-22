// apps/frontend/src/services/adminPreRegisteredService.ts
import { http } from "./http";

<<<<<<< HEAD
export type UiPreStatus = "PENDING" | "APPROVED" | "REJECTED";
type ApiPreStatus = "PENDING" | "INVITED" | "ACCEPTED" | "EXPIRED" | "REVOKED";
=======
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
export type PreRegisteredStatus =
  | "PENDING"
  | "INVITED"
  | "ACCEPTED"
  | "EXPIRED"
  | "REVOKED"
  | "REJECTED"; // mantenemos REJECTED para la UI

<<<<<<< HEAD
function toApiStatus(s: UiPreStatus): ApiPreStatus {
  if (s === "APPROVED") return "ACCEPTED";
  if (s === "REJECTED") return "REVOKED";
  return "PENDING";
}

=======
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
export type PreRegisteredPayload = {
  email: string;
  password: string;
  cedula: string;
  name: string;
  lastName: string;
  schoolId: number;
  programId: number;
  semester: number;
  subjects: number[];
};

export type PreRegistered = {
  id: number;
  cedula: string | null;
  email: string;
  name: string | null;
  lastName: string | null;
  schoolId: number | null;
  programId: number | null;
  semester: number | null;
  status: PreRegisteredStatus;
  createdAt: string;
  updatedAt: string;
  preRegisteredSubjects: { subjectId: number }[];

  createdByUserId?: number | null;
  createdByUser?: {
    id: number;
    email: string;
    name?: string | null;
    lastName?: string | null;
  } | null;

  subjectsCount?: number;
  totalCredits?: number;
};

export type ListPreRegisteredParams = {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: PreRegisteredStatus;
};

export type Paginated<T> = {
  data: T[];
  meta: { page: number; pageSize: number; total: number; totalPages: number };
};

/* -------- helper toPaginated (igual al que tenías) -------- */
function toPaginated<T>(raw: any): Paginated<T> {
  if (raw && Array.isArray(raw.data)) return raw as Paginated<T>;

  if (Array.isArray(raw)) {
    const total = raw.length;
    return {
      data: raw as T[],
      meta: { page: 1, pageSize: total, total, totalPages: 1 },
    };
  }

  if (raw && typeof raw === "object" && "id" in raw) {
    return {
      data: [raw as T],
      meta: { page: 1, pageSize: 1, total: 1, totalPages: 1 },
    };
  }

  return { data: [], meta: { page: 1, pageSize: 0, total: 0, totalPages: 1 } };
}

/* -------------------- API calls -------------------- */
export async function createPreRegistered(payload: PreRegisteredPayload) {
  const { data } = await http.post<PreRegistered>("/admin/pre-registered", payload);
  return data;
}

export async function listPreRegistered(params?: ListPreRegisteredParams) {
  const { data } = await http.get<any>("/admin/pre-registered", { params });
  return toPaginated<PreRegistered>(data);
}

export async function getPreRegistered(id: number) {
  const { data } = await http.get<PreRegistered>(`/admin/pre-registered/${id}`);
  return data;
}

<<<<<<< HEAD
export async function updatePreRegisteredStatus(id: number, uiStatus: UiPreStatus) {
  const status = toApiStatus(uiStatus);
  const { data } = await http.patch(`/admin/pre-registered/${id}/status`, { status });
=======
export async function updatePreRegisteredStatus(
  id: number,
  status: PreRegisteredStatus
) {
  // ✅ Evita el error TS comparando contra string
  const normalized =
    (status as unknown as string) === "APPROVED" ? "ACCEPTED" : status;

  const { data } = await http.patch<PreRegistered>(
    `/admin/pre-registered/${id}/status`,
    { status: normalized }
  );
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
  return data;
}

export async function deletePreRegistered(id: number) {
  const { data } = await http.delete<{ ok: true }>(`/admin/pre-registered/${id}`);
  return data;
}
<<<<<<< HEAD

=======
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
