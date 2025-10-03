// src/pages/Admin/Paginas/StudentsAdmin.tsx
import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";

import { StudentList } from "../Components/StudentList";
import { StudentForm } from "../Components/StudentForm";

import {
  estudiantes,
  escuelas,
  programas,
  materias,
  admins,
} from "../../../types/mockData";
import { apiService } from "@/services/api";

import type { Estudiante } from "@/types/academico";
import { sumCreditsByMateriaId, sumCreditsBySemester } from "@/types/credits";

const CURRENT_ADMIN_ID = "a1";
type NewStudentData = Omit<
  Estudiante,
  "id" | "createdAt" | "createdByUserId" | "totalCredits" | "creditosPorSemestre"
>;

// Por defecto usa mock en dev si no está seteado
const USE_MOCK_DATA = String(import.meta.env.VITE_USE_MOCK_DATA ?? "true") === "true";

function unwrapStudentsResponse(res: unknown): Estudiante[] {
  // Acepta: array directo, {data:[]}, {items:[]}, {results:[]}
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const anyRes = res as any;
  if (Array.isArray(anyRes)) return anyRes;
  if (Array.isArray(anyRes?.data)) return anyRes.data;
  if (Array.isArray(anyRes?.items)) return anyRes.items;
  if (Array.isArray(anyRes?.results)) return anyRes.results;
  return [];
}

const StudentsAdmin: React.FC = () => {
  const queryClient = useQueryClient();
  const [view, setView] = useState<"list" | "form">("list");
  const [selectedStudent, setSelectedStudent] = useState<Estudiante | null>(null);

  // === READ ===
  const { data: students = [], isLoading } = useQuery({
    queryKey: ["students"],
    queryFn: async () => {
      if (USE_MOCK_DATA) return estudiantes as Estudiante[];
      try {
        const res = await apiService.getStudents(); // debe devolver datos o axios.data
        const arr = unwrapStudentsResponse(res);
        if (!Array.isArray(arr)) throw new Error("Unexpected response shape");
        return arr as Estudiante[];
      } catch (err) {
        console.warn("[StudentsAdmin] getStudents falló. Usando mock.", err);
        return estudiantes as Estudiante[];
      }
    },
    staleTime: USE_MOCK_DATA ? Infinity : 0,
    retry: USE_MOCK_DATA ? false : 1,
  });

  // === SAVE ===
  const saveMutation = useMutation({
    mutationFn: (student: Estudiante | NewStudentData) => {
      if (USE_MOCK_DATA) {
        console.log("Simulando guardado/actualización del estudiante:", student);
        return Promise.resolve(student as Estudiante);
      }
      if ((student as Estudiante).id) {
        return apiService.updateStudent((student as Estudiante).id, student as Estudiante);
      }
      return apiService.createStudent(student as NewStudentData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      setView("list");
      setSelectedStudent(null);
    },
  });

  // === DELETE ===
  const deleteMutation = useMutation({
    mutationFn: (studentId: string) => {
      if (USE_MOCK_DATA) {
        console.log(`Simulando eliminación del estudiante: ${studentId}`);
        return Promise.resolve();
      }
      return apiService.deleteStudent(studentId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
    },
  });

  // UI handlers
  const handleAddNew = () => {
    setSelectedStudent(null);
    setView("form");
  };
  const handleEdit = (student: Estudiante) => {
    setSelectedStudent(student);
    setView("form");
  };
  const handleCancel = () => {
    setView("list");
    setSelectedStudent(null);
  };
  const handleDelete = (studentId: string) => {
    if (window.confirm("¿Estás seguro? Esta acción es irreversible.")) {
      deleteMutation.mutate(studentId);
    }
  };

  const handleSave = (studentData: Estudiante | NewStudentData) => {
    const createdByUserId =
      "createdByUserId" in studentData && studentData.createdByUserId
        ? studentData.createdByUserId
        : CURRENT_ADMIN_ID;

    const createdAt =
      "createdAt" in studentData && studentData.createdAt
        ? studentData.createdAt
        : new Date().toISOString();

    const normalized: Estudiante = {
      ...(studentData as Estudiante),
      totalCredits: sumCreditsByMateriaId(studentData.materiasAsignadas ?? [], materias),
      creditosPorSemestre: sumCreditsBySemester(studentData.materiasAsignadas ?? [], materias),
      createdByUserId,
      createdAt,
    };

    saveMutation.mutate(normalized);
  };

  if (isLoading) {
    return <div className="p-6 text-center text-slate-400">Cargando estudiantes...</div>;
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-[#02013A] to-[#000085] p-4 text-white">
      <div className="w-full max-w-screen-2xl rounded-3xl border border-slate-800 bg-slate-900/30 p-8 shadow-2xl backdrop-blur-xl">
        <AnimatePresence mode="wait">
          {view === "list" ? (
            <StudentList
              key="list"
              students={students}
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
