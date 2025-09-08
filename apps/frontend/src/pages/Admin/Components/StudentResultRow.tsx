// src/pages/Admin/components/StudentResultRow.tsx
// Importa React para crear componentes.
import React from 'react';
// Importa los tipos de datos Estudiante y Resultado para asegurar la consistencia.
import type { Estudiante, Resultado } from '../../../types/academico';

// Define las propiedades (props) que el componente recibirá.
type Props = {
  // El objeto del estudiante a mostrar.
  estudiante: Estudiante;
  // El objeto del resultado del estudiante. Es opcional, lo que indica que el estudiante podría no tener un resultado todavía.
  resultado?: Resultado; 
};

// Define el componente principal StudentResultRow.
export const StudentResultRow = ({ estudiante, resultado }: Props) => {
  // Asigna la nota del resultado a la variable `nota`. Si `resultado` es `undefined` o `null`, `nota` será `null`.
  const nota = resultado?.nota ?? null;
  // Determina el estado del estudiante basado en la nota.
  // Si la nota es `null`, el estado es 'Pendiente'.
  // Si la nota es 70 o más, el estado es 'Aprobado'.
  // De lo contrario, el estado es 'Reprobado'.
  const estado = nota === null ? 'Pendiente' : (nota >= 70 ? 'Aprobado' : 'Reprobado');

  // Función auxiliar para obtener la clase de color de texto según el estado.
  const getStatusColor = () => {
    switch (estado) {
      case 'Aprobado': return 'text-green-400';
      case 'Reprobado': return 'text-red-400';
      default: return 'text-slate-500';
    }
  };

  // Retorna la estructura JSX de la fila de la tabla.
  return (
    // Fila de la tabla con una animación de cambio de color al pasar el cursor.
    <tr className="transition-colors hover:bg-slate-800/50">
      {/* Celda para el nombre y apellido del estudiante. */}
      <td className="p-4 font-medium text-white">{estudiante.nombre} {estudiante.apellido}</td>
      {/* Celda para el correo del estudiante. */}
      <td className="p-4 text-slate-300">{estudiante.email}</td>
      {/* Celda para la nota. */}
      <td className="p-4">
        {/* Aplica el color del texto dinámicamente usando la función `getStatusColor`. */}
        <span className={`font-bold ${getStatusColor()}`}>
          {/* Muestra la nota con un símbolo de porcentaje si existe, de lo contrario muestra 'N/A'. */}
          {nota !== null ? `${nota}%` : 'N/A'}
        </span>
      </td>
      {/* Celda para el estado. */}
      <td className="p-4">
        {/* Muestra el estado en una etiqueta con estilo de "badge". */}
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
          // Aplica clases de color de fondo y texto dinámicamente según el estado.
          estado === 'Aprobado' ? 'bg-green-400/10 text-green-400' :
          estado === 'Reprobado' ? 'bg-red-400/10 text-red-400' :
          'bg-slate-400/10 text-slate-400'
        }`}>
          {/* Muestra el texto del estado (Aprobado, Reprobado, Pendiente). */}
          {estado}
        </span>
      </td>
    </tr>
  );
};