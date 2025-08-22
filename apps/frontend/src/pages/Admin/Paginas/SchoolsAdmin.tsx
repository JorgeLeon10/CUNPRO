import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaBriefcase, FaPalette, FaCog, FaBalanceScale } from 'react-icons/fa';
import { IoArrowBack } from "react-icons/io5";
import { FiArrowRight } from 'react-icons/fi'; // Icono para la acción

// --- Simulación de Datos (Idealmente importados desde un archivo central) ---
type Escuela = { 
  id: number; 
  nombre: string; 
  icono: React.ElementType; 
};

const escuelas: Escuela[] = [
  { id: 1, nombre: 'Transformación Empresarial', icono: FaBriefcase },
  { id: 2, nombre: 'Diseño y Comunicación', icono: FaPalette },
  { id: 3, nombre: 'Ingeniería', icono: FaCog },
  { id: 4, nombre: 'Ciencias Sociales Jurídicas y Gobierno', icono: FaBalanceScale },
];

type Programa = {
  id: number;
  escuelaId: number;
  nombre: string;
  malla: number;
  semestres: number;
  materias: number;
};

const programas: Programa[] = [
  { id: 101, escuelaId: 1, nombre: 'Administración de empresas', malla: 17, semestres: 9, materias: 57 },
  { id: 102, escuelaId: 1, nombre: 'Administración de Servicios de Salud', malla: 17, semestres: 10, materias: 57 },
  { id: 103, escuelaId: 1, nombre: 'Administración de la Seguridad Social', malla: 17, semestres: 10, materias: 57 },
  { id: 104, escuelaId: 1, nombre: 'Administración Deportiva', malla: 17, semestres: 10, materias: 57 },
];


// --- Componente para cada Fila de Programa ---
const ProgramaRow = ({ programa, idEscuela, index }: { programa: Programa, idEscuela: string | undefined, index: number }) => {
  const navigate = useNavigate();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsMounted(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const handleNavigate = () => {
    navigate(`/escuela/${idEscuela}/programa/${programa.id}`);
  };

  return (
    <div 
      onClick={handleNavigate}
      className={`
        group relative flex flex-col lg:flex-row lg:items-center justify-between p-6 rounded-2xl cursor-pointer
        transition-all duration-300 ease-in-out
        bg-slate-800/50 border border-slate-700
        hover:-translate-y-1 shadow-2xl hover:shadow-[0px_3px_18px_#00D3F2]
        ${isMounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}
      `}
      style={{ transitionDelay: `${index * 80}ms` }}
    >
      {/* Efecto de borde gradiente en hover */}
      <div className="absolute top-0 left-0 w-full h-full border-2 rounded-2xl border-transparent 
                     group-hover:border-cyan-400 transition-all duration-300 ease-in-out pointer-events-none"></div>

      {/* Nombre del programa */}
      <h3 className="text-xl font-semibold text-white mb-4 lg:mb-0 lg:flex-1">
        {programa.nombre}
      </h3>

      {/* Estadísticas y Botón de Acción */}
      <div className="flex items-center gap-4 md:gap-6">
        {/* Stats Pills */}
        <div className="flex items-center gap-3 text-sm">
          <div className="text-center bg-[#39A5C9] rounded-full px-4 py-2">
            <span className="font-bold text-white">{programa.malla}</span>
            <span className="text-white ml-1.5">Malla</span>
          </div>
          <div className="text-center bg-[#39A5C9] rounded-full px-4 py-2">
            <span className="font-bold text-white">{programa.semestres}</span>
            <span className="text-white ml-1.5">Semestres</span>
          </div>
          <div className="text-center bg-[#39A5C9] rounded-full px-4 py-2 hidden sm:block">
            <span className="font-bold text-white">{programa.materias}</span>
            <span className="text-white ml-1.5">Materias</span>
          </div>
        </div>

        {/* Icono de acción (visible en hover) */}
        <div className="w-12 h-12 flex items-center justify-center rounded-full bg-slate-700 
                        transition-all duration-300 -translate-x-4 opacity-0 group-hover:translate-x-0 group-hover:opacity-100">
          <FiArrowRight className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  );
};


// --- Componente Principal de la Página (Re-diseñado) ---
const SchoolAdmin = () => {
  const { idEscuela } = useParams<{ idEscuela: string }>();
  const navigate = useNavigate();

  const escuela = escuelas.find(e => e.id === Number(idEscuela));
  const programasDeLaEscuela = programas.filter(p => p.escuelaId === Number(idEscuela));
  const IconoEscuela = escuela?.icono;

  // Página de "No encontrado" con el nuevo estilo
  if (!escuela || !IconoEscuela) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-8">
        <h1 className="text-4xl font-bold mb-4">Escuela no encontrada</h1>
        <p className="text-gray-400 mb-8">No pudimos encontrar la escuela que buscas.</p>
        <button 
          onClick={() => navigate('/dashboardAdmin')} 
          className="flex items-center gap-2 px-6 py-3 rounded-lg font-semibold text-white transition-all duration-300
                     bg-gradient-to-r from-blue-600 to-cyan-500
                     hover:from-blue-500 hover:to-cyan-400 hover:shadow-lg hover:shadow-cyan-500/50 "
        >
          <IoArrowBack />
          Volver al Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#000085] to-[#02013A] text-gray-200 font-sans p-4 sm:p-6 lg:p-8">
      <div className="min-h-[95vh] rounded-3xl p-6 sm:p-8 border border-slate-800 
                     bg-slate-800/30 backdrop-blur-lg">
        
        {/* Botón para volver */}
        <button 
          onClick={() => navigate(-1)} 
          className="flex items-center gap-2 text-gray-400 hover:text-[#00D3F2] transition-colors mb-8 group"
        >
          <IoArrowBack className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
          <span>Volver</span>
        </button>

        {/* Header de la página */}
        <header className="flex flex-col sm:flex-row items-start sm:items-center gap-6 mb-10 pb-6">
          <div className="flex-shrink-0 w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-slate-700/50 flex items-center justify-center border border-slate-600">
            <IconoEscuela className="w-10 h-10 sm:w-12 sm:h-12 text-white" />
          </div>
          <div>
            <p className="text-cyan-400 font-medium mb-1">Programas de la escuela</p>
            <h1 className="text-3xl sm:text-4xl font-bold text-white">{escuela.nombre}</h1>
          </div>
        </header>

        {/* Lista de Programas */}
        <main>
          
          <div className="space-y-5">
            {programasDeLaEscuela.length > 0 ? (
              programasDeLaEscuela.map((programa, index) => (
                <ProgramaRow key={programa.id} programa={programa} idEscuela={idEscuela} index={index} />
              ))
            ) : (
              <div className="text-center py-16 px-6 rounded-2xl bg-slate-800/50 border border-slate-700">
                <h3 className="text-2xl font-semibold text-white">Sin Programas</h3>
                <p className="text-gray-400 mt-2">Actualmente no hay programas registrados para esta escuela.</p>
              </div>
            )}
          </div>
        </main>

      </div>
    </div>
  );
};

export default SchoolAdmin;
