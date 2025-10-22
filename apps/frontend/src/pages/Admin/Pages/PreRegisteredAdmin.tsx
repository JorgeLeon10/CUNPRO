// src/pages/Admin/Pages/PreRegisteredAdmin.tsx
<<<<<<< HEAD
import { useMemo, useState } from "react";
=======
import React, { useMemo, useState } from "react";
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
import {
  usePreRegisteredList,
  usePreRegisteredDetail,
  useApprovePreRegistered,
  useRejectPreRegistered,
  useDeletePreRegistered,
  type PreRegisteredStatus,
} from "@/hooks/usePreRegistered";
import { useAdminSubjectsByProgram } from "@/hooks/useAdminSubjectsByProgram";

<<<<<<< HEAD
=======
// Estado “visual” (UI) — aceptamos ACCEPTED del backend y lo pintamos como APPROVED
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
type UIStatus = "PENDING" | "APPROVED" | "REJECTED" | "ACCEPTED";

const statusColors: Record<UIStatus, string> = {
  PENDING: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  APPROVED: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
<<<<<<< HEAD
  ACCEPTED: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  REJECTED: "bg-rose-500/15 text-rose-300 border-rose-500/30",
};

export default function PreRegisteredAdmin() {
=======
  ACCEPTED: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30", // <- mapea igual que approved
  REJECTED: "bg-rose-500/15 text-rose-300 border-rose-500/30",
};

