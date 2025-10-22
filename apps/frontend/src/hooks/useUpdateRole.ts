import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateAdminUserRole, type Role } from "@/services/adminService";

export function useUpdateRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, role }: { id: number; role: Role }) =>
      updateAdminUserRole(id, role),
    onSuccess: (_d, vars) => {
      qc.invalidateQueries({ queryKey: ["admin","users"] });
      qc.invalidateQueries({ queryKey: ["admin","user", vars.id] });
    },
  });
}
