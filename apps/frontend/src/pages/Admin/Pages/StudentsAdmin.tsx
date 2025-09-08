// src/pages/Admin/Paginas/StudentsAdmin.tsx
// Importa hooks de React. `useState` para el estado local y `useEffect` para efectos secundarios.
import React, { useState, useEffect } from 'react';
// Importa `AnimatePresence` de Framer Motion para animar componentes que se montan/desmontan.
import { AnimatePresence } from 'framer-motion';

// Importa los componentes hijos de presentación.
import { StudentList } from '../Components/StudentList';
import { StudentForm } from '../Components/StudentForm';

// Importa los datos de prueba y el tipo `Estudiante`.
import { estudiantes as initialEstudiantes, materias } from '../../../types/mockData';
import type { Estudiante } from '../../../types/academico';

// Importa funciones utilitarias para el cálculo de créditos.
import { sumCreditsByMateriaId, sumCreditsBySemester } from '@/types/credits';

// Clave para guardar los datos en `localStorage`.
const DB_KEY = 'homologacion_estudiantes_db';

// ID del administrador actual. En una aplicación real, esto vendría del estado de autenticación.
const CURRENT_ADMIN_ID = 'a1';

// Función para normalizar los datos de los estudiantes.
// Si un estudiante no tiene `totalCredits` o `creditosPorSemestre`, los calcula y los agrega.
function normalizeStudents(list: Estudiante[]): Estudiante[] {
  return list.map((s) => {
    // Calcula los créditos totales si no existen.
    const totalCredits = typeof s.totalCredits === 'number'
      ? s.totalCredits
      : sumCreditsByMateriaId(s.materiasAsignadas ?? [], materias);

    // Calcula los créditos por semestre si no existen.
    const creditosPorSemestre = s.creditosPorSemestre && Object.keys(s.creditosPorSemestre).length > 0
      ? s.creditosPorSemestre
      : sumCreditsBySemester(s.materiasAsignadas ?? [], materias);

    // Retorna el objeto del estudiante con los nuevos campos normalizados.
    return {
      ...s,
      totalCredits,
      creditosPorSemestre,
      // Asigna un ID de administrador y fecha de creación si no existen (simula un nuevo registro).
      createdByUserId: s.createdByUserId ?? 'a1',
      createdAt: s.createdAt ?? new Date().toISOString(),
      // El código de programa se mantiene sin cambios.
      programCode: s.programCode,
    };
  });
}

// Componente principal `StudentsAdmin`.
const StudentsAdmin = () => {
  // `useState` para el estado de la lista de estudiantes.
  // La función de inicialización carga los datos de `localStorage` o de los datos de prueba.
  const [estudiantes, setEstudiantes] = useState<Estudiante[]>(() => {
    const stored = window.localStorage.getItem(DB_KEY);
    const raw: Estudiante[] = stored ? JSON.parse(stored) : (initialEstudiantes as Estudiante[]);
    return normalizeStudents(raw); // Normaliza los datos al cargar.
  });

  // `useState` para controlar la vista actual: `list` (la tabla) o `form` (el formulario).
  const [view, setView] = useState<'list' | 'form'>('list');
  // `useState` para guardar el estudiante seleccionado para editar.
  const [selectedStudent, setSelectedStudent] = useState<Estudiante | null>(null);

  // `useEffect` para persistir los datos en `localStorage` cada vez que la lista de estudiantes cambia.
  // Simula la persistencia en una base de datos real.
  useEffect(() => {
    window.localStorage.setItem(DB_KEY, JSON.stringify(estudiantes));
  }, [estudiantes]); // Se ejecuta cada vez que el array `estudiantes` cambia.

  // Funciones para manejar las acciones CRUD.

  // Abre el formulario para crear un nuevo estudiante.
  const handleAddNew = () => {
    setSelectedStudent(null);
    setView('form');
  };

  // Abre el formulario para editar un estudiante existente.
  const handleEdit = (student: Estudiante) => {
    setSelectedStudent(student);
    setView('form');
  };

  // Cierra el formulario y vuelve a la vista de la lista.
  const handleCancel = () => {
    setView('list');
    setSelectedStudent(null);
  };

  // Elimina un estudiante de la lista. Pide confirmación.
  const handleDelete = (studentId: string) => {
    if (window.confirm('¿Estás seguro? Esta acción es irreversible.')) {
      setEstudiantes((prev) => prev.filter((s) => s.id !== studentId));
    }
  };

  // Guarda un estudiante (crea uno nuevo o edita uno existente).
  const handleSave = (studentData: Estudiante) => {
    // Normaliza los datos del formulario antes de guardarlos.
    const normalized = normalizeStudents([studentData])[0];

    setEstudiantes((prev) => {
      // Verifica si el estudiante ya existe en la lista.
      const exists = prev.some((e) => e.id === normalized.id);
      return exists
        // Si existe, lo actualiza.
        ? prev.map((e) => (e.id === normalized.id ? normalized : e))
        // Si no existe, lo agrega al final.
        : [...prev, normalized];
    });

    // Vuelve a la vista de la lista y limpia la selección.
    setView('list');
    setSelectedStudent(null);
  };

  // El componente retorna el JSX.
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-[#02013A] to-[#000085] p-4 text-white">
      <div className="w-full max-w-screen-2xl rounded-3xl border border-slate-800 bg-slate-900/30 p-8 shadow-2xl backdrop-blur-xl">
        {/* AnimatePresence para animar la transición entre las vistas `list` y `form`. */}
        <AnimatePresence mode="wait">
          {/* Renderizado condicional basado en el estado `view`. */}
          {view === 'list' ? (
            <StudentList
              key="list" // La `key` es necesaria para que `AnimatePresence` funcione.
              students={estudiantes}
              onEdit={handleEdit}
              onAddNew={handleAddNew}
              onDelete={handleDelete}
            />
          ) : (
            <StudentForm
              key="form" // La `key` es necesaria para que `AnimatePresence` funcione.
              studentToEdit={selectedStudent}
              onSave={handleSave}
              onCancel={handleCancel}
              currentAdminId={CURRENT_ADMIN_ID}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default StudentsAdmin;