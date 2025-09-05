// src/pages/Admin/Components/StudentList.tsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiPlus, FiEdit3, FiTrash2 } from 'react-icons/fi';
import { IoArrowBack } from 'react-icons/io5';

import type { Estudiante, ProgramCode } from '../../../types/academico';
import { PROGRAM_LABEL } from '../../../types/academico';
import { admins, materias } from '../../../types/mockData';
import { sumCreditsByMateriaId } from '@/types/credits';

type Props = {
  students: Estudiante[];
  onEdit: (student: Estudiante) => void;
  onAddNew: () => void;
  onDelete: (studentId: string) => void;
};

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
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
};

export const StudentList = ({ students, onEdit, onAddNew, onDelete }: Props) => {
  const navigate = useNavigate();

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="mb-8">
        <button
          onClick={() => navigate(-1)}
          className="group mb-6 flex items-center gap-2 text-slate-400 transition-colors hover:text-cyan-400"
        >
          <IoArrowBack className="h-5 w-5 transition-transform duration-300 group-hover:-translate-x-1" />
          <span>Volver</span>
        </button>

        <header className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-3xl font-bold text-white">Gestión de Casos de Equivalencia</h2>
            <p className="mt-1 text-slate-400">
              Registra y edita estudiantes con asignaciones según sus reglas específicas.
            </p>
          </div>

          <button
            onClick={onAddNew}
            className="group flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-2.5 font-semibold text-slate-900 shadow-lg shadow-cyan-500/20 transition-all duration-300 hover:bg-cyan-400"
          >
            <FiPlus className="transition-transform duration-300 group-hover:rotate-90" />
            Registrar Caso
          </button>
        </header>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/50">
        <table className="w-full text-left">
          <thead className="border-b border-slate-800 text-sm uppercase text-slate-400">
            <tr>
              <th className="p-4">Nombre</th>
              <th className="p-4">Correo</th>
              <th className="p-4">Documento</th>
              <th className="p-4">Programa</th>              {/* NUEVO */}
              <th className="p-4">Créditos</th>              {/* NUEVO */}
              <th className="p-4">Creado por</th>            {/* NUEVO */}
              <th className="p-4">Fecha de creación</th>     {/* NUEVO */}
              <th className="p-4 text-center">Acciones</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-800">
            {students.map((student) => {
              // Créditos: uso el valor guardado o lo calculo por materiasAsignadas
              const totalCredits =
                student.totalCredits ??
                sumCreditsByMateriaId(student.materiasAsignadas, materias);

              // Creador: resuelvo nombre/correo desde el mock de admins
              const creator =
                admins.find((a) => a.id === student.createdByUserId) || null;

              return (
                <tr key={student.id} className="transition-colors hover:bg-slate-800/50">
                  <td className="p-4 font-medium text-white">
                    {student.nombre} {student.apellido}
                  </td>
                  <td className="p-4 text-slate-300">{student.email}</td>
                  <td className="p-4 text-slate-300">{student.documento}</td>

                  {/* Programa (badge con code + label) */}
                  <td className="p-4">
                    <ProgramBadge code={student.programCode} />
                  </td>

                  {/* Créditos totales */}
                  <td className="p-4">
                    <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-emerald-300">
                      {totalCredits}
                    </span>
                  </td>

                  {/* Creado por */}
                  <td className="p-4 text-slate-300">
                    {creator ? `${creator.name} • ${creator.email}` : '—'}
                  </td>

                  {/* Fecha creación */}
                  <td className="p-4 text-slate-300">{formatDate(student.createdAt)}</td>

                  {/* Acciones */}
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
