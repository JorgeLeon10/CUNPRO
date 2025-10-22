import { useQuery } from "@tanstack/react-query";
import { getAdminSchool } from "@/services/adminCatalogService";

export function useAdminSchool(schoolId: number) {
  return useQuery({
    queryKey: ["admin","school", schoolId],

    queryFn: () => getAdminSchool(schoolId),
    enabled: !!schoolId,
    staleTime: 60_000,
  });
}
