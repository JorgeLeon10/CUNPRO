// src/pages/Admin/Paginas/StudentsAdmin.tsx
import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';

import { StudentList } from '../Components/StudentList';
import { StudentForm } from '../Components/StudentForm';

import { estudiantes as initialEstudiantes, materias } from '../../../types/mockData';
import type { Estudiante } from '../../../types/academico';

// utils para créditos
import { sumCreditsByMateriaId, sumCreditsBySemester } from '@/types/credits';

// Clave de almacenamiento
const DB_KEY = 'homologacion_estudiantes_db';

// (1) ID del admin actual (cuando tengas auth real, reemplazas este valor)
const CURRENT_ADMIN_ID = 'a1';

// (2) Normalizador/Migración ligera de estudiantes (backfill de campos nuevos)
function normalizeStudents(list: Estudiante[]): Estudiante[] {
  return list.map((s) => {
    const totalCredits =
      typeof s.totalCredits === 'number'
        ? s.totalCredits
        : sumCreditsByMateriaId(s.materiasAsignadas ?? [], materias);

    const creditosPorSemestre =
      s.creditosPorSemestre && Object.keys(s.creditosPorSemestre).length > 0
        ? s.creditosPorSemestre
        : sumCreditsBySemester(s.materiasAsignadas ?? [], materias);

    // 👇 OJO: respetar programCode, no poner un valor por defecto fijo.
    const programCode = s.programCode; 

    return {
      ...s,
      totalCredits,
      creditosPorSemestre,
      createdByUserId: s.createdByUserId ?? 'a1',
      createdAt: s.createdAt ?? new Date().toISOString(),
      programCode, // <-- queda tal cual
    };
  });
}

const StudentsAdmin = () => {
  // Carga inicial desde localStorage o mock, aplicando normalización
  const [estudiantes, setEstudiantes] = useState<Estudiante[]>(() => {
    const stored = window.localStorage.getItem(DB_KEY);
    const raw: Estudiante[] = stored ? JSON.parse(stored) : (initialEstudiantes as Estudiante[]);
    return normalizeStudents(raw);
  });

  const [view, setView] = useState<'list' | 'form'>('list');
  const [selectedStudent, setSelectedStudent] = useState<Estudiante | null>(null);

  // Persiste en localStorage
  useEffect(() => {
    window.localStorage.setItem(DB_KEY, JSON.stringify(estudiantes));
  }, [estudiantes]);

  // Crear
  const handleAddNew = () => {
    setSelectedStudent(null);
    setView('form');
  };

  // Editar
  const handleEdit = (student: Estudiante) => {
    setSelectedStudent(student);
    setView('form');
  };

  // Cancelar
  const handleCancel = () => {
    setView('list');
    setSelectedStudent(null);
  };

  // Eliminar
  const handleDelete = (studentId: string) => {
    if (window.confirm('¿Estás seguro? Esta acción es irreversible.')) {
      setEstudiantes((prev) => prev.filter((s) => s.id !== studentId));
    }
  };

  // Guardar (crear / editar)
  const handleSave = (studentData: Estudiante) => {
    // Por seguridad, normalizamos también el que llega del form (no está de más)
    const normalized = normalizeStudents([studentData])[0];

    setEstudiantes((prev) => {
      const exists = prev.some((e) => e.id === normalized.id);
      return exists
        ? prev.map((e) => (e.id === normalized.id ? normalized : e))
        : [...prev, normalized];
    });

    setView('list');
    setSelectedStudent(null);
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-[#02013A] to-[#000085] p-4 text-white">
      <div className="w-full max-w-screen-2xl rounded-3xl border border-slate-800 bg-slate-900/30 p-8 shadow-2xl backdrop-blur-xl">
        <AnimatePresence mode="wait">
          {view === 'list' ? (
            <StudentList
              key="list"
              students={estudiantes}
              onEdit={handleEdit}
              onAddNew={handleAddNew}
              onDelete={handleDelete}
            />
          ) : (
            <StudentForm
              key="form"
              studentToEdit={selectedStudent}
              onSave={handleSave}
              onCancel={handleCancel}
              // (3) Le pasamos el admin actual para auditoría
              currentAdminId={CURRENT_ADMIN_ID}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default StudentsAdmin;
