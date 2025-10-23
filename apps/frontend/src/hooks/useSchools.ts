// src/hooks/useSchools.ts
import { useQuery } from "@tanstack/react-query";
import { listSchools, type Escuela } from "@/services/schoolService";

export function useSchools() {
  return useQuery<Escuela[]>({
    queryKey: ["schools"],
    queryFn: listSchools,
  });
}
