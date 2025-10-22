<<<<<<< HEAD
// apps/frontend/src/hooks/useAdminUsers.ts
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { http } from "@/services/http";
import type { Role } from "@/services/adminService";

export type AdminUser = {
  id: string | number;
  name?: string;
  lastName?: string;
  email: string;
  role?: Role | string;
  createdAt?: string | Date;
};

export type AdminUsersParams = {
  page?: number;
  pageSize?: number;
  search?: string;
  role?: Role | string;
  sort?: string;
};

type AdminUsersResponse = {
  data: AdminUser[];
  meta?: { page: number; pageSize: number; total: number; totalPages?: number };
};

export function useAdminUsers(params: AdminUsersParams = {}) {
  const { page = 1, pageSize = 10, search = "", role, sort = "createdAt:desc" } = params;

  return useQuery<AdminUsersResponse>({
    queryKey: ["admin", "users", { page, pageSize, search, role, sort }],
    queryFn: async () => {
      const { data } = await http.get("/api/admin/users", {
        params: { page, pageSize, search, role, sort },
      });

      if (Array.isArray(data)) {
        const meta = {
          page,
          pageSize,
          total: data.length,
          totalPages: Math.max(1, Math.ceil(data.length / pageSize)),
        };
        return { data, meta };
      }

      const resp = data as AdminUsersResponse;
      if (resp?.meta && typeof resp.meta.totalPages !== "number") {
        resp.meta.totalPages = Math.max(1, Math.ceil(resp.meta.total / resp.meta.pageSize));
      }
      return resp;
    },
    // ⬇️ antes: keepPreviousData,
    placeholderData: keepPreviousData, // o: placeholderData: (prev) => prev
    staleTime: 15_000,
  });
=======
// src/hooks/useAdminUsers.ts
import { useEffect, useState } from 'react';
import type { AdminUser } from '@/services/adminUsersService';
import adminUsersService from '@/services/adminUsersService'; // ← default

export function useAdminUsers() {
  const [data, setData] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    adminUsersService.listAdminUsers(ctrl.signal)
      .then(setData)
      .catch(setError)
      .finally(() => setLoading(false));
    return () => ctrl.abort();
  }, []);

  return { data, loading, error };
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
}
