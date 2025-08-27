import React, { useEffect, useMemo, useState } from "react";
import { FiMenu, FiUser, FiSettings, FiLogOut, FiX } from "react-icons/fi";
import { BiMessageRoundedDetail } from "react-icons/bi";
import { RiFlashlightLine } from "react-icons/ri";
import { MdOutlineAnalytics } from "react-icons/md";
import { motion } from "framer-motion";
import Logo from "../../assets/images/LogoBlanco.svg";
import { useNavigate } from "react-router-dom";
import Preview from "../../assets/images/Preview.png";
import { useAuth } from '../../context/AuthContext'; // Importamos el hook
import { useRive, Layout, Fit, Alignment, useStateMachineInput } from '@rive-app/react-canvas';
import TrofeoKunAnimado from "@/assets/Rive/RiveTransversal/01_Kun_Animation_trophy.riv"; 



// El tipo 'Semester' y la data mock de 'semesters' pueden seguir aquí por ahora
type Semester = {
  id: number;
  title: string;
  subtitle: string;
  total: number;
  completed: number;
  color: "red-500" | "gray-500" | "green-500";
};
const RIVE_STATE_MACHINE = "State Machine 1";

  


const semesters: Semester[] = [
    { id: 1, title: "primer semestre", subtitle: "Ciclo Básico", total: 8, completed: 0, color: "red-500" },
    { id: 2, title: "segundo semestre", subtitle: "Ciclo Básico 2 ", total: 8, completed: 0, color: "gray-500" },
    { id: 3, title: "tercer semestre", subtitle: "Ciclo Medio 3", total: 8, completed: 0, color: "green-500" },
    { id: 4, title: "cuarto semestre", subtitle: "Ciclo Medio 4", total: 8, completed: 0, color: "gray-500" },
    { id: 5, title: "quinto semestre", subtitle: "Ciclo Medio 5", total: 6, completed: 0, color: "red-500" },
    { id: 6, title: "sexto semestre", subtitle: "Ciclo Alto 6", total: 6, completed: 0, color: "red-500" },
    { id: 7, title: "séptimo semestre", subtitle: "Ciclo Alto 7", total: 8, completed: 0, color: "gray-500" },
    { id: 8, title: "octavo semestre", subtitle: "Ciclo Alto 8", total: 5, completed: 0, color: "red-500" },
    { id: 9, title: "Noveno semestre", subtitle: "Ultimo Cilclo 9", total: 5, completed: 0, color: "red-500" },
];


const ProgressBar = ({ completed, total, color }: { completed: number; total: number; color: Semester["color"] }) => {
  const percentage = (completed / total) * 100;
  const bgColors = {
    "red-500": "bg-red-500",
    "gray-500": "bg-gray-500",
    "green-500": "bg-green-500",
  };
  return (
    <div className="w-full h-2 bg-indigo-200 rounded-full overflow-hidden">
      <div className={`h-full ${bgColors[color]} transition-all duration-500`} style={{ width: `${percentage}%` }} />
    </div>
  );
};

// No necesitas el tipo 'User' aquí, ya viene del AuthContext.

const getInitials = (n?: string, l?: string) => {
  const a = (n || "").trim().charAt(0);
  const b = (l || "").trim().charAt(0);
  const initials = `${a}${b}` || "A";
  return initials.toUpperCase();
};

