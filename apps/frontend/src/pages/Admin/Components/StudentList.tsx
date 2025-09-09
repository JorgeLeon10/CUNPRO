// src/pages/Admin/Components/StudentList.tsx
// Importa React y el hook `useNavigate` para la navegación.
import React from "react";
import { useNavigate } from "react-router-dom";
// Importa `motion` de Framer Motion para animaciones.
import { motion } from "framer-motion";
// Importa los íconos para los botones.
import { FiPlus, FiEdit3, FiTrash2 } from "react-icons/fi";
import { IoArrowBack } from "react-icons/io5";

// Importa los tipos de datos y los datos de prueba (`mockData`).
import type { Estudiante, ProgramCode } from "../../../types/academico";
import { PROGRAM_LABEL } from "../../../types/academico";
import { admins, materias } from "../../../types/mockData";
// Importa la función para calcular créditos.
import { sumCreditsByMateriaId } from "@/types/credits";

// Define las propiedades (`props`) que el componente recibirá de su padre.
type Props = {
  students: Estudiante[]; // Array de estudiantes a mostrar.
  onEdit: (student: Estudiante) => void; // Función para manejar la edición.
  onAddNew: () => void; // Función para abrir el formulario de nuevo estudiante.
  onDelete: (studentId: string) => void; // Función para eliminar un estudiante.
};

// Componente pequeño para mostrar la etiqueta del programa.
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

// Componente principal de la lista de estudiantes.
export const StudentList = ({
  students,
  onEdit,
  onAddNew,
  onDelete,
}: Props) => {
  const navigate = useNavigate();

  return (
    // Usa `motion.div` para una animación de entrada de desvanecimiento.
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="mb-8">
        {/* Botón de volver */}
        <button
          onClick={() => navigate(-1)}
          className="group mb-6 flex items-center gap-2 text-slate-400 transition-colors hover:text-cyan-400"
        >
          <IoArrowBack className="h-5 w-5 transition-transform duration-300 group-hover:-translate-x-1" />
          <span>Volver</span>
        </button>

        {/* Encabezado de la página */}
        <header className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-3xl font-bold text-white">
              Gestión de Casos de Equivalencia
            </h2>
            <p className="mt-1 text-slate-400">
              Registra y edita estudiantes con asignaciones según sus reglas
              específicas.
            </p>
          </div>

          {/* Botón para registrar un nuevo caso */}
          <button
            onClick={onAddNew}
            className="group flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-2.5 font-semibold text-slate-900 shadow-lg shadow-cyan-500/20 transition-all duration-300 hover:bg-cyan-400"
          >
            <FiPlus className="transition-transform duration-300 group-hover:rotate-90" />
            Registrar Caso
          </button>
        </header>
      </div>

      {/* Tabla de estudiantes */}
      <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/50">
        <table className="w-full text-left">
          <thead className="border-b border-slate-800 text-sm uppercase text-slate-400">
            <tr>
              <th className="p-4">Nombre</th>
              <th className="p-4">Correo</th>
              <th className="p-4">Documento</th>
              <th className="p-4">Programa</th>
              <th className="p-4">Créditos</th>
              <th className="p-4">Creado por</th>
              <th className="p-4">Fecha de creación</th>
              <th className="p-4 text-center">Acciones</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-800">
            {/* Mapea los estudiantes para crear las filas de la tabla */}
            {students.map((student) => {
              // Calcula los créditos si no están ya guardados en el objeto del estudiante.
              const totalCredits =
                student.totalCredits ??
                sumCreditsByMateriaId(student.materiasAsignadas, materias);

              // Encuentra al administrador que creó el registro.
              const creator =
                admins.find((a) => a.id === student.createdByUserId) || null;

              return (
                <tr
                  key={student.id}
                  className="transition-colors hover:bg-slate-800/50"
                >
                  <td className="p-4 font-medium text-white">
                    {student.nombre} {student.apellido}
                  </td>
                  <td className="p-4 text-slate-300">{student.email}</td>
                  <td className="p-4 text-slate-300">{student.documento}</td>

                  {/* Muestra la etiqueta del programa usando el componente `ProgramBadge`. */}
                  <td className="p-4">
                    <ProgramBadge code={student.programCode} />
                  </td>

                  {/* Muestra el total de créditos. */}
                  <td className="p-4">
                    <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-emerald-300">
                      {totalCredits}
                    </span>
                  </td>

                  {/* Muestra el nombre y correo del creador. */}
                  <td className="p-4 text-slate-300">
                    {creator ? `${creator.name} • ${creator.email}` : "—"}
                  </td>

                  {/* Muestra la fecha de creación formateada. */}
                  <td className="p-4 text-slate-300">
                    {formatDate(student.createdAt)}
                  </td>

                  {/* Botones de acción (Editar y Eliminar). */}
                  <td className="p-4">
                    <div className="flex items-center justify-center gap-4">
                      <button
                        onClick={() => onEdit(student)}
                        className="text-slate-400 transition-colors hover:text-cyan-400"
                        title="Editar Estudiante"
                      >
                        <FiEdit3 size={18} />
                      </button>
                      <button
                        onClick={() => onDelete(student.id)}
                        className="text-slate-400 transition-colors hover:text-red-500"
                        title="Eliminar Estudiante"
                      >
                        <FiTrash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}

            {/* Mensaje si la lista de estudiantes está vacía. */}
            {students.length === 0 && (
              <tr>
                <td colSpan={8} className="p-6 text-center text-slate-400">
                  No hay estudiantes registrados aún.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
};
