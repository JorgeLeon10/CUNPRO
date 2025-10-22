// src/pages/Admin/Paginas/StudentSearchAdmin.tsx
import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { FiSearch, FiFileText } from "react-icons/fi";
import { IoArrowBack } from "react-icons/io5";

import { http } from "@/services/http";
import type { Estudiante, ProgramCode } from "@/types/academico";
import { PROGRAM_LABEL } from "@/types/academico";

// ---------- UI helpers ----------
const ProgramBadge: React.FC<{ code?: ProgramCode }> = ({ code }) => {
  if (!code) return <span className="opacity-60">—</span>;
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-xs">
      <span className="font-mono">{code}</span>
      <span className="opacity-80">({PROGRAM_LABEL[code]})</span>
    </span>
  );
};

const formatDate = (iso?: string) => {
  if (!iso) return "—";
  try { return new Date(iso).toLocaleString(); } catch { return iso; }
};

// ---------- utils ----------
function unwrapArray<T = unknown>(res: unknown): T[] {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const anyRes = res as any;
  if (Array.isArray(anyRes)) return anyRes as T[];
  if (Array.isArray(anyRes?.data)) return anyRes.data as T[];
  if (Array.isArray(anyRes?.items)) return anyRes.items as T[];
  if (Array.isArray(anyRes?.results)) return anyRes.results as T[];
  return [];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapUserToEstudiante(u: any): Estudiante {
  return {
    id: String(u.id ?? u.cedula ?? u.email),
    nombre: u.name ?? "",
    apellido: u.lastName ?? "",
    email: u.email ?? "",
    documento: u.cedula ?? "",
    escuelaId: Number(u.schoolId ?? 0),
    programaId: Number(u.programId ?? 0),
    semestre: 0,                 // se usa como filtro en formularios, no viene del backend
    materiasAsignadas: [],       // no hay casos todavía
    programCode: undefined,      // si luego tienes mapping, colócalo aquí
    createdByUserId: u.createdByUserId ?? undefined,
    createdAt: u.createdAt ?? new Date().toISOString(),
    totalCredits: 0,
    creditosPorSemestre: {},
  };
}

// ---------- page ----------
const StudentSearchAdmin: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");

  // Traemos todos los usuarios (admins + students) y luego separamos
  const { data: users = [], isLoading, isError } = useQuery({
    queryKey: ["admin-users-all"],
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    queryFn: async (): Promise<any[]> => {
      const { data } = await http.get("/admin/users");
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return unwrapArray<any>(data);
    },
    staleTime: 60_000,
  });

  // Mapa de admins (para "Creado por")
  const adminById = useMemo(() => {
    const map = new Map<string, { name: string; email: string }>();
    users
      .filter((u) => String(u.role).toUpperCase() === "ADMIN")
      .forEach((a) => map.set(String(a.id), { name: a.name ?? "", email: a.email ?? "" }));
    return map;
  }, [users]);

  // Lista de estudiantes (desde /admin/users)
  const estudiantesBackend: Estudiante[] = useMemo(
    () =>
      users
        .filter((u) => String(u.role).toUpperCase() === "STUDENT")
        .map(mapUserToEstudiante),
    [users]
  );

  // Filtro de búsqueda
  const estudiantesFiltrados = useMemo<Estudiante[]>(() => {
    const lista = estudiantesBackend ?? [];
    const q = searchTerm.trim().toLowerCase();
    if (!q) return lista;

    return lista.filter((est) => {
      const creador = est.createdByUserId ? adminById.get(String(est.createdByUserId)) : undefined;
      return (
        est.nombre.toLowerCase().includes(q) ||
        est.apellido.toLowerCase().includes(q) ||
        est.email.toLowerCase().includes(q) ||
        String(est.id).includes(q) ||
        (est.documento?.toLowerCase?.().includes(q) ?? false) ||
        (est.programCode?.toLowerCase?.().includes(q) ?? false) ||
        (creador?.name?.toLowerCase?.().includes(q) ?? false) ||
        (creador?.email?.toLowerCase?.().includes(q) ?? false)
      );
    });
  }, [searchTerm, estudiantesBackend, adminById]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-slate-300">
        Cargando estudiantes…
      </div>
    );
  }
  if (isError) {
    return (
      <div className="flex min-h-screen items-center justify-center text-red-300">
        Error cargando usuarios del backend.
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-[#02013A] to-[#000085] p-4 text-white">
      <div className="w-full max-w-screen-2xl rounded-3xl border border-slate-800 bg-slate-900/30 p-8 shadow-2xl backdrop-blur-xl">
        <header className="mb-8">
          <button
            onClick={() => navigate(-1)}
            className="group mb-4 flex items-center gap-2 text-slate-400 hover:text-cyan-400"
          >
            <IoArrowBack />
            <span>Volver</span>
          </button>
          <h1 className="text-3xl font-bold">Búsqueda de Estudiantes y Reportes</h1>
          <p className="mt-1 text-slate-400">
            Encuentra a un estudiante para ver su proceso de homologación.
          </p>
        </header>

        {/* Buscador */}
        <div className="relative mb-8">
          <FiSearch className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Buscar por nombre, correo, ID, documento, código de programa o creador…"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-800 py-3 pl-12 pr-4 text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
          />
        </div>

        {/* Tabla */}
        <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/50">
          <table className="min-w-[980px] w-full text-left">
            <thead className="border-b border-slate-800 text-sm uppercase text-slate-400">
              <tr>
                <th className="p-4">Nombre</th>
                <th className="p-4">Correo</th>
                <th className="p-4">Programa</th>
                <th className="p-4">Creado por</th>
                <th className="p-4">Fecha de creación</th>
                <th className="p-4 text-center">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {estudiantesFiltrados.map((est) => {
                const creator = est.createdByUserId
                  ? adminById.get(String(est.createdByUserId))
                  : undefined;
                return (
                  <tr key={est.id} className="transition-colors hover:bg-slate-800/50">
                    <td className="p-4 font-medium text-white">
                      {est.nombre} {est.apellido}
                    </td>
                    <td className="p-4 text-slate-300">{est.email}</td>
                    <td className="p-4">
                      <ProgramBadge code={est.programCode as ProgramCode | undefined} />
                    </td>
                    <td className="p-4 text-slate-300">
                      {creator ? `${creator.name} • ${creator.email}` : "—"}
                    </td>
                    <td className="p-4 text-slate-300">{formatDate(est.createdAt)}</td>
                    <td className="p-4 text-center">
                      <button
                        onClick={() => navigate(`/admin/students/${est.id}`)}
                        className="inline-flex items-center gap-2 rounded-lg bg-cyan-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-cyan-500"
                      >
                        <FiFileText />
                        Ver Reporte
                      </button>
                    </td>
                  </tr>
                );
              })}

              {estudiantesFiltrados.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-slate-400">
                    No se encontraron resultados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default StudentSearchAdmin;
