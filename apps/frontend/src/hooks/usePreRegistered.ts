// src/hooks/usePreRegistered.ts
import { useMutation, useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import {
  listPreRegistered,
  getPreRegistered,
  updatePreRegisteredStatus,
  createPreRegistered,
  deletePreRegistered,                 // ← asegúrate de que el service lo exporte
  type PreRegisteredPayload,
  type PreRegistered,
  type Paginated,
  type PreRegisteredStatus,
} from "@/services/adminPreRegisteredService";

// LIST
export function usePreRegisteredList(params?: {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: PreRegisteredStatus;
}) {
  return useQuery<Paginated<PreRegistered>>({
    queryKey: ["pre-registered-list", params],
    queryFn: () => listPreRegistered(params),
    placeholderData: keepPreviousData,
  });
}

export function usePreRegisteredDetail(id?: number) {
  return useQuery<PreRegistered>({
    queryKey: ["pre-registered-detail", id],
    queryFn: () => getPreRegistered(id as number),
    enabled: !!id,
  });
}

export function useCreatePreRegistered() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: PreRegisteredPayload) => createPreRegistered(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["pre-registered-list"] });
    },
  });
}
export const useCreatePreReg = useCreatePreRegistered;

// APPROVE -> usa el literal que espera el backend ("ACCEPTED")
export function useApprovePreRegistered() {
  const qc = useQueryClient();
  return useMutation({
    // ⚠️ No importamos UiPreStatus. Forzamos el literal con "as any" para evitar el error de export.
    mutationFn: (id: number) => updatePreRegisteredStatus(id, "ACCEPTED" as any),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["pre-registered-list"] }),
  });
}

// REJECT -> "REJECTED"
export function useRejectPreRegistered() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id }: { id: number }) => updatePreRegisteredStatus(id, "REJECTED" as any),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["pre-registered-list"] }),
  });
}

export function useDeletePreRegistered() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deletePreRegistered(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["pre-registered-list"] });
      qc.invalidateQueries({ queryKey: ["pre-registered-detail"] });
    },
  });
}

export type { PreRegistered, PreRegisteredPayload, Paginated, PreRegisteredStatus };
