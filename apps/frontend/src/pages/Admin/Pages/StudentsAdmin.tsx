// src/pages/Admin/Paginas/StudentsAdmin.tsx

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { AnimatePresence } from 'framer-motion';

// Importa los componentes hijos
import { StudentList } from '../Components/StudentList';
import { StudentForm } from '../Components/StudentForm';

// Importa los datos de prueba y la API
import { estudiantes, escuelas, programas, materias, admins } from '../../../types/mockData';
import { apiService } from '@/services/api';

// Importa tipos de datos y utilitarios
import type { Estudiante } from '@/types/academico';
import { sumCreditsByMateriaId, sumCreditsBySemester } from '@/types/credits';

const CURRENT_ADMIN_ID = 'a1';
type NewStudentData = Omit<Estudiante, 'id' | 'createdAt' | 'createdByUserId' | 'totalCredits' | 'creditosPorSemestre'>;
const USE_MOCK_DATA = import.meta.env.VITE_USE_MOCK_DATA === 'true';

const StudentsAdmin: React.FC = () => {
    const queryClient = useQueryClient();
    const [view, setView] = useState<'list' | 'form'>('list');
    const [selectedStudent, setSelectedStudent] = useState<Estudiante | null>(null);

    // LÓGICA DE LECTURA (siempre usa useQuery)
    const { data: students, isLoading, isError } = useQuery({
        queryKey: ['students'],
        queryFn: () => {
            if (USE_MOCK_DATA) {
                return Promise.resolve(estudiantes as Estudiante[]);
            }
            return apiService.getStudents();
        },
        staleTime: USE_MOCK_DATA ? Infinity : 0,
    });

    // MUTACIÓN DE GUARDADO (siempre declarada)
    const saveMutation = useMutation({
        mutationFn: (student: Estudiante | NewStudentData) => {
            if (USE_MOCK_DATA) {
                console.log('Simulando guardado/actualización del estudiante:', student);
                return Promise.resolve(student as Estudiante);
            }
            if ((student as Estudiante).id) {
                return apiService.updateStudent((student as Estudiante).id, student as Estudiante);
            }
            return apiService.createStudent(student as NewStudentData);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['students'] });
            setView('list');
            setSelectedStudent(null);
        },
    });

    // MUTACIÓN DE ELIMINACIÓN (siempre declarada)
    const deleteMutation = useMutation({
        mutationFn: (studentId: string) => {
            if (USE_MOCK_DATA) {
                console.log(`Simulando eliminación del estudiante: ${studentId}`);
                return Promise.resolve();
            }
            return apiService.deleteStudent(studentId);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['students'] });
        },
    });

    // Funciones que llaman a las mutaciones
    const handleAddNew = () => {
        setSelectedStudent(null);
        setView('form');
    };

    const handleEdit = (student: Estudiante) => {
        setSelectedStudent(student);
        setView('form');
    };

    const handleCancel = () => {
        setView('list');
        setSelectedStudent(null);
    };

    const handleDelete = (studentId: string) => {
        if (window.confirm('¿Estás seguro? Esta acción es irreversible.')) {
            deleteMutation.mutate(studentId);
        }
    };

    const handleSave = (studentData: Estudiante | NewStudentData) => {
  // Narrowing seguro: solo leemos props si existen en el tipo actual
  const createdByUserId =
    'createdByUserId' in studentData && studentData.createdByUserId
      ? studentData.createdByUserId
      : CURRENT_ADMIN_ID;

  const createdAt =
    'createdAt' in studentData && studentData.createdAt
      ? studentData.createdAt
      : new Date().toISOString();

  const normalized: Estudiante = {
    // Conserva todo lo que venga del form (id si existe, etc.)
    ...(studentData as Estudiante),
    // Calculados
    totalCredits: sumCreditsByMateriaId(studentData.materiasAsignadas ?? [], materias),
    creditosPorSemestre: sumCreditsBySemester(studentData.materiasAsignadas ?? [], materias),
    // Metadatos normalizados
    createdByUserId,
    createdAt,
  };

  // Tu mutación sigue igual: decidirá POST/PUT según tenga id
  saveMutation.mutate(normalized);
};


    if (isLoading) {
        return (
            <div className="p-6 text-center text-slate-400">
                Cargando estudiantes...
            </div>
        );
    }

    if (isError) {
        return (
            <div className="p-6 text-center text-red-400">
                Error al cargar los datos. Por favor, inténtalo de nuevo.
            </div>
        );
    }

    return (
        <div className="flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-[#02013A] to-[#000085] p-4 text-white">
            <div className="w-full max-w-screen-2xl rounded-3xl border border-slate-800 bg-slate-900/30 p-8 shadow-2xl backdrop-blur-xl">
                <AnimatePresence mode="wait">
                    {view === 'list' ? (
                        <StudentList
                            key="list"
                            students={students || []}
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
                            currentAdminId={CURRENT_ADMIN_ID}
                            escuelas={escuelas}
                            programas={programas}
                            materias={materias}
                            admins={admins}
                        />
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default StudentsAdmin;