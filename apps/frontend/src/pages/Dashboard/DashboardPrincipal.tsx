import React, { useEffect, useMemo, useState } from "react";
import TROFEO from "../../assets/images/Trofeo.svg";
import { FiMenu, FiUser, FiSettings, FiLogOut, FiX } from "react-icons/fi";
import { BiMessageRoundedDetail } from "react-icons/bi";
import { RiFlashlightLine } from "react-icons/ri";
import { MdOutlineAnalytics } from "react-icons/md";
import { motion } from "framer-motion";
import Logo from "../../assets/images/LogoBlanco.svg";
import { useNavigate } from "react-router-dom";
import Preview from "../../assets/images/Preview.png";
import { useAuth } from '../../context/AuthContext';
import { getDashboardData } from '../../services/dashboardService';
import type { Subject } from "../../types/entities";

// El tipo 'Semester' ahora debe usar el 'Subject' que viene del backend
type Semester = {
  id: number;
  title: string;
  subtitle: string;
  subjects: Subject[]; // Usa el tipo Subject importado
  total: number;
  completed: number;
  color: "red-500" | "gray-500" | "green-500";
};

const ProgressBar = ({ completed, total, color }: { completed: number; total: number; color: Semester["color"] }) => {
  const percentage = total > 0 ? (completed / total) * 100 : 0;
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

const getInitials = (n?: string, l?: string) => {
  const a = (n || "").trim().charAt(0);
  const b = (l || "").trim().charAt(0);
  const initials = `${a}${b}` || "A";
  return initials.toUpperCase();
};

const Dashboard = () => {
  // --- PARTE LÓGICA ---
  const { user, isLoading: isUserLoading } = useAuth(); // Renombramos para claridad
  const navigate = useNavigate();

  // Corregimos el typo: 'semesters' y 'setSemesters' (plural)
  const [semesters, setSemesters] = useState<Semester[]>([]); 
  const [isLoading, setIsLoading] = useState(true); // Carga de los datos del dashboard
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Unificamos la lógica en un solo useEffect
  useEffect(() => {
    // 1. Si la carga del usuario terminó y NO HAY USUARIO, redirigimos.
    if (!isUserLoading && !user) {
      navigate('/login');
      return; // Detenemos la ejecución aquí.
    }

    // 2. Si HAY usuario, cargamos los datos del dashboard.
    if (user?.email) {
      getDashboardData(user.email)
        .then(response => {
          const subjectsFromApi = response.data.subjects;

          // Corregimos el error de 'reduce' con un tipo
          const groupedBySemester = subjectsFromApi.reduce((acc, subject) => {
            const semesterNum = subject.semester;
            if (!acc[semesterNum]) {
              acc[semesterNum] = {
                id: semesterNum,
                title: `Semestre ${semesterNum}`,
                subtitle: 'Ciclo Académico',
                subjects: [],
                completed: 0,
                total: 0,
                color: 'gray-500',
              };
            }
            acc[semesterNum].subjects.push(subject);
            acc[semesterNum].total++;
            return acc;
          }, {} as Record<number, Semester>); // <-- La corrección está aquí

          const semestersArray = Object.values(groupedBySemester);
          setSemesters(semestersArray);
        })
        .catch(error => console.error("Error al cargar el dashboard:", error))
        .finally(() => setIsLoading(false));
    }
  }, [user, isUserLoading, navigate]);

  // El "guardia" de carga ahora revisa AMBAS cargas
  if (isUserLoading || isLoading) {
    return <div>Cargando...</div>;
  }

  const initials = useMemo(() => getInitials(user?.name, user?.lastName), [user?.name, user?.lastName]);
  const schoolTitle = user?.school ? `Escuela ${user.school}` : "Escuela";
  const programTitle = user?.program || "Programa";

  // --- PARTE VISUAL ---
  return (
    <div className="relative min-h-screen bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] text-white font-inter p-4 md:p-10">
      {/* ... Tu JSX del menú lateral (sidebar) no necesita cambios ... */}
      
      {/* Header de perfil (no necesita cambios) */}
      <header className="flex items-center justify-between mb-6">
        {/* ... */}
      </header>

      {/* ... Título y Panel superior no necesitan cambios ... */}
      
      {/* Tarjetas de semestre (ahora usa el estado 'semesters' dinámico) */}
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
      className="bg-white rounded-xl border shadow p-4 flex flex-col justify-between cursor-pointer hover:scale-[1.02] transition-all"
    >
      <div>
        <p className="text-xs font-semibold text-slate-950 leading-snug">{semester.subtitle}</p>
        <h3 className="text-lg font-semibold text-slate-950">{semester.title}</h3>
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