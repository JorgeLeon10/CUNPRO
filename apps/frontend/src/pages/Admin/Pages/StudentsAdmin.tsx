// src/pages/Admin/Paginas/StudentsAdmin.tsx
// Importa React y sus hooks `useState` y `useEffect` para manejar el estado y efectos secundarios.
import React, { useState, useEffect } from 'react';
// Importa `AnimatePresence` de Framer Motion para animar componentes que se montan/desmontan.
import { AnimatePresence } from 'framer-motion';
// Importa los componentes hijos `StudentList` (la tabla) y `StudentForm` (el formulario).
import { StudentList } from '../Components/StudentList';
import { StudentForm } from '../Components/StudentForm';
// Importa los datos iniciales de estudiantes y el tipo de dato `Estudiante`.
import { estudiantes as initialEstudiantes } from '../../../types/mockData';
import type { Estudiante } from '../../../types/academico'; 

// Define la clave para almacenar los datos en el localStorage.
const DB_KEY = 'homologacion_estudiantes_db';

// Define el componente principal `StudentsAdmin`.
const StudentsAdmin = () => {
  // `useState` para gestionar la lista de estudiantes.
  // La función de inicialización (`() => { ... }`) carga los datos del localStorage si existen,
  // de lo contrario, usa los datos iniciales de `mockData`.
  const [estudiantes, setEstudiantes] = useState<Estudiante[]>(() => {
    const stored = window.localStorage.getItem(DB_KEY);
    return stored ? JSON.parse(stored) : initialEstudiantes;
  });

  // `useState` para controlar la vista actual: 'list' (lista) o 'form' (formulario).
  const [view, setView] = useState<'list' | 'form'>('list');
  // `useState` para guardar el estudiante seleccionado para editar, o `null` si es un nuevo registro.
  const [selectedStudent, setSelectedStudent] = useState<Estudiante | null>(null);

  // `useEffect` para persistir los datos en el localStorage.
  // El efecto se ejecuta cada vez que el estado de `estudiantes` cambia.
  useEffect(() => {
    window.localStorage.setItem(DB_KEY, JSON.stringify(estudiantes));
  }, [estudiantes]);

  // Manejador para la creación de un nuevo estudiante.
  // Establece el estudiante seleccionado a `null` y cambia la vista a 'form'.
  const handleAddNew = () => { setSelectedStudent(null); setView('form'); };
  
  // Manejador para la edición de un estudiante.
  // Guarda el estudiante a editar y cambia la vista a 'form'.
  const handleEdit = (student: Estudiante) => { setSelectedStudent(student); setView('form'); };
  
  // Manejador para cancelar la operación y volver a la vista de lista.
  // Limpia el estudiante seleccionado y cambia la vista a 'list'.
  const handleCancel = () => { setView('list'); setSelectedStudent(null); };
  
  // Manejador para la eliminación de un estudiante.
  const handleDelete = (studentId: string) => {
    // Pide confirmación antes de eliminar.
    if (window.confirm('¿Estás seguro? Esta acción es irreversible.')) {
      // Actualiza el estado filtrando el estudiante a eliminar.
      setEstudiantes(prev => prev.filter(s => s.id !== studentId));
    }
  };

  // Manejador para guardar un estudiante (crear o editar).
  const handleSave = (studentData: Estudiante) => {
    // Verifica si el estudiante ya existe en la lista.
    const isExisting = estudiantes.some(e => e.id === studentData.id);
    setEstudiantes(prev => 
      isExisting
        // Si existe, mapea el array para actualizar sus datos.
        ? prev.map(e => e.id === studentData.id ? studentData : e) 
        // Si no existe, lo añade al final del array.
        : [...prev, studentData]
    );
    // Vuelve a la vista de lista y limpia el estudiante seleccionado.
    setView('list');
    setSelectedStudent(null);
  };

  // Retorna la estructura JSX de la página.
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-[#02013A] to-[#000085] p-4 text-white">
      <div className="w-full max-w-screen-2xl rounded-3xl border border-slate-800 bg-slate-900/30 p-8 shadow-2xl backdrop-blur-xl">
        {/* `AnimatePresence` permite animaciones de salida. */}
        <AnimatePresence mode="wait">
          {/* Renderiza condicionalmente `StudentList` o `StudentForm` según el estado `view`. */}
          {view === 'list' ? (
            // Componente para mostrar la lista de estudiantes.
            <StudentList 
              // `key` es importante para que `AnimatePresence` detecte los cambios.
              key="list"
              students={estudiantes} 
              onEdit={handleEdit} 
              onAddNew={handleAddNew}
              onDelete={handleDelete}
            />
          ) : (
            // Componente para el formulario de estudiantes.
            <StudentForm 
              key="form"
              studentToEdit={selectedStudent} 
              onSave={handleSave} 
              onCancel={handleCancel} 
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default StudentsAdmin;