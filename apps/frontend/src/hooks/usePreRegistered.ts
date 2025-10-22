import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  listPreRegistered,
  getPreRegistered,
  updatePreRegisteredStatus,
  createPreRegistered,
  deletePreRegistered,
  type PreRegisteredPayload,
  type PreRegistered,
  type Paginated,
  type PreRegisteredStatus,
} from "@/services/adminPreRegisteredService";

// ---------- LIST ----------
export function usePreRegisteredList(params?: {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: PreRegisteredStatus;
}) {
  return useQuery<Paginated<PreRegistered>>({
    queryKey: ["pre-registered-list", params],
    queryFn: () => listPreRegistered(params),
    // evita parpadeo entre páginas sin usar keepPreviousData importado
    placeholderData: (prev) => prev,
  });
}

// ---------- DETAIL ----------
export function usePreRegisteredDetail(id?: number) {
  return useQuery<PreRegistered>({
    queryKey: ["pre-registered-detail", id],
    queryFn: () => getPreRegistered(id as number),
    enabled: !!id,
  });
}

// ---------- CREATE ----------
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

// ---------- APPROVE (UI: APPROVED -> Backend: ACCEPTED) ----------
export function useApprovePreRegistered() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => updatePreRegisteredStatus(id, "APPROVED"),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["pre-registered-list"] });
      qc.invalidateQueries({ queryKey: ["pre-registered-detail"] });
      qc.invalidateQueries({ queryKey: ["students"] });
      qc.invalidateQueries({ queryKey: ["users"] });
    },
  });
}

// ---------- REJECT (UI: REJECTED -> Backend: REVOKED) ----------
export function useRejectPreRegistered() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: number; reason?: string }) =>
      updatePreRegisteredStatus(id, "REJECTED"),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["pre-registered-list"] });
      qc.invalidateQueries({ queryKey: ["pre-registered-detail"] });
    },
  });
}

// ---------- DELETE (sin DELETE real: manda REVOKED) ----------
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

export type {
  PreRegistered,
  PreRegisteredPayload,
  Paginated,
  PreRegisteredStatus,
};
