// src/pages/Admin/Paginas/SubjectsAdmin.tsx
// Importa React.
import React from 'react';
// Importa `useParams` para leer parámetros de la URL y `useNavigate` para la navegación.
import { useParams, useNavigate } from 'react-router-dom';
// Importa los íconos necesarios para los botones.
import { FiArrowRight, FiUsers, FiSearch } from 'react-icons/fi';
import { IoArrowBack } from 'react-icons/io5';
// Importa `motion` de Framer Motion para las animaciones.
import { motion } from 'framer-motion';
// Importa los datos de prueba de escuelas, programas y materias.
import { escuelas, programas, materias } from '../../../types/mockData';
// Importa el tipo de dato `Materia` para garantizar el tipado correcto.
import type { Materia } from '../../../types/academico';

// --- ITEM DE MATERIA ---
// Componente que representa una tarjeta interactiva para una materia.
const MateriaRow = ({ materia, index }: { materia: Materia; index: number }) => {
  const navigate = useNavigate();

  // Función para redirigir a la página de resultados de la materia.
  const handleNavigate = () => {
    navigate(`/admin/materia/${materia.id}/resultados`);
  };

  return (
    // `motion.div` para aplicar animación de entrada con un retraso escalonado.
    <motion.div
      onClick={handleNavigate}
      className="group relative flex cursor-pointer items-center justify-between rounded-2xl border border-slate-800/80 bg-slate-900/50 p-5 shadow-lg transition-all duration-300 hover:border-cyan-500/40 hover:shadow-cyan-500/10"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: index * 0.05 }}
      role="button"
      tabIndex={0}
      // Manejador para la accesibilidad, permite la navegación con la tecla Enter.
      onKeyDown={(e) => e.key === 'Enter' && handleNavigate()}
    >
      <div className="min-w-0">
        {/* Nombre de la materia truncado si es demasiado largo. */}
        <h3 className="truncate text-[15.5px] font-semibold text-white">
          {materia.nombre}
        </h3>
        <p className="mt-0.5 text-xs text-slate-400">
          Créditos: <span className="text-slate-300">{materia.creditos}</span>
        </p>
      </div>

      <div className="flex items-center gap-3">
        {/* Flecha de navegación con animación al pasar el cursor. */}
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-800/70 transition-all duration-300 group-hover:bg-cyan-500">
          <FiArrowRight className="h-5 w-5 text-slate-200 transition-transform duration-300 group-hover:-rotate-45" />
        </div>
      </div>

      {/* Borde de realce sutil que aparece al pasar el cursor. */}
      <span className="pointer-events-none absolute inset-0 rounded-2xl ring-0 ring-cyan-400/0 transition-all duration-300 group-hover:ring-2 group-hover:ring-cyan-400/20" />
    </motion.div>
  );
};

// --- COMPONENTE PRINCIPAL ---
const SubjectsAdmin: React.FC = () => {
  // Obtiene los IDs de la escuela y el programa de la URL.
  const { idEscuela, idPrograma } = useParams<{ idEscuela: string; idPrograma: string }>();
  const navigate = useNavigate();

  // Busca los objetos de la escuela y el programa.
  const escuela = escuelas.find((e) => e.id === Number(idEscuela));
  const programa = programas.find((p) => p.id === Number(idPrograma));

  // Filtra y agrupa las materias del programa por semestre.
  const materiasAgrupadas = materias
    .filter((m) => m.programaId === Number(idPrograma))
    .reduce((acc, materia) => {
      const semestre = materia.semestre;
      // Operador de asignación `||=` (o lógico) para inicializar el array si no existe.
      (acc[semestre] ||= []).push(materia);
      return acc;
    }, {} as Record<number, Materia[]>);

  // Muestra un mensaje de error si la información no se encuentra.
  if (!escuela || !programa) {
    return <div className="p-6 text-white">Información no encontrada.</div>;
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-[#02013A] to-[#000085] p-4 font-sans text-gray-200 sm:p-6 lg:p-8">
      <div className="mx-auto w-full max-w-screen-2xl rounded-3xl border border-slate-800 bg-slate-900/30 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
        <header className="mb-8">
          {/* Botón para volver a la página de la escuela. */}
          <button
            onClick={() => navigate(`/admin/escuela/${idEscuela}`)}
            className="group mb-5 inline-flex items-center gap-2 text-slate-400 transition-colors hover:text-cyan-400"
          >
            <IoArrowBack className="h-5 w-5 transition-transform duration-300 group-hover:-translate-x-1" />
            <span>Volver a {escuela.nombre}</span>
          </button>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              {/* Título de la página con el nombre del programa. */}
              <h1 className="text-3xl font-bold text-white">{programa.nombre}</h1>
              <p className="mt-1 text-slate-400">Materias del programa agrupadas por semestre.</p>
            </div>

            {/* Grupo de botones para la gestión de estudiantes. */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex overflow-hidden rounded-xl border border-cyan-500/25 bg-slate-800/40">
                {/* Botón para gestionar estudiantes. */}
                <button
                  onClick={() => navigate('/admin/students')}
                  className="flex items-center gap-2 px-4 py-2.5 font-semibold text-slate-900 transition-colors
                           bg-cyan-500 hover:bg-cyan-400"
                  aria-label="Gestionar estudiantes"
                >
                  <FiUsers className="h-4 w-4" />
                  Gestionar
                </button>
                {/* Botón para buscar estudiantes. */}
                <button
                  onClick={() => navigate('/admin/search-students')}
                  className="flex items-center gap-2 px-4 py-2.5 font-semibold text-cyan-300 transition-colors
                           hover:bg-cyan-500/10"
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
          {/* Renderizado condicional: muestra las materias o un mensaje si no hay ninguna. */}
          {Object.keys(materiasAgrupadas).length > 0 ? (
            // Mapea sobre los semestres para crear una sección por cada uno.
            Object.entries(materiasAgrupadas).map(([semestre, materiasDelSemestre]) => (
              <section key={semestre}>
                {/* Título del semestre. */}
                <h2 className="mb-4 text-lg font-semibold text-cyan-300">
                  Semestre {semestre}
                </h2>

                {/* Grid para las tarjetas de materias. */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {/* Mapea sobre las materias del semestre para renderizar las tarjetas. */}
                  {materiasDelSemestre.map((materia, index) => (
                    <MateriaRow key={materia.id} materia={materia} index={index} />
                  ))}
                </div>
              </section>
            ))
          ) : (
            // Mensaje de "Sin Materias" si el array está vacío.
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