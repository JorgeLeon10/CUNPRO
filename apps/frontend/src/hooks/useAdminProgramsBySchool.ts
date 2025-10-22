<<<<<<< HEAD
// apps/frontend/src/hooks/useAdminProgramsBySchool.ts
=======
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { listAdminProgramsBySchool, type Program } from "@/services/adminCatalogService";

type ListParams = { search?: string; page?: number; pageSize?: number; sort?: string };

export function useAdminProgramsBySchool(schoolId: number, params?: ListParams) {
  return useQuery<Program[]>({
    queryKey: ["admin", "programs", schoolId, params],
<<<<<<< HEAD
    queryFn: () => listAdminProgramsBySchool(schoolId), // ✅ solo 1 argumento
=======
    queryFn: () => listAdminProgramsBySchool(schoolId, params),
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
    enabled: !!schoolId,
    placeholderData: keepPreviousData,
    staleTime: 15_000,
  });
}
