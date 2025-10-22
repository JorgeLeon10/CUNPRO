import { http } from "./http";

export type Role = "ADMIN" | "STUDENT";

export type ListUsersParams = {
  page?: number;
  pageSize?: number;
  search?: string;
  role?: Role;
  sort?: string; 
};

export type AdminUser = {
  id: number;
  email: string;
  name: string | null;
  lastName: string | null;
  role: Role;
  createdAt: string;
  updatedAt: string;
};

export type AdminUsersResponse = {
  data: AdminUser[];
  meta: { page: number; pageSize: number; total: number; totalPages: number };
};

export async function adminHealth() {
  const { data } = await http.get<{ ok: boolean }>("/admin/users/health");
  return data;
}

export async function listAdminUsers(params: ListUsersParams) {
  const { data } = await http.get<AdminUsersResponse>("/admin/users", { params });
  return data;
}

export async function updateAdminUserRole(id: number, role: Role) {
  const { data } = await http.patch<AdminUser>(`/admin/users/${id}/role`, { role });
  return data;
}

export async function disableAdminUser(id: number) {
  const { data } = await http.patch(`/admin/users/${id}/disable`, {});
  return data;
}
