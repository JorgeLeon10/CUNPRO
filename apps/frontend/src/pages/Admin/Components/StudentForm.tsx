// src/pages/Admin/components/StudentForm.tsx
// Importa React y sus hooks useState y useMemo para manejar el estado y la memorización de datos, respectivamente.
import React, { useState, useMemo } from 'react';
// Importa motion de 'framer-motion' para aplicar animaciones a los elementos del formulario.
import { motion } from 'framer-motion';
// Importa el ícono de la 'x' de react-icons para el botón de cerrar.
import { FiX } from 'react-icons/fi';
// Importa datos de prueba para escuelas, programas y materias.
import { escuelas, programas, materias } from '../../../types/mockData';
// Importa el tipo de dato Estudiante para asegurar la consistencia de los datos.
import type { Estudiante } from '../../../types/academico';

// Define las propiedades (props) que el componente recibirá.
type Props = {
  // Objeto de estudiante a editar, puede ser null si es un nuevo registro.
  studentToEdit: Estudiante | null;
  // Función para guardar los cambios del estudiante.
  onSave: (student: Estudiante) => void;
  // Función para cancelar la operación y cerrar el formulario.
  onCancel: () => void;
};

// Define el componente principal StudentForm.
export const StudentForm = ({ studentToEdit, onSave, onCancel }: Props) => {
  // Usa el hook useState para gestionar el estado del formulario (formData).
  // Inicializa el estado con los datos del estudiante a editar o con valores por defecto si es un nuevo estudiante.
  const [formData, setFormData] = useState<Estudiante>(
    studentToEdit || {
      // Si no hay studentToEdit, crea un nuevo estudiante con un ID único.
      id: Date.now().toString(),
      nombre: '',
      apellido: '',
      email: '',
      documento: '',
      escuelaId: 0,
      programaId: 0,
      semestre: 0,
      materiasAsignadas: [],
    }
  );

  // Usa useMemo para memorizar los programas disponibles.
  // Esto evita que la lista de programas se recalcule en cada renderizado
  // a menos que cambie el ID de la escuela seleccionada.
  const programasDisponibles = useMemo(() =>
    programas.filter(p => p.escuelaId === Number(formData.escuelaId)),
    [formData.escuelaId]
  );

  // Usa useMemo para memorizar las materias disponibles.
  // La lista se filtra en función del semestre y el programa seleccionados.
  const materiasDisponibles = useMemo(() =>
    materias.filter(m => m.semestre === Number(formData.semestre) && m.programaId === Number(formData.programaId)),
    [formData.semestre, formData.programaId]
  );

  // Manejador de cambios para los campos de entrada y selección.
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    let newFormData = { ...formData, [name]: value };

    // Lógica para resetear campos dependientes.
    // Si la escuela cambia, se resetean el programa, el semestre y las materias asignadas.
    if (name === 'escuelaId') {
      newFormData = { ...newFormData, programaId: 0, semestre: 0, materiasAsignadas: [] };
    }
    // Si el programa cambia, se resetean el semestre y las materias.
    if (name === 'programaId') {
      newFormData = { ...newFormData, semestre: 0, materiasAsignadas: [] };
    }
    // Si el semestre cambia, se resetean las materias.
    if (name === 'semestre') {
      newFormData = { ...newFormData, materiasAsignadas: [] };
    }

    // Actualiza el estado del formulario con los nuevos valores.
    setFormData(newFormData);
  };

  // Manejador para agregar o quitar materias de la lista de materias asignadas.
  const handleMateriaToggle = (materiaId: string) => {
    // Verifica si la materia ya está seleccionada.
    const isSelected = formData.materiasAsignadas.includes(materiaId);
    const nuevasMaterias = isSelected
      // Si está seleccionada, la quita del array.
      ? formData.materiasAsignadas.filter(id => id !== materiaId)
      // Si no, la añade al array.
      : [...formData.materiasAsignadas, materiaId];
    // Actualiza el estado con el nuevo array de materias.
    setFormData({ ...formData, materiasAsignadas: nuevasMaterias });
  };

  // Manejador para el envío del formulario.
  const handleSubmit = (e: React.FormEvent) => {
    // Evita el comportamiento predeterminado del formulario de recargar la página.
    e.preventDefault();
    // Llama a la función onSave pasada por las props con los datos actuales del formulario.
    onSave(formData);
  };

  // Retorna la estructura JSX del formulario.
  return (
    // Componente motion.div que envuelve todo el formulario para aplicar una animación de entrada/salida.
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
      // Define la animación de entrada (initial) y la animación al montarse (animate).
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      // Define la animación de salida (exit).
      exit={{ opacity: 0 }}
    >
      {/* Componente motion.div para el contenedor del formulario con una animación de tipo resorte. */}
      <motion.div
        className="relative w-full max-w-3xl rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl"
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 50, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        {/* Encabezado del formulario. */}
        <div className="flex items-center justify-between border-b border-slate-800 p-6">
          <h2 className="text-2xl font-bold text-white">
            {/* Muestra un título diferente si el formulario es para editar o crear. */}
            {studentToEdit ? 'Editar Estudiante' : 'Registrar Nuevo Estudiante'}
          </h2>
          {/* Botón para cancelar y cerrar el formulario. */}
          <button onClick={onCancel} className="rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white">
            <FiX size={24} />
          </button>
        </div>

        {/* Formulario principal. */}
        <form onSubmit={handleSubmit} className="max-h-[80vh] overflow-y-auto p-6">
          {/* Contenedor de los campos de entrada. */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Campos de texto para nombre, apellido, email y documento. */}
            <input name="nombre" value={formData.nombre} onChange={handleInputChange} placeholder="Nombre" required className="input-style" />
            <input name="apellido" value={formData.apellido} onChange={handleInputChange} placeholder="Apellido" required className="input-style" />
            <input type="email" name="email" value={formData.email} onChange={handleInputChange} placeholder="Correo Electrónico" required className="input-style" />
            <input name="documento" value={formData.documento} onChange={handleInputChange} placeholder="Documento de Identidad" required className="input-style" />

            {/* Selector de escuela. */}
            <select name="escuelaId" value={formData.escuelaId} onChange={handleInputChange} required className="input-style">
              <option value="" className="text-black">Seleccione Escuela</option>
              {/* Mapea los datos de las escuelas para crear las opciones. */}
              {escuelas.map(e => <option key={e.id} value={e.id} className="text-black">{e.nombre}</option>)}
            </select>

            {/* Selector de programa. Se deshabilita si no se ha seleccionado una escuela. */}
            <select name="programaId" value={formData.programaId} onChange={handleInputChange} required disabled={!formData.escuelaId} className="input-style">
              <option value="" className="text-black">Seleccione Programa</option>
              {/* Mapea los programas disponibles (filtrados por escuela) para crear las opciones. */}
              {programasDisponibles.map(p => <option key={p.id} value={p.id} className="text-black">{p.nombre}</option>)}
            </select>

            {/* Selector de semestre. Se deshabilita si no se ha seleccionado un programa. */}
            <select name="semestre" value={formData.semestre} onChange={handleInputChange} required disabled={!formData.programaId} className="input-style md:col-span-2">
              <option value="" className="text-black">Seleccione Semestre</option>
              {/* Crea 10 opciones para los semestres. */}
              {[...Array(10).keys()].map(i => <option key={i + 1} value={i + 1} className="text-black">Semestre {i + 1}</option>)}
            </select>
          </div>

          {/* Sección para asignar materias, visible solo si hay materias disponibles. */}
          {materiasDisponibles.length > 0 && (
            <div className="mt-6 border-t border-slate-800 pt-6">
              <h3 className="mb-4 text-lg font-semibold text-white">Asignar Materias</h3>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {/* Mapea las materias disponibles para crear checkboxes. */}
                {materiasDisponibles.map(materia => (
                  <label key={materia.id} className="flex cursor-pointer items-center gap-3 rounded-lg bg-slate-800 p-3 transition-colors hover:bg-slate-700">
                    <input
                      type="checkbox"
                      // checked está true si la materia está en el array materiasAsignadas.
                      checked={formData.materiasAsignadas.includes(materia.id)}
                      // Llama a handleMateriaToggle al cambiar el estado del checkbox.
                      onChange={() => handleMateriaToggle(materia.id)}
                      className="h-5 w-5 rounded border-slate-600 bg-slate-700 text-cyan-500 focus:ring-cyan-600"
                    />
                    <span className="text-sm text-slate-300">{materia.nombre}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Botones de acción. */}
          <div className="mt-8 flex justify-end gap-4 border-t border-slate-800 pt-6">
            <button type="button" onClick={onCancel} className="rounded-lg px-6 py-2.5 font-semibold text-slate-300 transition-colors hover:bg-slate-800">
              Cancelar
            </button>
            <button type="submit" className="rounded-lg bg-cyan-500 px-6 py-2.5 font-semibold text-slate-900 shadow-lg shadow-cyan-500/20 transition-all hover:bg-cyan-400">
              Guardar Cambios
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};