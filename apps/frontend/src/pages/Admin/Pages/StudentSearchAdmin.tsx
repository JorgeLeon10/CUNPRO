// src/pages/Admin/Paginas/StudentSearchAdmin.tsx
// Importa hooks de React: `useState` para el estado de la búsqueda y `useMemo` para optimizar el filtrado.
import React, { useState, useMemo } from "react";
// Importa `useNavigate` para redirigir a la página de detalles del estudiante.
import { useNavigate } from "react-router-dom";
// Importa íconos de búsqueda y reporte.
import { FiSearch, FiFileText } from "react-icons/fi";
import { IoArrowBack } from "react-icons/io5";

// Importa los datos de prueba de estudiantes y administradores.
import {
  estudiantes as todosLosEstudiantes,
  admins,
} from "../../../types/mockData";
// Importa los tipos de datos y las etiquetas de los programas.
import type { Estudiante, ProgramCode } from "../../../types/academico";
import { PROGRAM_LABEL } from "../../../types/academico";

// Componente para mostrar la etiqueta del programa.
const ProgramBadge: React.FC<{ code?: ProgramCode }> = ({ code }) => {
  if (!code) return <span className="opacity-60">—</span>;
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-xs">
      <span className="font-mono">{code}</span>
      <span className="opacity-80">({PROGRAM_LABEL[code]})</span>
    </span>
  );
};

// Función utilitaria para formatear una fecha ISO a una cadena legible.
const formatDate = (iso?: string) => {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
};

// Componente principal de la página de búsqueda.
const StudentSearchAdmin: React.FC = () => {
  const navigate = useNavigate();
  // Estado para guardar el texto que el usuario ingresa en la barra de búsqueda.
  const [searchTerm, setSearchTerm] = useState("");

  // Crea un mapa de administradores para una búsqueda rápida por ID.
  // Se memoriza con `useMemo` para que solo se cree una vez.
  const adminById = useMemo(() => {
    const map = new Map<string, { name: string; email: string }>();
    admins.forEach((a) => map.set(a.id, { name: a.name, email: a.email }));
    return map;
  }, []); // Dependencia vacía: se ejecuta solo en el montaje inicial.

  // Filtra la lista de estudiantes basándose en el término de búsqueda.
  // Se memoriza con `useMemo` para evitar el re-filtrado en cada renderizado.
  const estudiantesFiltrados = useMemo<Estudiante[]>(() => {
    const lista = (todosLosEstudiantes as Estudiante[]) ?? [];
    const q = searchTerm.trim().toLowerCase();
    if (!q) return lista; // Si no hay término, devuelve la lista completa.

    return lista.filter((est) => {
      // Busca el creador del estudiante usando el mapa optimizado.
      const creador = est.createdByUserId
        ? adminById.get(est.createdByUserId)
        : undefined;
      // Define la lógica de coincidencia, buscando en múltiples campos.
      const hayCoincidencia =
        est.nombre.toLowerCase().includes(q) ||
        est.apellido.toLowerCase().includes(q) ||
        est.email.toLowerCase().includes(q) ||
        String(est.id).includes(q) ||
        (est.documento?.toLowerCase?.().includes(q) ?? false) ||
        (est.programCode?.toLowerCase?.().includes(q) ?? false) ||
        (creador?.name?.toLowerCase?.().includes(q) ?? false) ||
        (creador?.email?.toLowerCase?.().includes(q) ?? false);

      return hayCoincidencia;
    });
  }, [searchTerm, adminById]); // Dependencias: se ejecuta cuando el término de búsqueda o el mapa de admins cambian.

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-[#02013A] to-[#000085] p-4 text-white">
      <div className="w-full max-w-screen-2xl rounded-3xl border border-slate-800 bg-slate-900/30 p-8 shadow-2xl backdrop-blur-xl">
        <header className="mb-8">
          {/* Botón para volver a la página anterior. */}
          <button
            onClick={() => navigate(-1)}
            className="group mb-4 flex items-center gap-2 text-slate-400 hover:text-cyan-400"
          >
            <IoArrowBack />
            <span>Volver</span>
          </button>
          <h1 className="text-3xl font-bold">
            Búsqueda de Estudiantes y Reportes
          </h1>
          <p className="mt-1 text-slate-400">
            Encuentra a un estudiante para ver su proceso de homologación.
          </p>
        </header>

        {/* Barra de búsqueda interactiva */}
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

        {/* Tabla de resultados filtrados */}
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
              {/* Mapea y renderiza los estudiantes filtrados */}
              {estudiantesFiltrados.map((est) => {
                const creator = est.createdByUserId
                  ? adminById.get(est.createdByUserId)
                  : undefined;
                return (
                  <tr
                    key={est.id}
                    className="transition-colors hover:bg-slate-800/50"
                  >
                    <td className="p-4 font-medium text-white">
                      {est.nombre} {est.apellido}
                    </td>
                    <td className="p-4 text-slate-300">{est.email}</td>
                    <td className="p-4">
                      <ProgramBadge
                        code={est.programCode as ProgramCode | undefined}
                      />
                    </td>
                    <td className="p-4 text-slate-300">
                      {creator ? `${creator.name} • ${creator.email}` : "—"}
                    </td>
                    <td className="p-4 text-slate-300">
                      {formatDate(est.createdAt)}
                    </td>
                    <td className="p-4 text-center">
                      <button
                        // Botón que navega a la página de detalles del estudiante.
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
              {/* Mensaje si no hay resultados */}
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
