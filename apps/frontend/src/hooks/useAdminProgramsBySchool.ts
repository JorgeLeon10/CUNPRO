// apps/frontend/src/hooks/useAdminProgramsBySchool.ts
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { listAdminProgramsBySchool, type Program } from "@/services/adminCatalogService";

type ListParams = { search?: string; page?: number; pageSize?: number; sort?: string };

export function useAdminProgramsBySchool(schoolId: number, params?: ListParams) {
  return useQuery<Program[]>({
    queryKey: ["admin", "programs", schoolId, params],
    queryFn: () => listAdminProgramsBySchool(schoolId), // ✅ solo 1 argumento
    enabled: !!schoolId,
    placeholderData: keepPreviousData,
    staleTime: 15_000,
  });
}