const Dashboard = () => {
  // --- PARTE LÓGICA ---
  const { user, isLoading } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();

  const { RiveComponent, rive } = useRive({
    src: TrofeoKunAnimado,          // El archivo .riv que importamos
    stateMachines: RIVE_STATE_MACHINE, // <-- CAMBIA ESTO por el nombre de tu State Machine
    autoplay: true,
    layout: new Layout({         // Configuramos cómo se ajusta la animación
        fit: Fit.Contain,
        alignment: Alignment.TopCenter
    })
  });

const isHoveringInput = useStateMachineInput(
    rive,                   // La instancia de Rive
    "State Machine 1",      // El nombre de la State Machine
    "isHovering"            // El nombre del input
  );

  const handleMouseEnter = () => {
    if (isHoveringInput) {
      isHoveringInput.value = true;
    }
  };

  const handleMouseLeave = () => {
    if (isHoveringInput) {
      isHoveringInput.value = false;
    }
  };

  useEffect(() => {
    if (!isLoading && !user) {
      navigate('/login');
    }
  }, [user, isLoading, navigate]);

  if (isLoading || !user) {
    return <div>Cargando...</div>;
  }

  const initials = useMemo(() => getInitials(user?.name, user?.lastName), [user?.name, user?.lastName]);
  const schoolTitle = user?.school ? `Escuela ${user.school}` : "Escuela";
  const programTitle = user?.program || "Programa";

  // --- PARTE VISUAL ---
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
              <div className="flex justify-between items-center mb-6 ">
                <img src={Logo} alt="Logo" className="w-24 h-auto object-contain" />
                <button onClick={() => setIsMenuOpen(false)}>
                  <FiX className="text-white" size={24} />
                </button>
              </div>
              <ul className="space-y-5">
                <li className="flex items-center gap-4 text-sm font-medium hover:text-violet-400 cursor-pointer">
                  <FiUser size={18} /> Perfil del estudiante
                </li>
                <li className="flex items-center gap-4 text-sm font-medium hover:text-violet-400 cursor-pointer">
                  <RiFlashlightLine size={18} /> Progreso académico
                </li>
                <li className="flex items-center gap-4 text-sm font-medium hover:text-violet-400 cursor-pointer">
                  <MdOutlineAnalytics size={18} /> Estadísticas de cursos
                </li>
                <li className="flex items-center gap-4 text-sm font-medium hover:text-violet-400 cursor-pointer">
                  <BiMessageRoundedDetail size={18} /> Centro de mensajes
                </li>
                <li className="flex items-center gap-4 text-sm font-medium hover:text-violet-400 cursor-pointer">
                  <FiSettings size={18} /> Configuración
                </li>
              </ul>
            </div>
            <div className="space-y-4">
              <button className="flex items-center gap-3 text-sm font-medium hover:text-red-500">
                <FiLogOut size={18} /> Cerrar sesión
              </button>
              <div className="flex items-center gap-3 mt-4">
                <div className="w-7 h-7 rounded-full bg-yellow-500 flex items-center justify-center text-black font-bold">
                  {initials}
                </div>
                <p className="text-sm">{user?.fullName || "Estudiante"}</p>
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
            src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(user?.fullName || "Estudiante")}`}
            alt="Perfil"
            className="w-20 h-20 rounded-full bg-white"
          />
          <div>
            <h1 className="text-2xl font-bold">{user?.name || "Nombre"}</h1>
            <p className="text-lg font-medium">{user?.lastName || "Apellido"}</p>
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
      <h2 className="text-4xl font-semibold mb-22">{schoolTitle}</h2>

      {/* Panel superior */}
      <div className="w-full mb-6">
        <div className="w-full grid grid-cols-1 md:grid-cols-[4.5fr_1fr] gap-6 items-start">
          {/* Bloque izquierdo: título, progreso, trofeo */}
          <div className="relative bg-white text-slate-950 p-6 rounded-xl shadow-md flex flex-col justify-between min-h-[250px]">
            <div
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
                className="absolute -top-50 right-0 w-56 sm:w-48 md:w-52 lg:w-100 h-100 z-10 drop-shadow-[5px_5px_5px_rgba(0,0,0,0.2))" // Ajusta la altura (h-40) si es necesario
            >
                <RiveComponent className="w-full h-full"/>
            </div>
            <div>
              <p className="text-xl font-semibold">{user?.school ? user.school.split(" ")[0] : "Programa"}</p>
              <h3 className="text-3xl font-bold">{programTitle}</h3>
            </div>
            <div className="mt-4">
              <p className="text-sm font-semibold text-gray-400 mb-1">Avance 50%</p>
              <div className="w-full h-2 bg-indigo-100 rounded-full overflow-hidden">
                <div className="h-full bg-yellow-400 transition-all duration-500" style={{ width: "50%" }} />
              </div>
            </div>
          </div>

          {/* Bloque derecho: video preview */}
          <div className="flex items-start justify-center w-full">
            <div className="relative w-full min-w-[280px] md:min-w-[445px] aspect-video bg-black/20 border border-white/50 rounded-xl overflow-hidden shadow-lg">
              <img src={Preview} alt="Preview" className="w-full h-full object-cover" />
              <div className="absolute inset-0 flex items-center justify-center bg-[#11223334]">
                <button className="bg-white text-black px-4 py-2 rounded-lg font-semibold text-sm shadow-md hover:scale-105 transition">
                  ▶ Ver video
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tarjetas de semestre */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-8">
        {semesters.map((semester) => (
          <SemesterCard key={semester.id} semester={semester} />
        ))}
      </div>
    </div>
  );
};

const SemesterCard = ({ semester }: { semester: Semester }) => {
  const navigate = useNavigate();

  const handleClick = () => navigate(`/dashboard/semestre/${semester.id}`);

  return (
    <div
      onClick={handleClick}
      className="bg-white text-slate-900 rounded-xl border shadow p-4 flex flex-col justify-between cursor-pointer hover:scale-[1.02] transition-all"
    >
      <div>
        <p className="text-xs font-semibold leading-snug">{semester.subtitle}</p>
        <h3 className="text-lg font-semibold">{semester.title}</h3>
      </div>
      <div className="mt-2">
        <ProgressBar completed={semester.completed} total={semester.total} color={semester.color} />
        <p className="text-right text-sm font-bold text-gray-400 mt-1">
          {semester.completed}/{semester.total}
        </p>
      </div>
    </div>
  );
};

export default Dashboard;