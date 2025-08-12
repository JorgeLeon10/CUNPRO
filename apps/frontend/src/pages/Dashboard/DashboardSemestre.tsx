import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FaArrowLeft, FaClock } from "react-icons/fa";
import { FiMenu, FiUser, FiSettings, FiLogOut, FiX } from 'react-icons/fi';
import { motion } from 'framer-motion';
import { BiMessageRoundedDetail } from 'react-icons/bi';
import { RiFlashlightLine } from 'react-icons/ri';
import { MdOutlineAnalytics } from 'react-icons/md';
import Logo from '../../assets/images/LogoBlanco.svg';
import Personaje from '../../assets/images/PersonajeING.svg';
import VideoPreview from '../../assets/images/Preview.png';
import PersonajeSem2 from '../../assets/images/Personaje2.svg';

// 🎵 Importa audio
import { useAudio } from '../audio/useAudio';


// ---------- helpers ----------
const generateSlug = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9 ]/g, '')
    .replace(/\s+/g, '-');

// ---------- tipos ----------
type Subject = { title: string; score: number; duration: string; slug?: string };
type Semester = {
  title: string;
  subtitle: string;
  subjects: Subject[];
  character: string;
};

// ---------- data ----------
const allSemesters: { [key: string]: Semester } = {
  "1": {
    title: 'primer semestre',
    subtitle: 'Ciclo Básico',
    character: Personaje,
    subjects: [
      { title: 'Cálculo diferencial e integral', score: 10, duration: '6min' },
      { title: 'Álgebra lineal', score: 8, duration: '6min' },
      { title: 'Geometría analítica', score: 10, duration: '30s' },
      { title: 'Física (mecánica, electricidad y magnetismo)', score: 10, duration: '6min' },
      { title: 'Fundamentos de programación', score: 5, duration: '6min' },
      { title: 'Lógica matemática', score: 7, duration: '6min' },
      { title: 'Estadística y probabilidad', score: 3, duration: '6min' },
      { title: 'Introducción a la ingeniería de sistemas', score: 3, duration: '6min' },
      { title: 'Metodos Numericos', score: 8, duration: '6min' },
      { title: 'Aritmetica', score: 2, duration: '6min' },
    ],
  },
  "2": {
    title: 'segundo semestre',
    subtitle: 'Núcleo de programación y software',
    subjects: [
      { title: 'Estructura de datos', score: 9, duration: '7min' },
      { title: 'Paradigmas de programación', score: 7, duration: '5min' },
      { title: 'Bases de datos', score: 8, duration: '6min' },
      { title: 'Ingeniería de software I', score: 6, duration: '4min' },
      { title: 'Programación orientada a objetos', score: 9, duration: '6min' },
      { title: 'Taller de algoritmos', score: 7, duration: '8min' },
    ],
    character: PersonajeSem2,
  },
};

