// src/pages/Admin/Pages/SchoolsAdmin.tsx
import React, { useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";
import { IoArrowBack } from "react-icons/io5";
import { FaBriefcase, FaPalette, FaCog, FaBalanceScale } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import { useAdminProgramsBySchool } from "@/hooks/useAdminProgramsBySchool";

function useSchoolHeader(schoolId?: number) {
  const Icon = useMemo(() => {
    switch (schoolId) {
      case 1: return FaBriefcase;
      case 2: return FaPalette;
      case 3: return FaCog;
      default: return FaBalanceScale;
    }
  }, [schoolId]);
  return { Icon };
}

type ProgramRowProps = {
  id: number;
  name: string;
  gridVersion?: string | null;     // ← puede ser null/undefined
  totalSemesters?: number;         // ← puede ser undefined
  escuelaIdStr: string;
  index: number;
};

function ProgramaRow({
  id,
  name,
  gridVersion,
  totalSemesters,
  escuelaIdStr,
  index,
}: ProgramRowProps) {
  const navigate = useNavigate();
  const handleNavigate = () => navigate(`/admin/escuela/${escuelaIdStr}/programa/${id}`);

  return (
    <motion.div
      onClick={handleNavigate}
      className="group relative flex cursor-pointer flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/50 p-6 shadow-lg transition-shadow duration-300 hover:shadow-cyan-500/20 lg:flex-row lg:items-center"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.08 }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && handleNavigate()}
    >
      <div className="absolute left-0 top-0 h-full w-full rounded-2xl border-2 border-transparent opacity-0 transition-all duration-300 group-hover:border-cyan-400 group-hover:opacity-100" />
      <h3 className="mb-4 text-xl font-semibold text-white lg:mb-0 lg:flex-1">{name}</h3>

      <div className="flex items-center gap-4 md:gap-6">
        <div className="flex items-center gap-3 text-sm">
          <div className="rounded-full bg-cyan-400/10 px-3 py-1.5">
            <span className="font-bold text-cyan-300">{gridVersion ?? "—"}</span>
            <span className="ml-1.5 text-slate-300">Malla</span>
          </div>
          <div className="rounded-full bg-cyan-400/10 px-3 py-1.5">
            <span className="font-bold text-cyan-300">{totalSemesters ?? 0}</span>
            <span className="ml-1.5 text-slate-300">Semestres</span>
          </div>
        </div>
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-800 transition-all duration-300 group-hover:bg-cyan-500">
          <FiArrowRight className="h-6 w-6 text-white transition-transform duration-300 group-hover:-rotate-45" />
        </div>
      </div>
    </motion.div>
  );
}

const SchoolsAdmin: React.FC = () => {
  const { idEscuela, schoolId } = useParams<{ idEscuela?: string; schoolId?: string }>();
  const navigate = useNavigate();

  // normaliza y evita NaN
  const escuelaIdNum = Number(idEscuela ?? schoolId);
  const escuelaId = Number.isFinite(escuelaIdNum) ? escuelaIdNum : undefined;
  const escuelaIdStr = escuelaId !== undefined ? String(escuelaId) : "0";

  const { data: programs, isLoading, isError } = useAdminProgramsBySchool(escuelaId ?? 0);

  const schoolName =
    escuelaId === 1 ? "Transformación Empresarial" :
    escuelaId === 2 ? "Diseño y Comunicación" :
    escuelaId === 3 ? "Ingeniería" :
    escuelaId === 4 ? "Ciencias Sociales y Gobierno" : "Escuela";

  const { Icon } = useSchoolHeader(escuelaId);

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-[#02013A] to-[#000085] p-4 font-sans text-gray-200 sm:p-6 lg:p-8">
      <div className="w-full max-w-screen-2xl mx-auto rounded-3xl border border-slate-800 bg-slate-900/30 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
        <button
          onClick={() => navigate("/admin/dashboard")}
          className="group mb-8 flex items-center gap-2 text-slate-400 transition-colors hover:text-cyan-400"
        >
          <IoArrowBack className="h-5 w-5 transition-transform duration-300 group-hover:-translate-x-1" />
          <span>Volver</span>
        </button>

        <header className="mb-10 flex flex-col items-start gap-6 border-b border-slate-800 pb-6 sm:flex-row sm:items-center">
          <div className="flex h-20 w-20 flex-shrink-0 items-center justify-center rounded-2xl border border-slate-700 bg-slate-800 sm:h-24 sm:w-24">
            <Icon className="h-10 w-10 text-white sm:h-12 sm:w-12" />
          </div>
          <div>
            <p className="mb-1 font-medium text-cyan-400">Programas de la escuela</p>
            <h1 className="text-3xl font-bold text-white sm:text-4xl">{schoolName}</h1>
          </div>
        </header>

        <main>
          {isLoading && (
            <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-800/50 py-16 text-center">
              <h3 className="text-2xl font-semibold text-white">Cargando programas…</h3>
            </div>
          )}

          {isError && (
            <div className="rounded-2xl border border-dashed border-red-800 bg-red-900/30 py-16 text-center">
              <h3 className="text-2xl font-semibold text-red-200">Error cargando programas</h3>
            </div>
          )}

          {!isLoading && !isError && (
            <AnimatePresence>
             {Array.isArray(programs) && programs.length > 0 ? (
                <div className="space-y-5">
                  {(programs ?? [])
                    // elimina nulos/undefined sin type predicate personalizado
                    .filter((p): p is NonNullable<typeof p> => !!p)
                    .map((p, index) => (
                      <ProgramaRow
                        key={p.id}
                        id={p.id}
                        name={p.name ?? `Programa ${p.id}`}
                        gridVersion={p.gridVersion ?? null}
                        totalSemesters={p.totalSemesters ?? 0}
                        escuelaIdStr={escuelaIdStr}
                        index={index}
                      />
                    ))}
                </div>
              ) : (
                <motion.div
                  className="rounded-2xl border border-dashed border-slate-700 bg-slate-800/50 py-16 text-center"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                >
                  <h3 className="text-2xl font-semibold text-white">Aún no hay programas</h3>
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </main>
      </div>
    </div>
  );
};

export default SchoolsAdmin;
