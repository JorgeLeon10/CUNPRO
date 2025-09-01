// apps/frontend/src/pages/Dashboard/DashboardPrincipal.tsx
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
import { useAuth } from "../../context/AuthContext";
import { getDashboardData } from "../../services/dashboardService";
import type { Subject } from "../../types/entities";

// ---- Tipos ----
type Semester = {
  id: number;
  title: string;
  subtitle: string;
  subjects: Subject[];
  total: number;
  completed: number;
  color: "red-500" | "gray-500" | "green-500";
};

// ---- UI: ProgressBar ----
const ProgressBar = ({
  completed,
  total,
  color,
}: {
  completed: number;
  total: number;
  color: Semester["color"];
}) => {
  const percentage = total > 0 ? (completed / total) * 100 : 0;
  const bgColors = {
    "red-500": "bg-red-500",
    "gray-500": "bg-gray-500",
    "green-500": "bg-green-500",
  } as const;

  return (
    <div className="w-full h-2 bg-indigo-200 rounded-full overflow-hidden">
      <div
        className={`h-full ${bgColors[color]} transition-all duration-500`}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
};

// ---- Utils ----
const getInitials = (n?: string, l?: string) => {
  const a = (n || "").trim().charAt(0);
  const b = (l || "").trim().charAt(0);
  const initials = `${a}${b}` || "A";
  return initials.toUpperCase();
};

// ---- Página ----
const Dashboard = () => {
  const { user, isLoading: isUserLoading } = useAuth();
  const navigate = useNavigate();

  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Redirección si no hay usuario
  useEffect(() => {
    if (!isUserLoading && !user) navigate("/login");
  }, [user, isUserLoading, navigate]);

  // Carga de datos del dashboard
  useEffect(() => {
    if (!user?.email) return;
    setIsLoadingData(true);

    getDashboardData(user.email)
      .then((response) => {
        const subjectsFromApi: Subject[] = response?.data?.subjects ?? [];

        // Agrupar por semestre
        const grouped = subjectsFromApi.reduce((acc, subject) => {
          const s = subject.semester;
          if (!acc[s]) {
            acc[s] = {
              id: s,
              title: `Semestre ${s}`,
              subtitle: "Ciclo Académico",
              subjects: [],
              completed: 0,
              total: 0,
              color: "gray-500",
            };
          }
          acc[s].subjects.push(subject);
          acc[s].total += 1;
          return acc;
        }, {} as Record<number, Semester>);

        // Color opcional según % de avance
        const semestersArray = Object.values(grouped).map((sem) => {
          const ratio = sem.total > 0 ? sem.completed / sem.total : 0;
          const color: Semester["color"] =
            ratio >= 0.66 ? "green-500" : ratio >= 0.33 ? "gray-500" : "red-500";
          return { ...sem, color };
        });

        // Fallback si no hay materias desde el backend
        if (semestersArray.length === 0) {
          const fallback: Semester[] = Array.from({ length: 9 }).map((_, i) => ({
            id: i + 1,
            title:
              [
                "primer",
                "segundo",
                "tercer",
                "cuarto",
                "quinto",
                "sexto",
                "séptimo",
                "octavo",
                "noveno",
              ][i] + " semestre",
            subtitle:
              i < 2 ? "Ciclo Básico" : i < 6 ? "Ciclo Medio" : "Ciclo Alto",
            subjects: [],
            total: 0,
            completed: 0,
            color: "gray-500",
          }));
          setSemesters(fallback);
        } else {
          setSemesters(semestersArray);
        }
      })
      .catch((err) => {
        console.error("Error al cargar el dashboard:", err);
      })
      .finally(() => setIsLoadingData(false));
  }, [user?.email]);

  // ✅ Hooks SIEMPRE antes de cualquier return condicional
  const initials = useMemo(
    () => getInitials(user?.name || "", user?.lastName || ""),
    [user?.name, user?.lastName]
  );
   useEffect(() => {
    if (!isUserLoading && !user) navigate("/login");
  }, [user, isUserLoading, navigate]);

  // Carga de datos del dashboard
  useEffect(() => {
    if (!user?.email) return;

    setIsLoadingData(true);
    getDashboardData(user.email)
      .then((response) => {
        const subjectsFromApi: Subject[] = response?.data?.subjects ?? [];
        // ... tu lógica de agrupación
      })
      .finally(() => setIsLoadingData(false));
  }, [user?.email]);

  // ✅ Ahora el guard va DESPUÉS de todos los hooks
  if (isUserLoading || !user || isLoadingData) {
    return <div>Cargando...</div>;
  }

  const schoolTitle = user?.school ? `Escuela ${user.school}` : "Escuela";
  const programTitle = user?.program || "Programa";

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] text-white font-inter p-4 md:p-10">
      {/* ---- Sidebar / Menú ---- */}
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
          <div
            className="flex-1 bg-[#00000070]"
            onClick={() => setIsMenuOpen(false)}
          />
        </div>
      )}

      {/* ---- Header ---- */}
      <header className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <img
            src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(
              user?.fullName || "Estudiante"
            )}`}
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

      {/* ---- Título Escuela ---- */}
      <h2 className="text-4xl font-semibold mb-6">{schoolTitle}</h2>

      {/* ---- Panel superior ---- */}
      <div className="w-full mb-6">
        <div className="w-full grid grid-cols-1 md:grid-cols-[4.5fr_1fr] gap-6 items-start">
          {/* Bloque izquierdo */}
          <div className="relative bg-white text-slate-950 p-6 rounded-xl shadow-md flex flex-col justify-between min-h-[250px]">
            <img
              src={TROFEO}
              alt="Trofeo"
              className="absolute -top-10 right-0 w-40 sm:w-30 md:w-35 lg:w-52 z-10"
            />
            <div>
              <p className="text-xl font-semibold">
                {user?.school ? user.school.split(" ")[0] : "Programa"}
              </p>
              <h3 className="text-3xl font-bold">{programTitle}</h3>
            </div>
            <div className="mt-4">
              <p className="text-sm font-semibold text-gray-400 mb-1">Avance 50%</p>
              <div className="w-full h-2 bg-indigo-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-yellow-400 transition-all duration-500"
                  style={{ width: "50%" }}
                />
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

      {/* ---- Tarjetas de semestre (dinámicas desde backend o fallback) ---- */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-8">
        {semesters.map((semester) => (
          <SemesterCard key={semester.id} semester={semester} />
        ))}
      </div>
    </div>
  );
};

// ---- Card de semestre ----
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
        <ProgressBar
          completed={semester.completed}
          total={semester.total}
          color={semester.color}
        />
        <p className="text-right text-sm font-bold text-gray-400 mt-1">
          {semester.completed}/{semester.total}
        </p>
      </div>
    </div>
  );
};

export default Dashboard;