// ---------- componente ----------
const DashboardSemestre = () => {
  const { id } = useParams();
  const semestreKey = String(id ?? "");
  const semesterData = allSemesters[semestreKey] ?? null;

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();

  // 🎵 Hook de audio
  const { play} = useAudio();

  

  if (!semesterData) {
    return <div className="text-white p-10">Semestre no encontrado</div>;
  }

  const handleStart = () => {
    play('ui.continue');
    navigate('/dashboard1');
  };

  const handleMenuOpen = () => {
    play('ui.modalOpen');
    setIsMenuOpen(true);
  };

  const handleMenuClose = () => {
    play('ui.click');
    setIsMenuOpen(false);
  };

  const handleVideoClick = () => {
    play('ui.popup');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] text-white font-inter p-6 md:p-10">
      {/* Sidebar */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-50 flex">
          <motion.div
            initial={{ x: -200 }}
            animate={{ x: 0 }}
            exit={{ x: -200 }}
            transition={{ duration: 0.2 }}
            className="w-72 h-full bg-[#1E1B4B] text-white p-6 flex flex-col justify-between rounded-r-2xl shadow-lg"
          >
            <div>
              <div className="flex justify-between items-center mb-6">
                <img src={Logo} alt="Logo" className="w-24 h-auto object-contain" />
                <button onClick={handleMenuClose}>
                  <FiX className="text-white" size={24} />
                </button>
              </div>
              <ul className="space-y-5">
                {[
                  { icon: <FiUser size={18} />, label: 'Perfil del estudiante' },
                  { icon: <RiFlashlightLine size={18} />, label: 'Progreso académico' },
                  { icon: <MdOutlineAnalytics size={18} />, label: 'Estadísticas de cursos' },
                  { icon: <BiMessageRoundedDetail size={18} />, label: 'Centro de mensajes' },
                  { icon: <FiSettings size={18} />, label: 'Configuración' },
                ].map((item, i) => (
                  <li
                    key={i}
                    className="flex items-center gap-4 text-sm font-medium hover:text-violet-400 cursor-pointer"
                    onMouseEnter={() => play('ui.hover')}
                  >
                    {item.icon}
                    {item.label}
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-4">
              <button
                className="flex items-center gap-3 text-sm font-medium hover:text-red-500"
                onClick={() => play('ui.continue')}
              >
                <FiLogOut size={18} />
                Cerrar sesión
              </button>
              <div className="flex items-center gap-3 mt-4">
                <div className="w-7 h-7 rounded-full bg-yellow-500 flex items-center justify-center text-black font-bold">A</div>
                <p className="text-sm">Paula Camila</p>
              </div>
            </div>
          </motion.div>
          <div className="flex-1 bg-[#00000070]" onClick={handleMenuClose} />
        </div>
      )}

      {/* Header */}
      <header className="flex justify-between items-center mb-15">
        <div className="flex items-center gap-4">
          <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Florencia" alt="Perfil" className="w-20 h-20 rounded-full bg-white" />
          <div className="flex flex-col">
            <div>
              <h2 className="text-xl font-bold">Paula Camila</h2>
              <p className="text-md font-medium">Romero Lopez</p>
            </div>
            <button 
            onClick={handleStart} className="mt-1 flex items-center gap-1 text-white hover:text-purple-300 transition text-sm font-medium">
              <FaArrowLeft className="mr-2" />Volver
            </button>
          </div>
        </div>
        <button className="text-white hover:text-violet-300" onClick={handleMenuOpen}>
          <FiMenu size={30} />
        </button>
      </header>

      {/* Panel superior */}
      <div className="grid grid-cols-1 md:grid-cols-[4.5fr_1fr] gap-6 mb-5 items-stretch">
        <div className="relative bg-white text-slate-900 rounded-xl p-6 flex flex-col justify-between min-h-[250px]">
          <div>
            <p className="text-sm font-semibold text-gray-500">{semesterData.subtitle}</p>
            <h2 className="text-2xl font-bold">{semesterData.title}</h2>
            <p className="text-md mt-2 font-semibold text-gray-500">0/{semesterData.subjects.length}</p>
            <p className="text-sm font-medium text-gray-400 mt-4 mb-1">Avance 50%</p>
            <div className="w-full h-2 bg-indigo-100 rounded-full overflow-hidden">
              <div className="h-full bg-purple-400 transition-all duration-500" style={{ width: '50%' }} />
            </div>
          </div>
          <img
            src={semesterData.character}
            alt="Guía"
            className="absolute bottom-0 right-2 w-36 sm:w-20 md:w-24 lg:w-48 xl:right-10 z-10"
          />
        </div>

        <div className="flex justify-center items-center w-full">
          <div className="relative w-full min-w-[280px] md:min-w-[445px] aspect-video rounded-xl overflow-hidden shadow-lg border border-white/50 bg-black/20">
            <img src={VideoPreview} alt="Video" className="w-full h-full object-cover" />
            <div className="absolute inset-0 flex items-center justify-center bg-[#1122337c]">
              <button
                className="bg-white text-black px-4 py-2 rounded-lg font-semibold text-sm shadow-md hover:scale-105 transition"
                onClick={handleVideoClick}
              >
                ▶ Ver video
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tarjetas de materias */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
        {semesterData.subjects.map((subject, idx) => {
          const slug = generateSlug(subject.title);
          return (
            <div
              key={idx}
              role="button"
              tabIndex={0}
              onClick={() => {
                play('feedback.correct');
                navigate(`/materia/${slug}`);
              }}
              onKeyDown={(e) => e.key === 'Enter' && navigate(`/materia/${slug}`)}
              className="bg-white text-slate-900 rounded-xl p-6 flex justify-between items-start hover:scale-[1.01] transition-all shadow-sm cursor-pointer"
            >
              <div>
                <p className="text-sm font-semibold mb-2">{subject.title}</p>
                <div className="flex items-center gap-3 text-sm text-gray-500">
                  <span className="text-pink-600 font-bold">{subject.score.toString().padStart(2, '0')}</span>
                  <div className="flex items-center gap-1">
                    <FaClock />
                    <span>{subject.duration}</span>
                  </div>
                </div>
              </div>
              <div className="text-2xl">🧠</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DashboardSemestre;
