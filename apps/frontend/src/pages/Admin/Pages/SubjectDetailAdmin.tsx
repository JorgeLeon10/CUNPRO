import React, { useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
<<<<<<< HEAD
import { FiDownload, FiBarChart2, FiUsers, FiCheckCircle, FiXCircle } from "react-icons/fi";
=======
import {
  FiDownload,
  FiBarChart2,
  FiUsers,
  FiCheckCircle,
  FiXCircle,
} from "react-icons/fi";
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
import { IoArrowBack } from "react-icons/io5";

import { http } from "@/services/http";
import { exportMateriaReporteXLSX } from "@/types/exportExcel";
import type { Estudiante, Resultado } from "@/types/academico";

<<<<<<< HEAD
// ------- helpers -------
=======
// ============== Helpers ==============
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
function unwrapArray<T = unknown>(res: unknown): T[] {
  const anyRes = res as any;
  if (Array.isArray(anyRes)) return anyRes as T[];
  if (Array.isArray(anyRes?.data)) return anyRes.data as T[];
  if (Array.isArray(anyRes?.items)) return anyRes.items as T[];
  if (Array.isArray(anyRes?.results)) return anyRes.results as T[];
  return [];
}

type Subject = {
  id: number;
  programId: number;
  name: string;
  code: string;
  credits: number;
  semester: number;
  gridVersion?: string | null;
};

type UserRow = {
  id: string | number;
  role: string;
  email: string;
  name?: string;
  lastName?: string;
  cedula?: string;
  schoolId?: number;
  programId?: number;
  createdAt?: string;
};

type PreRegRow = {
  id: number;
  email: string;
  name?: string | null;
  lastName?: string | null;
  cedula?: string | null;
  schoolId?: number | null;
  programId?: number | null;
  status?: "PENDING" | "INVITED" | "ACCEPTED" | "EXPIRED" | "REVOKED";
  createdAt?: string;
  preRegisteredSubjects?: { subjectId: number }[];
<<<<<<< HEAD
  subjects?: number[]; // compat backend viejo
=======
  subjects?: number[]; // fallback
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
};

function mapUserToStudent(u: UserRow): Estudiante {
  return {
    id: String(u.id ?? u.cedula ?? u.email),
    nombre: u.name ?? "",
    apellido: u.lastName ?? "",
    email: u.email ?? "",
    documento: u.cedula ?? "",
    escuelaId: Number(u.schoolId ?? 0),
    programaId: Number(u.programId ?? 0),
    semestre: 0,
    materiasAsignadas: [],
    programCode: undefined,
    createdByUserId: undefined,
    createdAt: u.createdAt ?? new Date().toISOString(),
    totalCredits: 0,
    creditosPorSemestre: {},
  };
}

<<<<<<< HEAD
// ------- UI small -------
=======
// KPI card
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
const StatCard = ({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
}) => (
  <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
    <div className="flex items-center gap-4">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-400/10 text-cyan-400">
        <Icon size={20} />
      </div>
      <div>
        <p className="text-2xl font-bold text-white">{value}</p>
        <p className="text-sm text-slate-400">{label}</p>
      </div>
    </div>
  </div>
);

<<<<<<< HEAD
=======
// ============== Page ==============
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
const SubjectDetailAdmin: React.FC = () => {
  const navigate = useNavigate();
  const { id, idMateria, programId } =
    useParams<{ id?: string; idMateria?: string; programId?: string }>();
<<<<<<< HEAD
  const subjectId = Number(idMateria ?? id);
  const programIdNum = programId ? Number(programId) : undefined;

  // ---------- 1) SUBJECT ----------
=======

  const subjectId = Number(idMateria ?? id);
  const programIdNum = programId ? Number(programId) : undefined;

  // 1) SUBJECT
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
  const subjectByProgramQuery = useQuery({
    queryKey: ["subjects-by-program", programIdNum],
    enabled: !!programIdNum,
    queryFn: async (): Promise<Subject | null> => {
      const { data } = await http.get(`/subjects/program/${programIdNum}`);
      const arr = unwrapArray<any>(data);
      const found = arr.find((s: any) => Number(s.id) === subjectId);
      if (!found) return null;
      return {
        id: Number(found.id),
        programId: Number(found.programId),
        name: found.name ?? found.nombre ?? "",
        code: found.code ?? found.codigo ?? "",
        credits: Number(found.credits ?? found.creditos ?? 0),
        semester: Number(found.semester ?? found.semestre ?? 0),
        gridVersion: found.gridVersion ?? null,
      };
    },
<<<<<<< HEAD
    refetchOnWindowFocus: true,
=======
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
  });

  const programsQuery = useQuery({
    queryKey: ["programs"],
    enabled: !programIdNum,
    queryFn: async (): Promise<{ id: number }[]> => {
      const { data } = await http.get("/programs");
      return unwrapArray<any>(data).map((p) => ({ id: Number(p.id) }));
    },
  });

  const subjectAcrossProgramsQuery = useQuery({
    queryKey: ["subject-across", subjectId],
    enabled: !programIdNum && (programsQuery.data?.length ?? 0) > 0,
    queryFn: async (): Promise<Subject | null> => {
      const progs = programsQuery.data ?? [];
      for (const p of progs) {
        const { data } = await http.get(`/subjects/program/${p.id}`);
        const arr = unwrapArray<any>(data);
        const found = arr.find((s: any) => Number(s.id) === subjectId);
        if (found) {
          return {
            id: Number(found.id),
            programId: Number(found.programId),
            name: found.name ?? found.nombre ?? "",
            code: found.code ?? found.codigo ?? "",
            credits: Number(found.credits ?? found.creditos ?? 0),
            semester: Number(found.semester ?? found.semestre ?? 0),
            gridVersion: found.gridVersion ?? null,
          };
        }
      }
      return null;
    },
  });

  const subject: Subject | null =
<<<<<<< HEAD
    programIdNum ? subjectByProgramQuery.data ?? null : subjectAcrossProgramsQuery.data ?? null;

  // ---------- 2) USERS (estudiantes reales) ----------
=======
    programIdNum
      ? subjectByProgramQuery.data ?? null
      : subjectAcrossProgramsQuery.data ?? null;

  // 2) USERS (admins + students)
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
  const usersQuery = useQuery({
    queryKey: ["admin-users"],
    queryFn: async (): Promise<UserRow[]> => {
      const { data } = await http.get("/admin/users");
      return unwrapArray<any>(data) as UserRow[];
    },
    staleTime: 60_000,
<<<<<<< HEAD
    refetchOnWindowFocus: true,
    refetchInterval: 4000, // refresco en vivo
  });

  // ---------- 2b) PRE-REGS ----------
=======
  });

  // 2b) PRE-REGISTRADOS (para incluirlos como pendientes si eligieron esta materia)
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
  const preRegsQuery = useQuery({
    queryKey: ["admin-pre-registered"],
    queryFn: async (): Promise<PreRegRow[]> => {
      const { data } = await http.get("/admin/pre-registered");
      return unwrapArray<any>(data) as PreRegRow[];
    },
    staleTime: 30_000,
<<<<<<< HEAD
    refetchOnWindowFocus: true,
    refetchInterval: 4000,
  });

  // Estudiantes reales
