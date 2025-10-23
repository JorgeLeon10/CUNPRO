// src/hooks/useAdminProgram.ts
import { useQuery } from "@tanstack/react-query";
import { listAdminProgramsBySchool, type Program } from "@/services/adminCatalogService";

export function useAdminProgram(programId: number, schoolId?: number) {
  return useQuery<Program | undefined>({
    queryKey: ["admin-program", programId, schoolId],
    enabled: Number.isFinite(programId) && Number.isFinite(schoolId),
    queryFn: async () => {
      if (!Number.isFinite(schoolId)) return undefined;
      const list = await listAdminProgramsBySchool(Number(schoolId));
      return list.find(p => p.id === programId);
    },
    // evita reintentos innecesarios
    retry: false,
  });
}
