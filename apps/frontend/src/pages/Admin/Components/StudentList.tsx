// src/pages/Admin/Components/StudentList.tsx
// Importa React.
import React from 'react';
// Importa `useNavigate` de React Router para la navegación programática.
import { useNavigate } from 'react-router-dom';
// Importa `motion` de Framer Motion para animaciones.
import { motion } from 'framer-motion';
// Importa los íconos necesarios para los botones.
import { FiPlus, FiEdit3, FiTrash2 } from 'react-icons/fi';
import { IoArrowBack } from 'react-icons/io5';
// Importa el tipo de dato `Estudiante` para asegurar el tipado de las props.
import type { Estudiante } from '../../../types/academico';

// Define las propiedades (`props`) que el componente espera recibir.
type Props = {
  students: Estudiante[]; // Lista de estudiantes a mostrar.
  onEdit: (student: Estudiante) => void; // Función para manejar la edición de un estudiante.
  onAddNew: () => void; // Función para manejar la adición de un nuevo estudiante.
  onDelete: (studentId: string) => void; // Función para manejar la eliminación de un estudiante.
};

// Componente funcional `StudentList` que recibe las props definidas.
export const StudentList = ({ students, onEdit, onAddNew, onDelete }: Props) => {
  const navigate = useNavigate();

  // Retorna el JSX para la interfaz de la lista de estudiantes.
  return (
    // `motion.div` para aplicar una animación de entrada simple (fade-in).
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="mb-8">
        {/* Botón para volver a la página anterior. */}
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
            <p className="mt-1 text-slate-400">Registra y edita estudiantes con asignaciones según sus reglas específicas.</p>
          </div>
          {/* Botón principal para agregar un nuevo estudiante. */}
          <button onClick={onAddNew} className="group flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-2.5 font-semibold text-slate-900 shadow-lg shadow-cyan-500/20 transition-all duration-300 hover:bg-cyan-400">
            <FiPlus className="transition-transform duration-300 group-hover:rotate-90" />
            Registrar Caso
          </button>
        </header>
      </div>
      
      {/* Contenedor de la tabla, con manejo de desbordamiento horizontal. */}
      <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/50">
        <table className="w-full text-left">
          {/* Encabezado de la tabla. */}
          <thead className="border-b border-slate-800 text-sm uppercase text-slate-400">
            <tr>
              <th className="p-4">Nombre</th>
              <th className="p-4">Correo</th>
              <th className="p-4">Documento</th>
              <th className="p-4 text-center">Acciones Administrativas</th>
            </tr>
          </thead>
          {/* Cuerpo de la tabla. */}
          <tbody className="divide-y divide-slate-800">
            {/* Mapea sobre el array de estudiantes para crear una fila por cada uno. */}
            {students.map(student => (
              <tr key={student.id} className="transition-colors hover:bg-slate-800/50">
                <td className="p-4 font-medium text-white">{student.nombre} {student.apellido}</td>
                <td className="p-4 text-slate-300">{student.email}</td>
                <td className="p-4 text-slate-300">{student.documento}</td>
                <td className="p-4">
                  <div className="flex items-center justify-center gap-4">
                    {/* Botón para editar el estudiante. Llama a la prop `onEdit`. */}
                    <button onClick={() => onEdit(student)} className="text-slate-400 transition-colors hover:text-cyan-400" title="Editar Estudiante">
                      <FiEdit3 size={18} />
                    </button>
                    {/* Botón para eliminar el estudiante. Llama a la prop `onDelete`. */}
                    <button onClick={() => onDelete(student.id)} className="text-slate-400 transition-colors hover:text-red-500" title="Eliminar Estudiante">
                      <FiTrash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
};