=======
  });

>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
  const studentsAll: Estudiante[] = useMemo(
    () =>
      (usersQuery.data ?? [])
        .filter((u) => String(u.role).toUpperCase() === "STUDENT")
        .map(mapUserToStudent),
    [usersQuery.data]
  );

<<<<<<< HEAD
  // Pre-regs en esta materia y aún PENDING
  const preRegsForSubject = useMemo(() => {
    const list = preRegsQuery.data ?? [];
    return list.filter((p) => {
      if (String(p.status) !== "PENDING") return false;
=======
  // Pre-regs que eligieron esta materia
  const preRegsForSubject = useMemo(() => {
    const list = preRegsQuery.data ?? [];
    const allowed = new Set(["PENDING", "ACCEPTED"]);
    return list.filter((p) => {
      if (p.status && !allowed.has(String(p.status))) return false;
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
      const ids =
        (p.preRegisteredSubjects?.map((x) => Number(x.subjectId)) ??
          p.subjects ??
          []) as number[];
      return ids.some((sid) => Number(sid) === subjectId);
    });
  }, [preRegsQuery.data, subjectId]);

<<<<<<< HEAD
  // Evitar duplicados si ya hay un User con ese email (aprobado = ya no aparece)
=======
  // Evitar duplicar si ya hay un User con ese email
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
  const existingEmails = useMemo(
    () => new Set((usersQuery.data ?? []).map((u) => (u.email ?? "").toLowerCase())),
    [usersQuery.data]
  );

  const preRegRowsAsStudents: Estudiante[] = useMemo(() => {
    return preRegsForSubject
      .filter((p) => !existingEmails.has((p.email ?? "").toLowerCase()))
      .map((p) =>
        mapUserToStudent({
          id: `pre-${p.id}`,
          role: "STUDENT",
          email: p.email,
          name: p.name ?? undefined,
          lastName: p.lastName ?? undefined,
          cedula: p.cedula ?? undefined,
          schoolId: p.schoolId ?? undefined,
          programId: p.programId ?? undefined,
          createdAt: p.createdAt,
        })
      );
  }, [preRegsForSubject, existingEmails]);

<<<<<<< HEAD
  // Inscritos = reales del programa + pre-regs pendientes del programa
  const estudiantesInscritos: Estudiante[] = useMemo(() => {
    if (!subject) return [];
    const base = studentsAll.filter((s) => Number(s.programaId) === Number(subject.programId));
    const pre = preRegRowsAsStudents.filter(
      (s) => Number(s.programaId) === Number(subject.programId)
    );
    return [...base, ...pre];
  }, [studentsAll, preRegRowsAsStudents, subject]);

  // ---------- 3) Resultados ----------
=======
  // "Inscritos": programaId igual a la materia + añadimos los pre-reg compatibles
  const estudiantesInscritos: Estudiante[] = useMemo(() => {
    if (!subject) return [];
    const base = studentsAll.filter((s) => Number(s.programaId) === Number(subject.programId));
    const pre = preRegRowsAsStudents.filter((s) => Number(s.programaId) === Number(subject.programId));
    return [...base, ...pre];
  }, [studentsAll, preRegRowsAsStudents, subject]);

  // 3) RESULTADOS por estudiante
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
  const resultsQuery = useQuery({
    queryKey: ["results-by-subject", subjectId, estudiantesInscritos.map((s) => s.id)],
    enabled: subjectId > 0 && estudiantesInscritos.length > 0,
    queryFn: async (): Promise<Record<string, Resultado | null>> => {
      const pairs = await Promise.all(
        estudiantesInscritos.map(async (st) => {
          try {
            const { data } = await http.get(`/results/user/${st.id}`);
            const arr = unwrapArray<any>(data);
            const r = arr.find((x: any) => Number(x.subjectId ?? x.materiaId) === subjectId);
            if (!r) return [st.id, null] as const;

<<<<<<< HEAD
            const notaVal =
=======
            const nota =
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
              typeof r.score === "number"
                ? r.score
                : typeof r.nota === "number"
                ? r.nota
                : null;

<<<<<<< HEAD
            if (notaVal == null) return [st.id, null] as const;

=======
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
            const result: Resultado = {
              id: String(r.id ?? `${st.id}-${subjectId}`),
              studentId: String(st.id),
              materiaId: String(subjectId),
<<<<<<< HEAD
              nota: notaVal,
=======
              nota: nota,
              createdAt: r.createdAt ?? null,
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
            };
            return [st.id, result] as const;
          } catch {
            return [st.id, null] as const;
          }
        })
      );
      return Object.fromEntries(pairs);
    },
  });

<<<<<<< HEAD
  // ---------- Filas + KPIs ----------
=======
  // Filas tabla
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
  type Row = {
    id: string;
    nombre: string;
    apellido: string;
    email: string;
    notaFinal: number | null;
    estado: "Aprobado" | "Reprobado" | "Pendiente";
  };

  const rows: Row[] = useMemo(() => {
    const byStudent = resultsQuery.data ?? {};
    return estudiantesInscritos.map((st) => {
      const r = byStudent[st.id] ?? null;
      const nota =
        r?.nota != null && !Number.isNaN(r.nota) ? Math.round(r.nota as number) : null;
      const estado: Row["estado"] =
        nota === null ? "Pendiente" : nota >= 70 ? "Aprobado" : "Reprobado";
      return {
        id: st.id,
        nombre: st.nombre,
        apellido: st.apellido,
        email: st.email,
        notaFinal: nota,
        estado,
      };
    });
  }, [estudiantesInscritos, resultsQuery.data]);

<<<<<<< HEAD
=======
  // KPIs
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
  const promedio = useMemo(() => {
    const notas = rows.map((r) => r.notaFinal).filter((n): n is number => n != null);
    if (!notas.length) return 0;
    const total = notas.reduce((s, n) => s + n, 0);
    return Math.round(total / notas.length);
  }, [rows]);

  const aprobados = useMemo(
    () => rows.filter((r) => r.notaFinal != null && r.notaFinal >= 70).length,
    [rows]
  );

<<<<<<< HEAD
  // ---------- Loading / Not found ----------
=======
  // Loading / Not found
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
  const subjectLoading =
    (programIdNum && subjectByProgramQuery.isLoading) ||
    (!programIdNum && (programsQuery.isLoading || subjectAcrossProgramsQuery.isLoading));

<<<<<<< HEAD
  if (subjectLoading) return <div className="p-8 text-slate-300">Cargando materia…</div>;
  if (!subject) {
    return (
      <div className="p-8 text-white">
        Materia con ID <span className="text-cyan-300">{subjectId || "(vacío)"}</span> no encontrada.
=======
  if (subjectLoading) {
    return <div className="p-8 text-slate-300">Cargando materia…</div>;
  }
  if (!subject) {
    return (
      <div className="p-8 text-white">
        Materia con ID <span className="text-cyan-300">{subjectId || "(vacío)"}</span> no
        encontrada.
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
        <div className="mt-4">
          <button
            onClick={() => navigate(-1)}
            className="group inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-2.5 font-semibold text-slate-900 hover:bg-cyan-400"
          >
            <IoArrowBack /> Volver
          </button>
        </div>
      </div>
    );
  }

<<<<<<< HEAD
// ----------- Export XLSX -----------
const handleDownloadXlsx = async () => {
  // 1) Adaptar filas a Resultado[] (nota debe ser number)
  //    Si la nota es null (pendiente), la exportamos como 0 (o el valor que prefieras).
  const resultadosCompat: Resultado[] = rows.map((r) => ({
    id: String(r.id),
    studentId: String(r.id),
    materiaId: String(subjectId),
    nota: r.notaFinal ?? 0, // <-- evita null; Resultado exige number
  }));

  // 2) Armar un objeto "materia" ligero con los campos que espera tu helper
  //    y castear a any para no pelear con props extra del tipo completo.
  const materiaLite = {
    id: String(subject.id),               // si tu helper lo quiere string, usa String(); si no, Number()
    nombre: subject.name,
    codigo: subject.code,
    creditos: Number(subject.credits),
    semestre: Number(subject.semester),
    programaId: Number(subject.programId),
  } as any;

  // 3) Llamar al helper con los tipos correctos
  await exportMateriaReporteXLSX(
    materiaLite,
    estudiantesInscritos,
    resultadosCompat
  );
};

  // ---------- UI ----------
=======
  // Exportar XLSX
  const handleDownloadXlsx = async () => {
    const resultadosCompat: Resultado[] = rows.map((r) => ({
      id: r.id,
      studentId: r.id,
      materiaId: String(subjectId),
      nota: r.notaFinal,
      createdAt: null,
    }));
    // @ts-ignore helper espera shape similar
    await exportMateriaReporteXLSX(
      {
        id: subject.id,
        nombre: subject.name,
        codigo: subject.code,
        creditos: subject.credits,
        semestre: subject.semester,
        programaId: subject.programId,
      },
      estudiantesInscritos,
      resultadosCompat
    );
  };

  // ============== UI ==============
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-[#02013A] to-[#000085] p-4 text-white">
      <div className="w-full max-w-screen-2xl rounded-3xl border border-slate-800 bg-slate-900/30 p-8 shadow-2xl backdrop-blur-xl">
        <header className="mb-8">
          <button
            onClick={() => navigate(-1)}
            className="group mb-4 flex items-center gap-2 text-slate-400 hover:text-cyan-400"
          >
            <IoArrowBack />
            <span>Volver a la Lista de Materias</span>
          </button>

          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-3xl font-bold">{subject.name}</h1>
              <p className="mt-1 text-slate-400">Resultados y estadísticas del curso.</p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={handleDownloadXlsx}
                className="group flex items-center gap-2 rounded-lg bg-emerald-500 px-5 py-2.5 font-semibold text-slate-900 hover:bg-emerald-400"
              >
                <FiDownload /> Descargar XLSX
              </button>
            </div>
          </div>
        </header>

        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={FiUsers} label="Estudiantes Inscritos" value={rows.length} />
          <StatCard icon={FiBarChart2} label="Promedio del Curso" value={`${promedio}%`} />
          <StatCard icon={FiCheckCircle} label="Aprobados" value={aprobados} />
          <StatCard
            icon={FiXCircle}
            label="Reprobados"
            value={rows.filter((r) => r.notaFinal != null && r.notaFinal < 70).length}
          />
        </div>

        <main className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/50">
          <table className="w-full text-sm">
            <thead className="border-b border-white/10">
              <tr>
                <th className="py-3 px-4 text-left">Estudiante</th>
                <th className="py-3 px-4 text-left">Correo</th>
                <th className="py-3 px-4 text-left">Nota final</th>
                <th className="py-3 px-4 text-left">Estado</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-white/60">
                    Sin inscritos
                  </td>
                </tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.id} className="border-b border-white/5">
                    <td className="py-3 px-4">
                      {r.nombre} {r.apellido}
                    </td>
                    <td className="py-3 px-4">{r.email}</td>
                    <td className="py-3 px-4">{r.notaFinal == null ? "—" : `${r.notaFinal}%`}</td>
                    <td className="py-3 px-4">
                      {r.estado === "Aprobado" && (
                        <span className="inline-flex items-center rounded-full bg-emerald-600/10 text-emerald-400 px-2 py-0.5">
                          Aprobado
                        </span>
                      )}
                      {r.estado === "Reprobado" && (
                        <span className="inline-flex items-center rounded-full bg-rose-600/10 text-rose-400 px-2 py-0.5">
                          Reprobado
                        </span>
                      )}
                      {r.estado === "Pendiente" && (
                        <span className="inline-flex items-center rounded-full bg-amber-600/10 text-amber-400 px-2 py-0.5">
                          Pendiente
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </main>
      </div>
    </div>
  );
};

export default SubjectDetailAdmin;
