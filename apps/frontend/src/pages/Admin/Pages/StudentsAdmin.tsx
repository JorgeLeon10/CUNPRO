<<<<<<< HEAD
// src/pages/Admin/Pages/StudentsAdmin.tsx
import { useState } from "react";
=======
// src/pages/Admin/Pages/StudentsAdmin.tsx  (o Paginas/… según tu estructura)
import React, { useState } from "react";
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";

import { StudentList } from "../Components/StudentList";
import { StudentForm } from "../Components/StudentForm";

import { http } from "@/services/http";
<<<<<<< HEAD
=======
// Si más adelante creas endpoints propios para estudiantes, usarás apiService aquí.
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
// import { apiService } from "@/services/api";

import type { Estudiante, Escuela, Programa, Materia, AdminUser } from "@/types/academico";
import { sumCreditsByMateriaId, sumCreditsBySemester } from "@/types/credits";

const CURRENT_ADMIN_ID = "a1";

// ---------- utils ----------
function unwrapArray<T = unknown>(res: unknown): T[] {
  const anyRes = res as any;
  if (Array.isArray(anyRes)) return anyRes as T[];
  if (Array.isArray(anyRes?.data)) return anyRes.data as T[];
  if (Array.isArray(anyRes?.items)) return anyRes.items as T[];
  if (Array.isArray(anyRes?.results)) return anyRes.results as T[];
  return [];
}

function mapSubjectToMateria(s: any): Materia {
  return {
    id: String(s?.id ?? ""),
    programaId: Number(s?.programId ?? 0),
    nombre: String(s?.name ?? s?.nombre ?? ""),
    codigo: String(s?.code ?? s?.codigo ?? ""),
    creditos: Number(s?.credits ?? s?.creditos ?? 0),
    semestre: Number(s?.semester ?? s?.semestre ?? 0),
    malla: s?.gridVersion ?? s?.malla ?? undefined,
<<<<<<< HEAD
    // ✅ muchos tipos de Materia lo exigen
    preguntas: Array.isArray(s?.preguntas) ? s.preguntas : [],
=======
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
  };
}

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
<<<<<<< HEAD
    programCode: undefined,
=======
    programCode: undefined, // si tu backend no lo expone
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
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
      const arr = unwrapArray<any>(data);
      return arr.map((e: any): Escuela => ({
        id: Number(e.id),
        nombre: e.nombre ?? e.name ?? "",
<<<<<<< HEAD
        // Si tu tipo tiene 'icono' requerido, vuelve 'icono?:' en el tipo o pon default aquí:
=======
        // si tu tipo tiene 'icono' requerido, vuelve 'icono?:' en el tipo o pon default aquí
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
        icono: e.icono ?? e.logo ?? null,
      })) as Escuela[];
    },
  });

<<<<<<< HEAD

// Programas (todos)
const { data: programas = [] } = useQuery({
  queryKey: ["programs"],
  queryFn: async (): Promise<Programa[]> => {
    const { data } = await http.get("/programs");
    const arr = unwrapArray<any>(data);
    return arr.map((p: any): Programa => ({
      id: Number(p.id),
      escuelaId: Number(p.schoolId ?? p.escuelaId ?? 0),
      nombre: p.nombre ?? p.name ?? "",
      // ⬅️ OJO: NO agregamos gridVersion ni totalSemesters/totalSemestres
    })) as Programa[];
  },
});
=======
  // Programas (todos)
  const { data: programas = [] } = useQuery({
    queryKey: ["programs"],
    queryFn: async (): Promise<Programa[]> => {
      const { data } = await http.get("/programs");
      const arr = unwrapArray<any>(data);
      return arr.map((p: any): Programa => ({
        id: Number(p.id),
        escuelaId: Number(p.schoolId ?? p.escuelaId ?? 0),
        nombre: p.nombre ?? p.name ?? "",
        totalSemesters: p.totalSemesters ?? p.totalSemestres,
        gridVersion: p.gridVersion ?? null,
      })) as Programa[];
    },
  });
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082

  // Materias (global): concatena materias de cada programa
  const { data: materias = [] } = useQuery({
    queryKey: ["subjects-all-programs"],
    enabled: programas.length > 0,
    queryFn: async (): Promise<Materia[]> => {
      const batches = await Promise.all(
        programas.map(async (p) => {
          const { data } = await http.get(`/subjects/program/${p.id}`);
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
      const users = unwrapArray<any>(data);
<<<<<<< HEAD
      return users
        .filter((u: any) => String(u.role).toUpperCase() === "STUDENT")
        .map(mapUserToEstudiante);
=======
      return users.filter((u: any) => String(u.role).toUpperCase() === "STUDENT").map(mapUserToEstudiante);
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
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
<<<<<<< HEAD
=======
      // simulación local
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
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
