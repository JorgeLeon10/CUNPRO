// src/pages/Admin/Paginas/SubjectsAdmin.tsx
import React, { useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiArrowRight, FiUsers, FiSearch } from 'react-icons/fi';
import { IoArrowBack } from 'react-icons/io5';
import { motion } from 'framer-motion';

import { escuelas, programas, materias } from '../../../types/mockData';
import type { Materia } from '../../../types/academico';

/* ------------------------- Tarjeta de Materia ------------------------- */
const MateriaRow = ({ materia, index }: { materia: Materia; index: number }) => {
  const navigate = useNavigate();
  const handleNavigate = () => navigate(`/admin/materia/${materia.id}/resultados`);

  return (
    <motion.div
      onClick={handleNavigate}
      className="group relative flex cursor-pointer items-center justify-between rounded-2xl border border-slate-800/80 bg-slate-900/50 p-5 shadow-lg transition-all duration-300 hover:border-cyan-500/40 hover:shadow-cyan-500/10"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: index * 0.05 }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && handleNavigate()}
    >
      <div className="min-w-0">
        <h3 className="truncate text-[15.5px] font-semibold text-white">{materia.nombre}</h3>
        <p className="mt-0.5 text-xs text-slate-400">
          Créditos: <span className="text-slate-300">{materia.creditos}</span>
          {' • '}Código: <span className="text-slate-300">{materia.codigo}</span>
          {/* Se quitó: Malla por tarjeta */}
        </p>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-800/70 transition-all duration-300 group-hover:bg-cyan-500">
          <FiArrowRight className="h-5 w-5 text-slate-200 transition-transform duration-300 group-hover:-rotate-45" />
        </div>
      </div>

      <span className="pointer-events-none absolute inset-0 rounded-2xl ring-0 ring-cyan-400/0 transition-all duration-300 group-hover:ring-2 group-hover:ring-cyan-400/20" />
    </motion.div>
  );
};

/* --------------------------- Página principal --------------------------- */
const SubjectsAdmin: React.FC = () => {
  const { idEscuela, idPrograma } = useParams<{ idEscuela: string; idPrograma: string }>();
  const navigate = useNavigate();

  const escuela = escuelas.find((e) => e.id === Number(idEscuela));
  const programa = programas.find((p) => p.id === Number(idPrograma));

  // Materias del programa
  const materiasPrograma = useMemo(
    () => materias.filter((m) => m.programaId === Number(idPrograma)),
    [idPrograma]
  );

  // Si todas comparten una malla, tomamos la primera (fallback seguro)
  const mallaPrograma = useMemo(() => {
    const set = new Set(materiasPrograma.map((m) => m.malla));
    // Si hubiera más de una (caso raro), mostramos la primera para no romper el diseño.
    return materiasPrograma.length ? [...set][0] : undefined;
  }, [materiasPrograma]);

  // Agrupar por semestre
  const materiasAgrupadas = useMemo(() => {
    return materiasPrograma.reduce((acc, materia) => {
      (acc[materia.semestre] ||= []).push(materia);
      return acc;
    }, {} as Record<number, Materia[]>);
  }, [materiasPrograma]);

  if (!escuela || !programa) {
    return <div className="p-6 text-white">Información no encontrada.</div>;
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-[#02013A] to-[#000085] p-4 font-sans text-gray-200 sm:p-6 lg:p-8">
      <div className="mx-auto w-full max-w-screen-2xl rounded-3xl border border-slate-800 bg-slate-900/30 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
        <header className="mb-8">
          <button
            onClick={() => navigate(`/admin/escuela/${idEscuela}`)}
            className="group mb-5 inline-flex items-center gap-2 text-slate-400 transition-colors hover:text-cyan-400"
          >
            <IoArrowBack className="h-5 w-5 transition-transform duration-300 group-hover:-translate-x-1" />
            <span>Volver a {escuela.nombre}</span>
          </button>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white">{programa.nombre}</h1>
              {/* Muestra la malla justo debajo del nombre del programa */}
              {mallaPrograma !== undefined && (
                <p className="text-sm text-slate-300">
                  Malla: <span className="font-semibold text-cyan-300">{mallaPrograma}</span>
                </p>
              )}
              <p className="mt-1 text-slate-400">Materias del programa agrupadas por semestre.</p>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-3 sm:mt-0">
              <div className="inline-flex overflow-hidden rounded-xl border border-cyan-500/25 bg-slate-800/40">
                <button
                  onClick={() => navigate('/admin/students')}
                  className="flex items-center gap-2 px-4 py-2.5 font-semibold text-slate-900 transition-colors bg-cyan-500 hover:bg-cyan-400"
                  aria-label="Gestionar estudiantes"
                >
                  <FiUsers className="h-4 w-4" />
                  Gestionar
                </button>
                <button
                  onClick={() => navigate('/admin/search-students')}
                  className="flex items-center gap-2 px-4 py-2.5 font-semibold text-cyan-300 transition-colors hover:bg-cyan-500/10"
                  aria-label="Buscar estudiantes"
                >
                  <FiSearch className="h-4 w-4" />
                  Buscar
                </button>
              </div>
            </div>
          </div>
        </header>

        <main className="space-y-8">
          {Object.keys(materiasAgrupadas).length > 0 ? (
            Object.entries(materiasAgrupadas).map(([semestre, materiasDelSemestre]) => (
              <section key={semestre}>
                <h2 className="mb-4 text-lg font-semibold text-cyan-300">Semestre {semestre}</h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {materiasDelSemestre.map((materia, index) => (
                    <MateriaRow key={materia.id} materia={materia} index={index} />
                  ))}
                </div>
              </section>
            ))
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-800/50 py-16 text-center">
              <h3 className="text-2xl font-semibold text-white">Sin Materias</h3>
              <p className="mt-2 text-slate-400">No hay materias registradas para este programa.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default SubjectsAdmin;
