// src/pages/Admin/Pages/StudentsAdmin.tsx  (o Paginas/… según tu estructura)
import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";

import { StudentList } from "../Components/StudentList";
import { StudentForm } from "../Components/StudentForm";

import { http } from "@/services/http";
// Si más adelante creas endpoints propios para estudiantes, usarás apiService aquí.
// import { apiService } from "@/services/api";

import type { Estudiante, Escuela, Programa, Materia, AdminUser } from "@/types/academico";
import { sumCreditsByMateriaId, sumCreditsBySemester } from "@/types/credits";

const CURRENT_ADMIN_ID = "a1";

// ---------- utils ----------
function unwrapArray<T = unknown>(res: unknown): T[] {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const anyRes = res as any;
  if (Array.isArray(anyRes)) return anyRes as T[];
  if (Array.isArray(anyRes?.data)) return anyRes.data as T[];
  if (Array.isArray(anyRes?.items)) return anyRes.items as T[];
  if (Array.isArray(anyRes?.results)) return anyRes.results as T[];
  return [];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapSubjectToMateria(s: any): Materia {
  return {
    id: String(s?.id ?? ""),
    programaId: Number(s?.programId ?? 0),
    nombre: String(s?.name ?? s?.nombre ?? ""),
    codigo: String(s?.code ?? s?.codigo ?? ""),
    creditos: Number(s?.credits ?? s?.creditos ?? 0),
    semestre: Number(s?.semester ?? s?.semestre ?? 0),
    malla: s?.gridVersion ?? s?.malla ?? undefined,
    preguntas: Number(s?.preguntas ?? 0), // ✅ era [] → debe ser number
  };
}


// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapUserToEstudiante(u: any): Estudiante {
  return {
    id: String(u.id ?? u.cedula ?? u.email),
    nombre: u.name ?? "",
    apellido: u.lastName ?? "",
    email: u.email ?? "",
    documento: u.cedula ?? "",
    escuelaId: Number(u.schoolId ?? 0),
    programaId: Number(u.programId ?? 0),
    semestre: 0, // sin dato; úsalo como filtro en el form
    materiasAsignadas: [], // aún no hay casos asignados
    programCode: undefined, // si tu backend no lo expone
    createdByUserId: undefined,
    createdAt: u.createdAt ?? new Date().toISOString(),
    totalCredits: 0,
    creditosPorSemestre: {},
  };
}

