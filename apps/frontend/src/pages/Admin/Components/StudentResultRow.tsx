// src/pages/Admin/components/StudentResultRow.tsx
// Importa React para la creación de componentes.
import React from "react";
// Importa tipos de datos y constantes del sistema.
import type {
  Estudiante,
  Resultado,
  ProgramCode,
} from "../../../types/academico";
import { PROGRAM_LABEL } from "../../../types/academico";

// Define las propiedades (props) que el componente recibirá.
type Props = {
  estudiante: Estudiante; // Objeto del estudiante.
  resultado?: Resultado; // Objeto de resultado (puede ser opcional si no hay nota).
};

// Componente de una fila para la tabla de resultados de estudiantes.
export const StudentResultRow = ({ estudiante, resultado }: Props) => {
  // Extrae la nota del resultado o asigna `null` si no existe.
  const nota = resultado?.nota ?? null;
  // Determina el estado del estudiante basado en la nota.
  const estado =
    nota === null ? "Pendiente" : nota >= 70 ? "Aprobado" : "Reprobado";

  // Función para obtener la clase CSS del color de la nota.
  const getStatusColor = () => {
    switch (estado) {
      case "Aprobado":
        return "text-green-400";
      case "Reprobado":
        return "text-red-400";
      default:
        return "text-slate-500";
    }
  };

  return (
    // Fila de la tabla con efecto de hover.
    <tr className="transition-colors hover:bg-slate-800/50">
      {/* Celda del nombre completo del estudiante */}
      <td className="p-4 font-medium text-white">
        {estudiante.nombre} {estudiante.apellido}
      </td>

      {/* Celda del correo electrónico */}
      <td className="p-4 text-slate-300">{estudiante.email}</td>

      {/* Celda del nivel del programa. Usa una constante para obtener la etiqueta. */}
      <td className="p-4 text-slate-300">
        {PROGRAM_LABEL[estudiante.programCode as ProgramCode] ?? "N/A"}
      </td>

      {/* Celda de la nota. Muestra 'N/A' si la nota es null. */}
      <td className="p-4">
        <span className={`font-bold ${getStatusColor()}`}>
          {nota !== null ? `${nota}%` : "N/A"}
        </span>
      </td>

      {/* Celda del estado (Aprobado, Reprobado, Pendiente) con un distintivo visual. */}
      <td className="p-4">
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            estado === "Aprobado"
              ? "bg-green-400/10 text-green-400"
              : estado === "Reprobado"
                ? "bg-red-400/10 text-red-400"
                : "bg-slate-400/10 text-slate-400"
          }`}
        >
          {estado}
        </span>
      </td>
    </tr>
  );
};
