// apps/frontend/src/pages/Admin/Pages/UsersAdmin.tsx
import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { useAdminUsers } from "@/hooks/useAdminUsers";
import { useUpdateRole } from "@/hooks/useUpdateRole";
import type { Role } from "@/services/adminService";

/** Tipo mínimo para tipar la tabla sin romper si el hook cambia */
type AdminUser = {
  id: string | number;
  name?: string | null;
  lastName?: string | null;
  email: string;
  role: Role;
  createdAt: string | Date;
};

function useListParams() {
  const [sp, setSp] = useSearchParams();
  const page = Number(sp.get("page") ?? 1);
  const pageSize = Number(sp.get("pageSize") ?? 10);
  const search = sp.get("search") ?? "";
  const role = (sp.get("role") as Role | null) ?? undefined;
  const sort = (sp.get("sort") as string) ?? "createdAt:desc";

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

  // ⛳️ Hook sin parámetros y sin isLoading/isFetching/meta
  const usersResp = useAdminUsers(); // esperado: { data: AdminUser[]; loading: boolean; error?: unknown }
  // eslint-disable-next-line react-hooks/exhaustive-deps, @typescript-eslint/no-explicit-any
  const dataArr: AdminUser[] = Array.isArray((usersResp as any)?.data)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ? (usersResp as any).data
    : [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const isLoading: boolean = Boolean((usersResp as any)?.loading);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const isError: boolean = Boolean((usersResp as any)?.error);

  // 🔧 Update role: soporta ambas formas (función directa o mutation)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const upd = useUpdateRole() as any;
  const updateRole: (args: { id: AdminUser["id"]; role: Role }) => void =
    typeof upd === "function"
      ? upd
      : typeof upd?.mutate === "function"
      ? upd.mutate
      : () => {};
  const isUpdating: boolean = typeof upd === "object" && !!upd?.isPending;

  // 🔎 Filtro + orden + paginación en cliente (ya que no hay meta del server)
  const filteredSortedPaged = useMemo(() => {
    let arr = [...dataArr];

    // filtro por search
    const q = params.search.trim().toLowerCase();
    if (q) {
      arr = arr.filter((u) => {
        const full = [u.name, u.lastName, u.email].filter(Boolean).join(" ").toLowerCase();
        return full.includes(q);
      });
    }

    // filtro por role
    if (params.role) arr = arr.filter((u) => u.role === params.role);

    // orden
    const [field, dir] = params.sort.split(":") as [keyof AdminUser | "name", "asc" | "desc"];
    arr.sort((a, b) => {
      const va =
        field === "name"
          ? `${a.name ?? ""} ${a.lastName ?? ""}`.trim().toLowerCase()
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          : (a as any)?.[field];
      const vb =
        field === "name"
          ? `${b.name ?? ""} ${b.lastName ?? ""}`.trim().toLowerCase()
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          : (b as any)?.[field];

      // fechas
      if (field === "createdAt") {
        const ta = new Date(va).getTime();
        const tb = new Date(vb).getTime();
        return dir === "asc" ? ta - tb : tb - ta;
      }

      // strings/números
      if (typeof va === "string" && typeof vb === "string") {
        return dir === "asc" ? va.localeCompare(vb) : vb.localeCompare(va);
      }
      if (typeof va === "number" && typeof vb === "number") {
        return dir === "asc" ? va - vb : vb - va;
      }
      return 0;
    });

    // paginación
    const totalPages = Math.max(1, Math.ceil(arr.length / params.pageSize));
    const safePage = Math.min(Math.max(1, params.page), totalPages);
    const start = (safePage - 1) * params.pageSize;
    const pageItems = arr.slice(start, start + params.pageSize);

    return { items: pageItems, totalPages, safePage };
  }, [dataArr, params.page, params.pageSize, params.search, params.role, params.sort]);

  const { items, totalPages, safePage } = filteredSortedPaged;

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
              if (e.key === "Enter") {
                set("search", (e.target as HTMLInputElement).value);
                set("page", 1);
              }
            }}
          />
          <select
            className="border rounded px-3 py-2"
            value={params.role ?? ""}
            onChange={(e) => {
              set("role", e.target.value || null);
              set("page", 1);
            }}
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
              <tr>
                <td className="p-4" colSpan={5}>
                  Cargando…
                </td>
              </tr>
            ) : isError ? (
              <tr>
                <td className="p-4 text-red-600" colSpan={5}>
                  Error al cargar usuarios
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td className="p-4" colSpan={5}>
                  Sin resultados
                </td>
              </tr>
            ) : (
              items.map((u: AdminUser) => (
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                <tr key={u.id as any} className="border-t">
                  <td className="p-3">
                    {[u.name, u.lastName].filter(Boolean).join(" ") || "—"}
                  </td>
                  <td className="p-3">{u.email}</td>
                  <td className="p-3">
                    <span className="px-2 py-1 border rounded-full">{u.role}</span>
                  </td>
                  <td className="p-3">
                    {new Date(u.createdAt).toLocaleString()}
                  </td>
                  <td className="p-3 text-right">
                    <select
                      className="border rounded px-2 py-1"
                      defaultValue={u.role}
                      disabled={isUpdating}
                      onChange={(e) => updateRole({ id: u.id, role: e.target.value as Role })}
                    >
                      <option value="ADMIN">ADMIN</option>
                      <option value="STUDENT">STUDENT</option>
                    </select>
                    {isUpdating && (
                      <span className="ml-2 text-xs text-gray-500">Guardando…</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <footer className="flex items-center justify-between">
        <span className="text-sm text-gray-600">
          Página {safePage} de {totalPages} {isLoading ? "(cargando…)" : ""}
        </span>
        <div className="flex gap-2">
          <button
            className="border rounded px-3 py-2 disabled:opacity-50"
            disabled={safePage <= 1}
            onClick={() => set("page", Math.max(1, safePage - 1))}
          >
            Anterior
          </button>
          <button
            className="border rounded px-3 py-2 disabled:opacity-50"
            disabled={safePage >= totalPages}
            onClick={() => set("page", safePage + 1)}
          >
            Siguiente
          </button>
          <select
            className="border rounded px-2 py-2"
            value={params.pageSize}
            onChange={(e) => {
              set("pageSize", Number(e.target.value));
              set("page", 1);
            }}
          >
            {[10, 20, 50].map((n) => (
              <option key={n} value={n}>
                {n}/página
              </option>
            ))}
          </select>
        </div>
      </footer>
    </div>
  );
}
