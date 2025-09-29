import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { FaBriefcase, FaPalette, FaCog, FaBalanceScale } from "react-icons/fa";
import { IoArrowBack } from "react-icons/io5";
import { FiArrowRight } from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";

type Escuela = {
  id: number;
  nombre: string;
  icono: React.ElementType;
};

type Programa = {
  id: number;
  escuelaId: number;
  nombre: string;
  malla: number;
  semestres: number;
  materias: number;
};

const escuelas: Escuela[] = [
  { id: 1, nombre: "Transformación Empresarial", icono: FaBriefcase },
  { id: 2, nombre: "Diseño y Comunicación", icono: FaPalette },
  { id: 3, nombre: "Ingeniería", icono: FaCog },
  { id: 4, nombre: "Ciencias Sociales y Gobierno", icono: FaBalanceScale },
];

const programas: Programa[] = [
  { id: 101, escuelaId: 1, nombre: "Administración de empresas", malla: 17, semestres: 9, materias: 57 },
  { id: 102, escuelaId: 1, nombre: "Administración de Servicios de Salud", malla: 17, semestres: 10, materias: 57 },
  { id: 103, escuelaId: 1, nombre: "Administración de la Seguridad Social", malla: 17, semestres: 10, materias: 57 },
  { id: 301, escuelaId: 3, nombre: "Ingeniería de Sistemas", malla: 18, semestres: 10, materias: 60 },
  { id: 302, escuelaId: 3, nombre: "Ingeniería Industrial", malla: 18, semestres: 10, materias: 62 },
];

const ProgramaRow = ({
  programa,
  index,
  escuelaIdStr,
}: {
  programa: Programa;
  index: number;
  escuelaIdStr: string; // ya normalizado
}) => {
  const navigate = useNavigate();
  const handleNavigate = () => {
    navigate(`/admin/escuela/${escuelaIdStr}/programa/${programa.id}`);
  };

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
      <h3 className="mb-4 text-xl font-semibold text-white lg:mb-0 lg:flex-1">{programa.nombre}</h3>
      <div className="flex items-center gap-4 md:gap-6">
        <div className="flex items-center gap-3 text-sm">
          <div className="rounded-full bg-cyan-400/10 px-3 py-1.5"><span className="font-bold text-cyan-300">{programa.malla}</span><span className="ml-1.5 text-slate-300">Malla</span></div>
          <div className="rounded-full bg-cyan-400/10 px-3 py-1.5"><span className="font-bold text-cyan-300">{programa.semestres}</span><span className="ml-1.5 text-slate-300">Semestres</span></div>
          <div className="hidden rounded-full bg-cyan-400/10 px-3 py-1.5 sm:block"><span className="font-bold text-cyan-300">{programa.materias}</span><span className="ml-1.5 text-slate-300">Materias</span></div>
        </div>
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-808 transition-all duration-300 group-hover:bg-cyan-500">
          <FiArrowRight className="h-6 w-6 text-white transition-transform duration-300 group-hover:-rotate-45" />
        </div>
      </div>
    </motion.div>
  );
};

const SchoolsAdmin: React.FC = () => {
  // Soporta /admin/escuela/:idEscuela y /admin/schools/:schoolId
  const { idEscuela, schoolId } = useParams<{ idEscuela?: string; schoolId?: string }>();
  const navigate = useNavigate();

  const escuelaIdNum = Number(idEscuela ?? schoolId);
  const escuelaIdStr = String(escuelaIdNum);

  const escuela = escuelas.find((e) => e.id === escuelaIdNum);
  const programasDeLaEscuela = programas.filter((p) => p.escuelaId === escuelaIdNum);
  const IconoEscuela = escuela?.icono;

  if (!escuela || !IconoEscuela) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-[#02013A] to-[#000085] p-4 text-white">
        <div className="w-full max-w-lg rounded-3xl border border-slate-800 bg-slate-900/30 p-8 text-center shadow-2xl backdrop-blur-xl">
          <h1 className="text-4xl font-bold text-red-500">Error 404</h1>
          <h2 className="mb-4 text-2xl font-semibold">Escuela no encontrada</h2>
          <p className="mb-8 text-slate-400">La URL puede ser incorrecta o la escuela ya no existe.</p>
          <button
            onClick={() => navigate("/admin/dashboard")}
            className="group mx-auto flex items-center gap-2 rounded-lg bg-cyan-500 px-6 py-3 font-semibold text-slate-900 shadow-lg shadow-cyan-500/30 transition-all duration-300 hover:bg-cyan-400 hover:shadow-xl hover:shadow-cyan-500/40"
          >
            <IoArrowBack className="transition-transform duration-300 group-hover:-translate-x-1" />
            Volver al Dashboard
          </button>
        </div>
      </div>
    );
  }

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
            <IconoEscuela className="h-10 w-10 text-white sm:h-12 sm:w-12" />
          </div>
          <div>
            <p className="mb-1 font-medium text-cyan-400">Programas de la escuela</p>
            <h1 className="text-3xl font-bold text-white sm:text-4xl">{escuela.nombre}</h1>
          </div>
        </header>

        <main>
          <AnimatePresence>
            {programasDeLaEscuela.length > 0 ? (
              <div className="space-y-5">
                {programasDeLaEscuela.map((programa, index) => (
                  <ProgramaRow
                    key={programa.id}
                    programa={programa}
                    index={index}
                    escuelaIdStr={escuelaIdStr}
                  />
                ))}
              </div>
            ) : (
              <motion.div className="rounded-2xl border border-dashed border-slate-700 bg-slate-800/50 py-16 text-center" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
                <h3 className="text-2xl font-semibold text-white">Aún no hay programas</h3>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};

export default SchoolsAdmin;
