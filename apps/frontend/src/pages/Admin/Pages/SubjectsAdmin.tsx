// src/pages/Admin/Pages/SubjectsAdmin.tsx
import { useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { IoArrowBack } from "react-icons/io5";
import { FiArrowRight, FiUsers, FiSearch } from "react-icons/fi";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";

import { useAdminSubjectsByProgram } from "@/hooks/useAdminSubjectsByProgram";
import { useAdminProgram } from "@/hooks/useAdminProgram";
import type { Subject } from "@/services/adminCatalogService";
import { http } from "@/services/http";

<<<<<<< HEAD
// ---------- Card ----------
=======
// ---------- Card de materia ----------
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
const MateriaRow = ({
  s,
  index,
  preCount = 0,
}: {
  s: Subject;
  index: number;
  preCount?: number;
}) => {
  const navigate = useNavigate();
  return (
    <motion.div
      onClick={() => navigate(`/admin/subjects/${s.id}`)}
      className="group relative flex cursor-pointer items-center justify-between rounded-2xl border border-slate-800/80 bg-slate-900/50 p-5 shadow-lg transition-all hover:border-cyan-500/40"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: index * 0.05 }}
    >
      <div className="min-w-0">
        <h3 className="truncate text-[15.5px] font-semibold text-white">
          {s.name}
          {preCount > 0 && (
            <span className="ml-2 rounded-full bg-amber-500/20 px-2 py-0.5 text-xs font-semibold text-amber-300">
              {preCount} pre-reg
            </span>
          )}
        </h3>
        <p className="mt-0.5 text-xs text-slate-400">
          Código: <span className="text-slate-300">{s.code}</span>
          {" • "}Créditos: <span className="text-slate-300">{s.credits}</span>
        </p>
      </div>
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-800/70 transition-all group-hover:bg-cyan-500">
        <FiArrowRight className="h-5 w-5 text-slate-200 group-hover:-rotate-45 transition-transform" />
      </div>
    </motion.div>
  );
};

