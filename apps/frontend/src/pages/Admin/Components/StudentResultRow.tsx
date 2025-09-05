// src/pages/Admin/components/StudentResultRow.tsx
import React from 'react';
// Importamos tipos y helpers
import type { Estudiante, Resultado, ProgramCode } from '../../../types/academico';
import { PROGRAM_LABEL } from '../../../types/academico';

type Props = {
  estudiante: Estudiante;
  resultado?: Resultado; 
};

export const StudentResultRow = ({ estudiante, resultado }: Props) => {
  const nota = resultado?.nota ?? null;
  const estado = nota === null ? 'Pendiente' : (nota >= 70 ? 'Aprobado' : 'Reprobado');

  const getStatusColor = () => {
    switch (estado) {
      case 'Aprobado': return 'text-green-400';
      case 'Reprobado': return 'text-red-400';
      default: return 'text-slate-500';
    }
  };

  return (
    <tr className="transition-colors hover:bg-slate-800/50">
      {/* Nombre y Apellido */}
      <td className="p-4 font-medium text-white">
        {estudiante.nombre} {estudiante.apellido}
      </td>

      {/* Correo */}
      <td className="p-4 text-slate-300">{estudiante.email}</td>

      {/* Nuevo: Nivel del programa */}
      <td className="p-4 text-slate-300">
        {PROGRAM_LABEL[estudiante.programCode as ProgramCode] ?? 'N/A'}
      </td>

      {/* Nota */}
      <td className="p-4">
        <span className={`font-bold ${getStatusColor()}`}>
          {nota !== null ? `${nota}%` : 'N/A'}
        </span>
      </td>

      {/* Estado */}
      <td className="p-4">
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            estado === 'Aprobado'
              ? 'bg-green-400/10 text-green-400'
              : estado === 'Reprobado'
              ? 'bg-red-400/10 text-red-400'
              : 'bg-slate-400/10 text-slate-400'
          }`}
        >
          {estado}
        </span>
      </td>
    </tr>
  );
};
