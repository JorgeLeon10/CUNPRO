import React, { useState } from 'react';
import TROFEO from '../../assets/images/Trofeo.svg';
import { FiMenu,FiUser,FiSettings,FiLogOut,FiX,} from 'react-icons/fi';
import { BiMessageRoundedDetail } from 'react-icons/bi';
import { RiFlashlightLine } from 'react-icons/ri';
import { MdOutlineAnalytics } from 'react-icons/md';
import { motion } from 'framer-motion';
import Logo from '../../assets/images/LogoBlanco.svg';


type Semester = {
  title: string;
  subtitle: string;
  total: number;
  completed: number;
  color: 'red-500' | 'gray-500' | 'green-500';
};

const semesters: Semester[] = [
  { title: 'primer semestre', subtitle: 'Ciclo Básico', total: 8, completed: 0, color: 'red-500' },
  { title: 'segundo semestre', subtitle: 'Núcleo de programación y software', total: 8, completed: 0, color: 'gray-500' },
  { title: 'tercer semestre', subtitle: 'Sistemas, redes y hardware', total: 8, completed: 0, color: 'green-500' },
  { title: 'cuarto semestre', subtitle: 'Núcleo de programación y software', total: 8, completed: 0, color: 'gray-500' },
  { title: 'quinto semestre', subtitle: 'Sistemas, redes y hardware', total: 6, completed: 0, color: 'red-500' },
  { title: 'sexto semestre', subtitle: 'Gestión y proyectos', total: 6, completed: 0, color: 'red-500' },
  { title: 'séptimo semestre', subtitle: 'Especialización técnica y tendencias', total: 8, completed: 0, color: 'gray-500' },
  { title: 'octavo semestre', subtitle: 'Formación complementaria y humanística', total: 5, completed: 0, color: 'red-500' },
];

const ProgressBar = ({ completed, total, color }: { completed: number; total: number; color: Semester['color'] }) => {
  const percentage = (completed / total) * 100;
  const bgColors = {
    'red-500': 'bg-red-500',
    'gray-500': 'bg-gray-500',
    'green-500': 'bg-green-500',
  };
  return (
    <div className="w-full h-2 bg-indigo-200 rounded-full overflow-hidden">
      <div className={`h-full ${bgColors[color]} transition-all duration-500`} style={{ width: `${percentage}%` }} />
    </div>
  );
};

const SemesterCard = ({ semester }: { semester: Semester }) => (
  <div className="bg-white rounded-xl border shadow p-4 flex flex-col justify-between cursor-pointer hover:scale-[1.02] transition-all">
    <div>
      <p className="text-xs font-semibold text-slate-950 leading-snug">{semester.subtitle}</p>
      <h3 className="text-lg font-semibold text-slate-950">{semester.title}</h3>
    </div>
    <div className="mt-2">
      <ProgressBar completed={semester.completed} total={semester.total} color={semester.color} />
      <p className="text-right text-sm font-bold text-gray-400 mt-1">{semester.completed}/{semester.total}</p>
    </div>
  </div>
);

const Dashboard = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] text-white font-inter p-4 md:p-10">
      {/* Menú hamburguesa lateral */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-50 flex">
          {/* Sidebar */}
          <motion.div
            initial={{ x: -200 }}
            animate={{ x: 0 }}
            exit={{ x: -200 }}
            transition={{ duration: 0.2 }}
            className="w-72 h-full bg-[#1E1B4B] text-white p-6 flex flex-col justify-between rounded-r-2xl shadow-lg"
          >
            <div>
             <div className="flex justify-between items-center mb-6">
                <img
                    src={Logo}
                    alt="Logo"
                    className="w-24 h-auto object-contain" 
                />
                <button onClick={() => setIsMenuOpen(false)}>
                    <FiX className="text-white" size={24} />
                </button>
                </div>
                <ul className="space-y-5">
                <li className="flex items-center gap-4 text-sm font-medium hover:text-violet-400 cursor-pointer">
                    <FiUser size={18} />
                    Perfil del estudiante
                </li>
                <li className="flex items-center gap-4 text-sm font-medium hover:text-violet-400 cursor-pointer">
                    <RiFlashlightLine size={18} />
                    Progreso académico
                </li>
                <li className="flex items-center gap-4 text-sm font-medium hover:text-violet-400 cursor-pointer">
                    <MdOutlineAnalytics size={18} />
                    Estadísticas de cursos
                </li>
                <li className="flex items-center gap-4 text-sm font-medium hover:text-violet-400 cursor-pointer">
                    <BiMessageRoundedDetail size={18} />
                    Centro de mensajes
                </li>
                <li className="flex items-center gap-4 text-sm font-medium hover:text-violet-400 cursor-pointer">
                    <FiSettings size={18} />
                    Configuración
                </li>
                </ul>

            </div>
            <div className="space-y-4">
              <button className="flex items-center gap-3 text-sm font-medium hover:text-red-500">
                <FiLogOut size={18} />
                Cerrar sesión
              </button>
              <div className="flex items-center gap-3 mt-4">
                <div className="w-7 h-7 rounded-full bg-yellow-500 flex items-center justify-center text-black font-bold">A</div>
                <p className="text-sm">Paula Camila</p>
              </div>
            </div>
          </motion.div>
          {/* Overlay */}
          <div className="flex-1 bg-[#00000070]" onClick={() => setIsMenuOpen(false)}></div>
        </div>
      )}

      {/* Header de perfil */}
      <header className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <img
            src="https://api.dicebear.com/7.x/avataaars/svg?seed=Florencia"
            alt="Perfil"
            className="w-20 h-20 rounded-full bg-white"
          />
          <div>
            <h1 className="text-2xl font-bold">Paula Camila</h1>
            <p className="text-lg font-medium">Romero Lopez</p>
          </div>
        </div>
        <button
          className="text-indigo-100 p-1 rounded-sm hover:bg-indigo-200 hover:text-slate-950 transition"
          onClick={() => setIsMenuOpen(true)}
        >
          <FiMenu size={34} />
        </button>
      </header>

      {/* Título */}
      <h2 className="text-4xl font-semibold mb-22">Escuela Administración de empresas</h2>

      {/* Panel superior */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="relative col-span-1 md:col-span-2">
          <img
            src={TROFEO}
            alt="Trofeo"
            className="absolute -top-18 -right-2 w-30 sm:-top-20 sm:right-12 sm:w-28 lg:-top-34 lg:right-6 lg:w-60 z-10"
          />
          <div className="bg-white text-slate-950 p-10 rounded-xl shadow flex flex-col justify-between relative z-0">
            <div>
              <p className="text-xl sm:text-2xl md:text-3xl font-semibold">Administración</p>
              <h3 className="text-3xl sm:text-4xl md:text-5xl font-bold">de empresas</h3>
            </div>
            <div className="mt-8">
              <p className="text-sm font-semibold text-gray-400 mb-1">Avance 50%</p>
              <div className="w-full h-2 bg-indigo-100 rounded-full overflow-hidden">
                <div className="h-full bg-yellow-400" style={{ width: '50%' }} />
              </div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow h-full p-26" />
      </div>

      {/* Tarjetas de semestre */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-8">
        {semesters.map((semester, index) => (
          <SemesterCard key={index} semester={semester} />
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
