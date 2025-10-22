<<<<<<< HEAD
// src/hooks/usePreRegistered.ts
import { useMutation, useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
=======
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
import {
  listPreRegistered,
  getPreRegistered,
  updatePreRegisteredStatus,
  createPreRegistered,
<<<<<<< HEAD
  deletePreRegistered,                 // ← asegúrate de que el service lo exporte
=======
  deletePreRegistered,
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
  type PreRegisteredPayload,
  type PreRegistered,
  type Paginated,
  type PreRegisteredStatus,
} from "@/services/adminPreRegisteredService";

<<<<<<< HEAD
// LIST
=======
// ---------- LIST ----------
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
export function usePreRegisteredList(params?: {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: PreRegisteredStatus;
}) {
  return useQuery<Paginated<PreRegistered>>({
    queryKey: ["pre-registered-list", params],
    queryFn: () => listPreRegistered(params),
<<<<<<< HEAD
    placeholderData: keepPreviousData,
  });
}

=======
    // evita parpadeo entre páginas sin usar keepPreviousData importado
    placeholderData: (prev) => prev,
  });
}

// ---------- DETAIL ----------
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
export function usePreRegisteredDetail(id?: number) {
  return useQuery<PreRegistered>({
    queryKey: ["pre-registered-detail", id],
    queryFn: () => getPreRegistered(id as number),
    enabled: !!id,
  });
}

<<<<<<< HEAD
=======
// ---------- CREATE ----------
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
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

<<<<<<< HEAD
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

=======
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
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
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

<<<<<<< HEAD
export type { PreRegistered, PreRegisteredPayload, Paginated, PreRegisteredStatus };
=======
export type {
  PreRegistered,
  PreRegisteredPayload,
  Paginated,
  PreRegisteredStatus,
};
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
