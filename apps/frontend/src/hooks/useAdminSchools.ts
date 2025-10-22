// src/hooks/useAdminSchools.ts
import { useQuery } from "@tanstack/react-query";
import { listAdminSchools, type AdminSchool } from "@/services/adminCatalogService";

export function useAdminSchools(search?: string) {
  return useQuery<AdminSchool[]>({
    queryKey: ["admin", "schools", { search }],
    queryFn: () => listAdminSchools(search ? { search } : undefined),
    staleTime: 15_000,
  });
}
