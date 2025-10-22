// src/hooks/useAdminSubjectsByProgram.ts
import { useQuery } from "@tanstack/react-query";
import { listAdminSubjectsByProgram, type Subject } from "@/services/adminCatalogService";

export function useAdminSubjectsByProgram(programId: number) {
  return useQuery<Subject[]>({
    queryKey: ["admin-subjects", programId],
    queryFn: async () => {
      const data = await listAdminSubjectsByProgram(programId);
      return Array.isArray(data) ? data : [];
    },
    enabled: Number.isFinite(programId) && programId > 0,
  });
}