export function PreRegisteredAdmin() {
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<PreRegisteredStatus | "ALL">("ALL");
  const [detailId, setDetailId] = useState<number | undefined>(undefined);

  const { data, isLoading, isError } = usePreRegisteredList({
    page,
    pageSize,
    search: search.trim() || undefined,
    status: status === "ALL" ? undefined : status,
  });

<<<<<<< HEAD
  // Firmas actuales de tus hooks:
  // - approve: (id: number)
  // - reject: ({ id: number })
  // - delete: (id: number)
=======
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
  const approveMut = useApprovePreRegistered();
  const rejectMut = useRejectPreRegistered();
  const deleteMut = useDeletePreRegistered();

  const rows = useMemo(() => data?.data ?? [], [data]);
  const meta = data?.meta;

<<<<<<< HEAD
=======
  // Detalle
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
  const { data: detail, isFetching: detailLoading } = usePreRegisteredDetail(detailId);

  // Materias del programa para créditos del detalle
  const programIdForSubjects = detail?.programId ?? 0;
  const { data: subjectsOfProgram } = useAdminSubjectsByProgram(programIdForSubjects);

  const subjectMap = useMemo(() => {
    const m = new Map<number, { id: number; credits: number; name: string }>();
    (subjectsOfProgram ?? []).forEach((s: any) =>
      m.set(Number(s.id), {
        id: Number(s.id),
        credits: Number(s.credits || s.creditos || 0),
        name: s.name || s.nombre || `Materia #${s.id}`,
      }),
    );
    return m;
  }, [subjectsOfProgram]);

  const selectedSubjectIds =
    detail?.preRegisteredSubjects?.map((s) => Number(s.subjectId)) ?? [];

  const selectedCredits = useMemo(
    () =>
      selectedSubjectIds.reduce(
        (acc, id) => acc + (subjectMap.get(Number(id))?.credits ?? 0),
        0,
      ),
    [selectedSubjectIds, subjectMap],
  );

  const onApprove = (id: number) => {
    if (!confirm("¿Aprobar este pre-registro? Esto creará el usuario.")) return;
    approveMut.mutate(id, {
      onSuccess: () => alert("Aprobado y promovido a usuario ✅"),
<<<<<<< HEAD
      onError: (e: any) => alert(e?.response?.data?.message ?? "Error al aprobar"),
=======
      onError: (e: any) =>
        alert(e?.response?.data?.message ?? "Error al aprobar"),
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
    });
  };

  const onReject = (id: number) => {
<<<<<<< HEAD
    // Si luego quieres enviar 'reason', adapta el hook para aceptarlo.
    rejectMut.mutate(
      { id },
      {
        onSuccess: () => alert("Rechazado correctamente."),
        onError: (e: any) => alert(e?.response?.data?.message ?? "Error al rechazar"),
=======
    const reason = prompt("Motivo de rechazo (opcional):") ?? undefined;
    rejectMut.mutate(
      { id, reason },
      {
        onSuccess: () => alert("Rechazado correctamente."),
        onError: (e: any) =>
          alert(e?.response?.data?.message ?? "Error al rechazar"),
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
      },
    );
  };

  const onDelete = (id: number) => {
    if (!confirm("¿Eliminar este pre-registro? Esta acción no se puede deshacer.")) return;
    deleteMut.mutate(id, {
      onSuccess: () => {
        if (detailId === id) setDetailId(undefined);
        alert("Pre-registro eliminado.");
      },
<<<<<<< HEAD
      onError: (e: any) => alert(e?.response?.data?.message ?? "Error al eliminar"),
    });
  };

  const toUIStatus = (s: string): UIStatus =>
    (s === "ACCEPTED" ? "APPROVED" : (s as UIStatus));

=======
      onError: (e: any) =>
        alert(e?.response?.data?.message ?? "Error al eliminar"),
    });
  };

  // Normalizador visual de estado (si backend devuelve ACCEPTED, mostramos “APPROVED”)
  const toUIStatus = (s: string): UIStatus =>
    (s === "ACCEPTED" ? "APPROVED" : (s as UIStatus));

  // ¿Se puede aprobar?
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
  const canApprove = (s: string) => s === "PENDING";

  return (
    <div className="p-6">
      <header className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-white">Pre-registrados</h1>

        <div className="flex flex-wrap gap-3">
          <input
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Buscar por email/cedula…"
            className="input-style w-64"
          />
          <select
            value={status}
            onChange={(e) => {
              setPage(1);
              setStatus(e.target.value as any);
            }}
            className="input-style"
          >
            <option value="ALL" className="text-black">Todos</option>
            <option value="PENDING" className="text-black">Pendientes</option>
            <option value="APPROVED" className="text-black">Aprobados</option>
            <option value="REJECTED" className="text-black">Rechazados</option>
          </select>
        </div>
      </header>

      <section className="rounded-xl border border-slate-800 bg-slate-900">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-800">
            <thead>
              <tr className="bg-slate-800/50 text-slate-300">
                <th className="px-4 py-2 text-left">Email</th>
                <th className="px-4 py-2 text-left">Cédula</th>
                <th className="px-4 py-2 text-left">Programa</th>
                <th className="px-4 py-2 text-left">Semestre</th>
                <th className="px-4 py-2 text-left">Estado</th>
                <th className="px-4 py-2 text-left">Creado</th>
                <th className="px-4 py-2 text-right">Acciones</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800">
              {isLoading && (
                <tr>
                  <td colSpan={7} className="px-4 py-6 text-center text-slate-400">
                    Cargando…
                  </td>
                </tr>
              )}

              {isError && !isLoading && (
                <tr>
                  <td colSpan={7} className="px-4 py-6 text-center text-rose-300">
                    Error al cargar la lista.
                  </td>
                </tr>
              )}

              {!isLoading && rows.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-6 text-center text-slate-400">
                    No hay resultados
                  </td>
                </tr>
              )}

              {rows.map((r) => {
                const uiStatus = toUIStatus(r.status);
                return (
                  <tr key={r.id} className="hover:bg-slate-800/40">
                    <td className="px-4 py-2">{r.email}</td>
                    <td className="px-4 py-2">{r.cedula}</td>
                    <td className="px-4 py-2">#{r.programId}</td>
                    <td className="px-4 py-2">{r.semester}</td>
                    <td className="px-4 py-2">
                      <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusColors[uiStatus]}`}>
                        {uiStatus}
                      </span>
                    </td>
                    <td className="px-4 py-2">{new Date(r.createdAt).toLocaleString()}</td>

                    <td className="px-4 py-2">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => setDetailId(r.id)}
                          className="rounded border border-slate-700 px-3 py-1 text-sm font-semibold text-slate-200 hover:bg-slate-800"
                        >
                          Detalles
                        </button>

                        <button
                          onClick={() => onApprove(r.id)}
                          disabled={!canApprove(r.status) || approveMut.isPending}
                          className="rounded bg-emerald-500/90 px-3 py-1 text-sm font-semibold text-slate-900 disabled:opacity-40"
                        >
                          {approveMut.isPending ? "…" : "Aprobar"}
                        </button>

                        <button
                          onClick={() => onReject(r.id)}
                          disabled={!canApprove(r.status) || rejectMut.isPending}
                          className="rounded bg-rose-500/90 px-3 py-1 text-sm font-semibold text-slate-900 disabled:opacity-40"
                        >
                          {rejectMut.isPending ? "…" : "Rechazar"}
                        </button>

                        <button
                          onClick={() => onDelete(r.id)}
                          disabled={deleteMut.isPending}
                          className="rounded bg-slate-700 px-3 py-1 text-sm font-semibold text-slate-200 hover:bg-slate-600 disabled:opacity-40"
                        >
                          {deleteMut.isPending ? "…" : "Eliminar"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {!!meta && (
          <div className="flex items-center justify-between border-t border-slate-800 p-3 text-sm text-slate-300">
            <span>
              Página {meta.page} de {meta.totalPages} — {meta.total} resultados
            </span>
            <div className="flex gap-2">
              <button
                className="rounded border border-slate-700 px-2 py-1 disabled:opacity-40"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Anterior
              </button>
              <button
                className="rounded border border-slate-700 px-2 py-1 disabled:opacity-40"
                disabled={meta.page >= meta.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Siguiente
              </button>
            </div>
          </div>
        )}
      </section>

      {/* -------- DRAWER DE DETALLE -------- */}
      {detailId && (
        <div className="fixed inset-0 z-50 flex">
          <div className="flex-1 bg-black/50" onClick={() => setDetailId(undefined)} />
          <aside className="w-full max-w-md overflow-y-auto border-l border-slate-800 bg-slate-900 p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">Detalle del pre-registro</h2>
              <button
                onClick={() => setDetailId(undefined)}
                className="rounded border border-slate-700 px-3 py-1 text-sm text-slate-200 hover:bg-slate-800"
              >
                Cerrar
              </button>
            </div>

            {detailLoading && <p className="text-slate-400">Cargando…</p>}

            {!detailLoading && detail && (
              <div className="space-y-3 text-slate-200">
                <div><span className="text-slate-400">Email:</span> {detail.email}</div>
                <div><span className="text-slate-400">Cédula:</span> {detail.cedula}</div>
                <div><span className="text-slate-400">Programa:</span> #{detail.programId}</div>
                <div><span className="text-slate-400">Semestre:</span> {detail.semester}</div>
                <div>
                  <span className="text-slate-400">Estado:</span>{" "}
                  {toUIStatus(detail.status)}
                </div>
                <div><span className="text-slate-400">Creado:</span> {new Date(detail.createdAt).toLocaleString()}</div>

                <div>
                  <span className="text-slate-400">Creado por:</span>{" "}
                  {detail.createdByUser?.name || detail.createdByUser?.lastName
                    ? `${detail.createdByUser?.name ?? ""} ${detail.createdByUser?.lastName ?? ""}`.trim()
                    : detail.createdByUser?.email ?? "—"}
                </div>

                <hr className="my-3 border-slate-800" />

                <div className="font-semibold">Materias seleccionadas</div>
                <div className="text-sm text-slate-300">Total materias: {selectedSubjectIds.length}</div>
                <div className="text-sm text-slate-300">Créditos estimados: {selectedCredits}</div>

                {selectedSubjectIds.length > 0 && (
                  <ul className="mt-2 max-h-48 space-y-1 overflow-y-auto text-sm text-slate-300">
                    {selectedSubjectIds.map((id) => {
                      const s = subjectMap.get(Number(id));
                      return (
                        <li key={id} className="flex justify-between">
                          <span>{s?.name ?? `Materia #${id}`}</span>
                          <span className="text-slate-400">{s?.credits ?? 0} cr</span>
                        </li>
                      );
                    })}
                  </ul>
                )}

                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    onClick={() => onApprove(detail.id)}
                    disabled={!canApprove(detail.status) || approveMut.isPending}
                    className="rounded bg-emerald-500/90 px-3 py-2 text-sm font-semibold text-slate-900 disabled:opacity-40"
                  >
                    {approveMut.isPending ? "…" : "Aprobar"}
                  </button>
                  <button
                    onClick={() => onReject(detail.id)}
                    disabled={!canApprove(detail.status) || rejectMut.isPending}
                    className="rounded bg-rose-500/90 px-3 py-2 text-sm font-semibold text-slate-900 disabled:opacity-40"
                  >
                    {rejectMut.isPending ? "…" : "Rechazar"}
                  </button>
                  <button
                    onClick={() => onDelete(detail.id)}
                    disabled={deleteMut.isPending}
                    className="rounded bg-slate-700 px-3 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-600 disabled:opacity-40"
                  >
                    {deleteMut.isPending ? "…" : "Eliminar"}
                  </button>
                </div>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
<<<<<<< HEAD
=======

// Default export
export default PreRegisteredAdmin;
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