<<<<<<< HEAD
// ---------- Page ----------
export default function SubjectsAdmin() {
=======
// ---------- Página ----------
export default function SubjectsAdmin() {
  // Soporta /admin/escuela/:idEscuela/programa/:idPrograma y /admin/schools/:schoolId/program/:programId
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
  const { idEscuela, idPrograma, schoolId, programId } =
    useParams<{ idEscuela?: string; idPrograma?: string; schoolId?: string; programId?: string }>();

  const navigate = useNavigate();
  const escuelaId = Number(idEscuela ?? schoolId);
  const progId = Number(idPrograma ?? programId);

<<<<<<< HEAD
  // Materias
  const {
    data: subjects = [],
    isLoading,
    isError,
  } = useAdminSubjectsByProgram(progId);

  // Programa
  const { data: program } = useAdminProgram(progId, escuelaId);

  // Pre-registrados para conteo por materia (solo PENDING)
  const preRegsQuery = useQuery({
    queryKey: ["admin-pre-registered"],
    queryFn: async (): Promise<
      Array<{
        id: number;
        status?: "PENDING" | "INVITED" | "ACCEPTED" | "EXPIRED" | "REVOKED";
        subjects?: number[];
        preRegisteredSubjects?: { subjectId: number }[];
      }>
    > => {
      const { data } = await http.get("/api/admin/pre-registered"); // asegura prefijo /api
      const arr = Array.isArray(data?.data)
        ? (data.data as any[])
        : Array.isArray(data)
        ? (data as any[])
        : [];
      // solo PENDING para el badge
      return arr.filter((r) => String(r.status) === "PENDING");
    },
    staleTime: 30_000,
    refetchOnWindowFocus: true,
    refetchInterval: 4000, // refresco en vivo tras aprobar/eliminar
=======
  // Materias por programa
  const { data: subjects = [], isLoading, isError } = useAdminSubjectsByProgram(progId);

  // Nombre del programa
  const { data: program } = useAdminProgram(progId, escuelaId);

  // Pre-registrados para armar el conteo por materia
  const preRegsQuery = useQuery({
    queryKey: ["admin-pre-registered"],
    queryFn: async (): Promise<
      Array<{ id: number; subjects?: number[]; preRegisteredSubjects?: { subjectId: number }[] }>
    > => {
      const { data } = await http.get("/admin/pre-registered");
      return (Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : []) as any[];
    },
    staleTime: 30_000,
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
  });

  const preCountBySubject = useMemo(() => {
    const map = new Map<number, number>();
    for (const p of preRegsQuery.data ?? []) {
      const ids =
        (p.preRegisteredSubjects?.map((x) => Number(x.subjectId)) ??
          p.subjects ??
          []) as number[];
      for (const sid of ids) {
        map.set(sid, (map.get(sid) ?? 0) + 1);
      }
    }
    return map;
  }, [preRegsQuery.data]);

  // Agrupar por semestre
  const grouped = useMemo(() => {
    const bySem: Record<number, Subject[]> = {};
    subjects.forEach((s) => {
      const sem = Number(s.semester ?? 0) || 0;
      (bySem[sem] ??= []).push(s);
    });
    Object.values(bySem).forEach((list) => list.sort((a, b) => a.code.localeCompare(b.code)));
    return Object.entries(bySem).sort((a, b) => Number(a[0]) - Number(b[0]));
  }, [subjects]);

  // Renderiza la interfaz principal.
  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-[#02013A] to-[#000085] p-4 text-gray-200">
      <div className="mx-auto w-full max-w-screen-2xl rounded-3xl border border-slate-800 bg-slate-900/30 p-6 shadow-2xl">
        {/* Volver */}
        <button
          onClick={() => navigate(`/admin/escuela/${escuelaId}`)}
          className="group mb-6 inline-flex items-center gap-2 text-slate-400 hover:text-cyan-400"
        >
          <IoArrowBack className="h-5 w-5 group-hover:-translate-x-1 transition-transform" />
          <span>Volver a la escuela</span>
        </button>

<<<<<<< HEAD
        {/* Header */}
=======
        {/* Header con título + botones */}
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">{program?.name ?? "Programa"}</h1>
            <p className="mt-1 text-slate-400">Materias del programa agrupadas por semestres.</p>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-3 sm:mt-0">
            <div className="inline-flex overflow-hidden rounded-xl border border-cyan-500/25 bg-slate-800/40">
              <button
                onClick={() => navigate("/admin/students")}
                className="flex items-center gap-2 px-4 py-2.5 font-semibold text-slate-900 transition-colors bg-cyan-500 hover:bg-cyan-400"
              >
                <FiUsers className="h-4 w-4" />
                Gestionar
              </button>
              <button
                onClick={() => navigate("/admin/students/search")}
                className="flex items-center gap-2 px-4 py-2.5 font-semibold text-cyan-300 transition-colors hover:bg-cyan-500/10"
              >
                <FiSearch className="h-4 w-4" />
                Buscar
              </button>
            </div>
          </div>
        </div>

        {/* Estados */}
        {isLoading && (
          <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-800/50 py-16 text-center">
            <h3 className="text-2xl font-semibold text-white">Cargando materias…</h3>
          </div>
        )}

        {isError && (
          <div className="rounded-2xl border border-red-800 bg-red-900/30 py-16 text-center">
            <h3 className="text-2xl font-semibold text-red-200">Error cargando materias</h3>
          </div>
        )}

        {!isLoading && !isError && grouped.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-800/50 py-16 text-center">
            <h3 className="text-2xl font-semibold text-white">Sin materias</h3>
          </div>
        )}

        {!isLoading && !isError && grouped.length > 0 && (
          <div className="space-y-8">
            {grouped.map(([semestre, list]) => (
              <section key={semestre}>
                <h2 className="mb-4 text-lg font-semibold text-cyan-300">Semestre {semestre}</h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {list.map((s, i) => (
                    <MateriaRow
                      key={s.id}
                      s={s}
                      index={i}
                      preCount={preCountBySubject.get(Number(s.id)) ?? 0}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