// ---------- page ----------
const StudentsAdmin: React.FC = () => {
  const queryClient = useQueryClient();
  const [view, setView] = useState<"list" | "form">("list");
  const [selectedStudent, setSelectedStudent] = useState<Estudiante | null>(null);

  // Admins
  const { data: admins = [] } = useQuery({
    queryKey: ["admin-users"],
    queryFn: async (): Promise<AdminUser[]> => {
      const { data } = await http.get("/admin/users");
      return unwrapArray<AdminUser>(data);
    },
  });

  // Escuelas
  const { data: escuelas = [] } = useQuery({
    queryKey: ["schools"],
    queryFn: async (): Promise<Escuela[]> => {
      const { data } = await http.get("/schools");
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const arr = unwrapArray<any>(data);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return arr.map((e: any): Escuela => ({
        id: Number(e.id),
        nombre: e.nombre ?? e.name ?? "",
        // si tu tipo tiene 'icono' requerido, vuelve 'icono?:' en el tipo o pon default aquí
        icono: e.icono ?? e.logo ?? null,
      })) as Escuela[];
    },
  });

// Programas (todos)
const { data: programas = [] } = useQuery({
  queryKey: ["programs"],
  queryFn: async (): Promise<Programa[]> => {
    const { data } = await http.get("/programs");
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const arr = unwrapArray<any>(data);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return arr.map((p: any): Programa => ({
      id: Number(p.id),
      escuelaId: Number(p.schoolId ?? p.escuelaId ?? 0),
      nombre: p.nombre ?? p.name ?? "",
      // 👇 el tipo Programa espera totalSemesters (inglés)
      totalSemesters: Number(p.totalSemesters ?? p.totalSemestres ?? 0),
      gridVersion: p.gridVersion ?? null,
    })) as Programa[];
  },
});



  // Materias (global): concatena materias de cada programa
  const { data: materias = [] } = useQuery({
    queryKey: ["subjects-all-programs"],
    enabled: programas.length > 0,
    queryFn: async (): Promise<Materia[]> => {
      const batches = await Promise.all(
        programas.map(async (p) => {
          const { data } = await http.get(`/subjects/program/${p.id}`);
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          return unwrapArray<any>(data).map(mapSubjectToMateria);
        })
      );
      return batches.flat();
    },
  });

  // Estudiantes = usuarios con rol STUDENT (no hay endpoint específico)
  const { data: studentsFromUsers = [] } = useQuery({
    queryKey: ["students-from-users"],
    queryFn: async (): Promise<Estudiante[]> => {
      const { data } = await http.get("/admin/users");
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const users = unwrapArray<any>(data);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return users.filter((u: any) => String(u.role).toUpperCase() === "STUDENT").map(mapUserToEstudiante);
    },
  });

  // Estado local para crear/editar/borrar en UI (mientras no haya endpoints propios)
  const [studentsLocal, setStudentsLocal] = useState<Estudiante[]>([]);

  // fuente que muestra la tabla: backend (users STUDENT) + lo creado localmente
  const students: Estudiante[] = [...studentsFromUsers, ...studentsLocal];

  // Mutations solo locales (hasta que haya endpoints reales)
  type NewStudentData = Omit<
    Estudiante,
    "id" | "createdAt" | "createdByUserId" | "totalCredits" | "creditosPorSemestre"
  >;

  const saveMutation = useMutation({
    mutationFn: async (payload: Estudiante | NewStudentData) => {
      // simulación local
      const createdByUserId =
        "createdByUserId" in payload && payload.createdByUserId
          ? payload.createdByUserId
          : CURRENT_ADMIN_ID;
      const createdAt =
        "createdAt" in payload && payload.createdAt
          ? payload.createdAt
          : new Date().toISOString();

      const normalized: Estudiante = {
        ...(payload as Estudiante),
        id: (payload as Estudiante).id ?? Date.now().toString(),
        createdByUserId,
        createdAt,
        totalCredits: sumCreditsByMateriaId(payload.materiasAsignadas ?? [], materias),
        creditosPorSemestre: sumCreditsBySemester(payload.materiasAsignadas ?? [], materias),
      };

      setStudentsLocal((prev) => {
        const exists = prev.some((s) => s.id === normalized.id);
        return exists ? prev.map((s) => (s.id === normalized.id ? normalized : s)) : [normalized, ...prev];
      });
      return normalized;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students-from-users"] });
      setView("list");
      setSelectedStudent(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (studentId: string) => {
      setStudentsLocal((prev) => prev.filter((s) => s.id !== studentId));
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["students-from-users"] }),
  });

  // Handlers UI
  const handleAddNew = () => { setSelectedStudent(null); setView("form"); };
  const handleEdit = (s: Estudiante) => { setSelectedStudent(s); setView("form"); };
  const handleCancel = () => { setView("list"); setSelectedStudent(null); };
  const handleDelete = (studentId: string) => {
    if (window.confirm("¿Estás seguro? Esta acción es irreversible.")) {
      deleteMutation.mutate(studentId);
    }
  };
  const handleSave = (data: Estudiante | NewStudentData) => saveMutation.mutate(data);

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
              admins={admins as AdminUser[]}
              materias={materias as Materia[]}
            />
          ) : (
            <StudentForm
              key="form"
              studentToEdit={selectedStudent}
              onSave={handleSave}
              onCancel={handleCancel}
              currentAdminId={CURRENT_ADMIN_ID}
              escuelas={escuelas as Escuela[]}
              programas={programas as Programa[]}
              materias={materias as Materia[]}
              admins={admins as AdminUser[]}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default StudentsAdmin;
