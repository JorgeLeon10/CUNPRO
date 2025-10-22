// apps/frontend/src/pages/Admin/Pages/UsersAdmin.tsx
import { useSearchParams } from "react-router-dom";
<<<<<<< HEAD
import { useAdminUsers, type AdminUser } from "@/hooks/useAdminUsers";
import { useUpdateRole } from "@/hooks/useUpdateRole";
=======
import { useAdminUsers } from "@/hooks/useAdminUsers"; 
import { useUpdateRole } from "@/hooks/useUpdateRole";     
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
import type { Role } from "@/services/adminService";

function useListParams() {
  const [sp, setSp] = useSearchParams();
  const page = Number(sp.get("page") ?? 1);
  const pageSize = Number(sp.get("pageSize") ?? 10);
  const search = sp.get("search") ?? "";
  const role = (sp.get("role") as Role | null) ?? undefined;
  const sort = sp.get("sort") ?? "createdAt:desc";

  const set = (k: string, v?: string | number | null) => {
    const next = new URLSearchParams(sp);
    if (v === undefined || v === null || v === "") next.delete(k);
    else next.set(k, String(v));
    setSp(next, { replace: true });
  };

  return { params: { page, pageSize, search, role, sort }, set };
}

export default function UsersAdmin() {
  const { params, set } = useListParams();
  const { data, isLoading, isFetching } = useAdminUsers(params);
  const upd = useUpdateRole();
<<<<<<< HEAD

  const totalPages =
    data?.meta?.totalPages ??
    (data?.meta ? Math.max(1, Math.ceil(data.meta.total / data.meta.pageSize)) : 1);
=======
  const totalPages = data?.meta?.totalPages ?? 1;
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082

  return (
    <div className="p-6 space-y-4">
      <header className="flex flex-col md:flex-row md:items-center gap-3">
        <h1 className="text-2xl font-semibold">Usuarios</h1>
        <div className="ml-auto flex gap-2">
          <input
            placeholder="Buscar nombre o email…"
            className="border rounded px-3 py-2"
            defaultValue={params.search}
            onKeyDown={(e) => {
              if (e.key === "Enter") set("search", (e.target as HTMLInputElement).value);
            }}
          />
          <select
            className="border rounded px-3 py-2"
            value={params.role ?? ""}
            onChange={(e) => set("role", e.target.value || null)}
          >
            <option value="">Todos</option>
            <option value="ADMIN">ADMIN</option>
            <option value="STUDENT">STUDENT</option>
          </select>
          <select
            className="border rounded px-3 py-2"
            value={params.sort}
            onChange={(e) => set("sort", e.target.value)}
          >
            <option value="createdAt:desc">Recientes</option>
            <option value="createdAt:asc">Antiguos</option>
            <option value="name:asc">Nombre A-Z</option>
            <option value="name:desc">Nombre Z-A</option>
          </select>
        </div>
      </header>

      <div className="border rounded-lg overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left p-3">Nombre</th>
              <th className="text-left p-3">Email</th>
              <th className="text-left p-3">Rol</th>
              <th className="text-left p-3">Creado</th>
              <th className="text-right p-3">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td className="p-4" colSpan={5}>Cargando…</td></tr>
            ) : (data?.data ?? []).length === 0 ? (
              <tr><td className="p-4" colSpan={5}>Sin resultados</td></tr>
            ) : (
<<<<<<< HEAD
              (data!.data).map((u: AdminUser) => {
                const createdAtText = u.createdAt
                  ? new Date(u.createdAt as string | number | Date).toLocaleString()
                  : "—";

                return (
                  <tr key={String(u.id)} className="border-t">
                    <td className="p-3">{[u.name, u.lastName].filter(Boolean).join(" ") || "—"}</td>
                    <td className="p-3">{u.email}</td>
                    <td className="p-3">
                      <span className="px-2 py-1 border rounded-full">{u.role ?? "—"}</span>
                    </td>
                    <td className="p-3">{createdAtText}</td>
                    <td className="p-3 text-right">
                      <select
                        className="border rounded px-2 py-1"
                        defaultValue={String(u.role ?? "")}
                        disabled={upd.isPending}
                        onChange={(e) =>
                          upd.mutate({
                            id: Number(u.id),
                            role: e.target.value as Role,
                          })
                        }
                      >
                        <option value="ADMIN">ADMIN</option>
                        <option value="STUDENT">STUDENT</option>
                      </select>
                      {upd.isPending && <span className="ml-2 text-xs text-gray-500">Guardando…</span>}
                    </td>
                  </tr>
                );
              })
=======
              data!.data.map(u => (
                <tr key={u.id} className="border-t">
                  <td className="p-3">{[u.name, u.lastName].filter(Boolean).join(" ") || "—"}</td>
                  <td className="p-3">{u.email}</td>
                  <td className="p-3"><span className="px-2 py-1 border rounded-full">{u.role}</span></td>
                  <td className="p-3">{new Date(u.createdAt).toLocaleString()}</td>
                  <td className="p-3 text-right">
                    <select
                      className="border rounded px-2 py-1"
                      defaultValue={u.role}
                      disabled={upd.isPending}
                      onChange={(e) => upd.mutate({ id: u.id, role: e.target.value as Role })}
                    >
                      <option value="ADMIN">ADMIN</option>
                      <option value="STUDENT">STUDENT</option>
                    </select>
                    {upd.isPending && <span className="ml-2 text-xs text-gray-500">Guardando…</span>}
                  </td>
                </tr>
              ))
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
            )}
          </tbody>
        </table>
      </div>

      <footer className="flex items-center justify-between">
        <span className="text-sm text-gray-600">
          Página {params.page} de {totalPages} {isFetching && "(actualizando…)"}
        </span>
        <div className="flex gap-2">
          <button
            className="border rounded px-3 py-2 disabled:opacity-50"
            disabled={params.page <= 1}
            onClick={() => set("page", Math.max(1, params.page - 1))}
          >
            Anterior
          </button>
          <button
            className="border rounded px-3 py-2 disabled:opacity-50"
            disabled={params.page >= totalPages}
            onClick={() => set("page", params.page + 1)}
          >
            Siguiente
          </button>
          <select
            className="border rounded px-2 py-2"
            value={params.pageSize}
            onChange={(e) => set("pageSize", Number(e.target.value))}
          >
<<<<<<< HEAD
            {[10, 20, 50].map((n) => (
              <option key={n} value={n}>
                {n}/página
              </option>
            ))}
=======
            {[10, 20, 50].map(n => <option key={n} value={n}>{n}/página</option>)}
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
          </select>
        </div>
      </footer>
    </div>
  );
}
