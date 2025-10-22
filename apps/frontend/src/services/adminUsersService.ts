import { http } from "@/services/http";

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  role?: string;
  disabled?: boolean;
  createdAt?: string;
};

// ✅ named export garantizado
export async function listAdminUsers() {
  const { data } = await http.get<AdminUser[]>("/admin/users");
  return Array.isArray(data) ? data : (data as any)?.data ?? [];
}

// (opcional) también expórtalo por defecto para evitar problemas de tree-shaking
const adminUsersApi = { listAdminUsers };
export default adminUsersApi;
