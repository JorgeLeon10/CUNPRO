// src/pages/Dashboard/Dashboard.tsx

// Importaciones de React y bibliotecas de terceros
// CORRECCIÓN 1: Se añade la palabra "type" antes de ReactNode para una importación más explícita y segura.
import { useMemo, useState, type ReactNode } from "react";
// Importa íconos de la librería React Icons.
import {
  FiMenu,
  FiUser,
  FiSettings,
  FiLogOut,
  FiX,
  FiCheckCircle,
  FiBookOpen,
  FiTrendingUp,
  FiArrowRight,
} from "react-icons/fi";
import { BiMessageRoundedDetail } from "react-icons/bi";
import { RiFlashlightLine } from "react-icons/ri";
import { MdOutlineAnalytics } from "react-icons/md";
// Importa `motion` y `AnimatePresence` para animaciones con Framer Motion.
import { motion, AnimatePresence } from "framer-motion";
// Importa el componente `Slider` de react-slick para el carrusel.
import Slider from "react-slick";

// --- AJUSTA LAS RUTAS A TUS ASSETS ---
import Logo from "../../assets/images/LogoBlanco.svg";

// Importa los estilos de react-slick para el carrusel.
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

// --- DEFINICIONES DE TIPOS (Interfaces) ---
// Define la estructura de datos para un curso.
interface Course {
  name: string;
  progressValue: number;
  averageGrade: number;
  status: "En curso" | "Aprobado" | "En riesgo";
}

// Define la estructura de datos para un anuncio.
interface Announcement {
  title: string;
  description: string;
  url: string;
}

// Define los tipos de las propiedades para el componente `MetricCard`.
interface MetricCardProps {
  icon: ReactNode;
  title: string;
  value: string | number;
  unit: string;
}

// Define los tipos de las propiedades para el componente `CoursesTable`.
interface CoursesTableProps {
  courses: Course[];
}

// Define los tipos de las propiedades para el componente `AnnouncementsCarousel`.
interface AnnouncementsCarouselProps {
  items: Announcement[];
}

// --- DATOS SIMULADOS (CON TIPADO) ---
// Datos de un estudiante simulado.
const student = {
  name: "Paula Camila",
  lastName: "Lopez Caro",
  fullName: "Paula Camila Lopez Caro",
  progress: 50,
  approvedSubjects: 12,
  credits: "120/155",
  performance: "Alto",
};

// Datos de cursos simulados, siguiendo la interfaz `Course`.
const coursesData: Course[] = [
  {
    name: "Fundamentos de economía",
    progressValue: 70,
    averageGrade: 4.2,
    status: "En curso",
  },
  {
    name: "Contabilidad básica",
    progressValue: 95,
    averageGrade: 4.8,
    status: "Aprobado",
  },
  {
    name: "Fundamentos de administración",
    progressValue: 30,
    averageGrade: 2.5,
    status: "En riesgo",
  },
  {
    name: "Fundamentos de mercadeo",
    progressValue: 85,
    averageGrade: 4.0,
    status: "En curso",
  },
  {
    name: "Habilidades comunicativas",
    progressValue: 100,
    averageGrade: 5.0,
    status: "Aprobado",
  },
  {
    name: "Información y convergencia tecnológica",
    progressValue: 60,
    averageGrade: 3.8,
    status: "En curso",
  },
  {
    name: "Lógica para ciencias administrativas",
    progressValue: 25,
    averageGrade: 2.1,
    status: "En riesgo",
  },
];

// Datos de anuncios simulados, siguiendo la interfaz `Announcement`.
const announcements: Announcement[] = [
  {
    title: "Nuevas fechas de inscripción",
    description: "Revisa el calendario académico.",
    url: "https://placehold.co/800x450/3b82f6/FFFFFF?text=Inscripciones",
  },
  {
    title: "Taller de Habilidades Blandas",
    description: "Potencia tu perfil profesional. ¡Inscríbete!",
    url: "https://placehold.co/800x450/ec4899/FFFFFF?text=Taller",
  },
  {
    title: "Actualización de la plataforma",
    description: "Mejoramos la sección de calificaciones.",
    url: "https://placehold.co/800x450/14b8a6/FFFFFF?text=Novedades",
  },
];

// --- COMPONENTES REUTILIZABLES DEL DASHBOARD ---

// Función para obtener las iniciales de un nombre y apellido.
const getInitials = (n?: string, l?: string): string => {
  const a = (n || "").trim().charAt(0);
  const b = (l || "").trim().charAt(0);
  return `${a}${b}`.toUpperCase() || "A";
};

// Componente para mostrar una métrica clave.
const MetricCard = ({ icon, title, value, unit }: MetricCardProps) => (
  <div className="bg-slate-900 p-5 rounded-xl border border-white/10 flex items-start gap-4 hover:bg-slate-700/60 transition-colors">
    <div className="bg-slate-700 text-slate-300 p-3 rounded-lg">{icon}</div>
    <div>
      <p className="text-sm text-gray-400">{title}</p>
      <p className="text-xl font-bold text-white">
        {value}{" "}
        <span className="text-base font-normal text-gray-300">{unit}</span>
      </p>
    </div>
  </div>
);

// Componente para mostrar un gráfico de barras de rendimiento.
const PerformanceBarChart = () => {
  const data = [
    { subject: "Habilidades comunicativas", score: 95 },
    { subject: "Contabilidad", score: 92 },
    { subject: "Mercadeo", score: 85 },
    { subject: "Economía", score: 78 },
    { subject: "Lógica", score: 65 },
  ];
  return (
    <div className="bg-slate-900 p-6 rounded-2xl border border-white/10 h-full">
      <h3 className="text-lg font-semibold text-white mb-6">
        Mejor Desempeño por Materia
      </h3>
      <div className="space-y-4">
        {data.map((item) => (
          <div key={item.subject}>
            <div className="flex justify-between items-center mb-1 text-sm">
              <span className="text-gray-300">{item.subject}</span>
              <span className="font-semibold text-white">{item.score}%</span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-2">
              <motion.div
                className="bg-gradient-to-r from-teal-400 to-cyan-500 h-2 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${item.score}%` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Componente para mostrar una tabla de cursos.
const ResponsiveCoursesTable = ({ courses }: CoursesTableProps) => {
  const getStatusStyles = (status: Course["status"]): string => {
    switch (status) {
      case "Aprobado":
        return "text-green-400 bg-green-500/10";
      case "En riesgo":
        return "text-red-400 bg-red-500/10";
      default:
        return "text-yellow-400 bg-yellow-500/10";
    }
  };
  const getProgressColor = (progress: number): string => {
    if (progress < 40) return "bg-red-500";
    if (progress < 80) return "bg-yellow-500";
    return "bg-green-500";
  };
  return (
    <div className="bg-slate-900 p-4 sm:p-6 rounded-2xl border border-white/10 h-full">
      <h3 className="text-lg font-semibold text-white mb-6">
        Mis Cursos - Semestre Actual
      </h3>
      <div className="overflow-x-auto">
        <table className="w-full text-left min-w-[600px]">
          <thead>
            <tr className="border-b border-slate-700">
              <th className="p-4 text-sm font-semibold text-gray-400">Curso</th>
              <th className="p-4 text-sm font-semibold text-gray-400">
                Progreso
              </th>
              <th className="p-4 text-sm font-semibold text-gray-400">
                Nota Prom.
              </th>
              <th className="p-4 text-sm font-semibold text-gray-400">
                Estado
              </th>
            </tr>
          </thead>
          <tbody>
            {courses.map((course) => (
              <tr
                key={course.name}
                className="border-b border-slate-800 hover:bg-slate-700/50 transition-colors"
              >
                <td className="p-4 font-medium text-white">{course.name}</td>
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-24 bg-slate-700 rounded-full h-1.5">
                      <div
                        className={`${getProgressColor(
                          course.progressValue
                        )} h-1.5 rounded-full`}
                        style={{ width: `${course.progressValue}%` }}
                      />
                    </div>
                    <span className="text-sm text-gray-300">
                      {course.progressValue}%
                    </span>
                  </div>
                </td>
                <td className="p-4 text-gray-300">
                  {course.averageGrade.toFixed(1)}
                </td>
                <td className="p-4">
                  <span
                    className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusStyles(
                      course.status
                    )}`}
                  >
                    {course.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Componente para mostrar un carrusel de anuncios.
const AnnouncementsCarousel = ({ items }: AnnouncementsCarouselProps) => {
  const settings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    arrows: false,
    appendDots: (dots: ReactNode) => (
      <div>
        <ul className="m-0 p-0 absolute bottom-4 w-full flex justify-center">
          {dots}
        </ul>
      </div>
    ),
    customPaging: (i: number) => (
      <div
        className="w-2 h-2 rounded-full bg-white/50 transition-all duration-300"
        key={i}
      ></div>
    ),
  };
  return (
    <div className="relative h-full rounded-2xl overflow-hidden shadow-lg border border-white/10">
      <Slider {...settings}>
        {items.map((item, index) => (
          <div key={index} className="relative h-[250px] md:h-[300px]">
            <img
              src={item.url}
              alt={item.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex flex-col justify-end p-6">
              <h3 className="text-lg font-bold text-white mb-1">
                {item.title}
              </h3>
              <p className="text-sm text-gray-300">{item.description}</p>
            </div>
          </div>
        ))}
      </Slider>
    </div>
  );
};

// --- COMPONENTE PRINCIPAL DEL DASHBOARD ---
const Dashboard = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // CORRECCIÓN 2: Se añade un array de dependencias vacío a `useMemo`.
  // Esto asegura que `getInitials` solo se ejecute una vez al montar el componente,
  // ya que `student.name` y `student.lastName` no cambian.
  const initials = useMemo(
    () => getInitials(student.name, student.lastName),
    []
  );

  return (
    <div className="min-h-screen bg-slate-800 text-white font-sans">
      <AnimatePresence>
        {isMenuOpen && (
          <div className="fixed inset-0 z-50 flex">
            <motion.div
              key="sidebar"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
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
                    <FiX size={24} />
                  </button>
                </div>
                <ul className="space-y-5">
                  <li className="flex items-center gap-4 text-sm font-medium hover:text-violet-400 cursor-pointer">
                    <FiUser size={18} /> Perfil
                  </li>
                  <li className="flex items-center gap-4 text-sm font-medium hover:text-violet-400 cursor-pointer">
                    <RiFlashlightLine size={18} /> Progreso académico
                  </li>
                  <li className="flex items-center gap-4 text-sm font-medium hover:text-violet-400 cursor-pointer">
                    <MdOutlineAnalytics size={18} /> Estadísticas
                  </li>
                  <li className="flex items-center gap-4 text-sm font-medium hover:text-violet-400 cursor-pointer">
                    <BiMessageRoundedDetail size={18} /> Mensajes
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
                  <p className="text-sm">{student.fullName}</p>
                </div>
              </div>
            </motion.div>
            <motion.div
              key="overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 bg-black/60"
              onClick={() => setIsMenuOpen(false)}
            ></motion.div>
          </div>
        )}
      </AnimatePresence>

      <main className="p-4 sm:p-6 md:p-8">
        <header className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <img
              src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(
                student.fullName
              )}`}
              alt="Perfil"
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white"
            />
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-white">
                {student.name}
              </h1>
              <p className="text-base sm:text-lg font-medium text-gray-300">
                {student.lastName}
              </p>
            </div>
          </div>
          <button
            className="text-indigo-100 p-2 rounded-lg hover:bg-white/10 transition-colors"
            onClick={() => setIsMenuOpen(true)}
          >
            <FiMenu size={34} />
          </button>
        </header>

        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-gradient-to-br from-indigo-600 to-blue-500 p-8 rounded-2xl flex flex-col justify-between">
              <div>
                <h2 className="text-3xl font-bold text-white mb-2">
                  Tu Progreso Académico
                </h2>
                <p className="text-indigo-200 max-w-md mb-6">
                  Aquí tienes un resumen de tu avance, sigue esforzándote para
                  alcanzar tus metas.
                </p>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-indigo-200 text-sm">Avance General</p>
                  <p className="text-white text-4xl font-bold">
                    {student.progress}%
                  </p>
                </div>
                <button className="bg-white/90 text-indigo-600 font-semibold py-2 px-5 rounded-lg flex items-center gap-2 hover:bg-white transition-transform hover:scale-105">
                  Ver detalles <FiArrowRight />
                </button>
              </div>
            </div>
            <div className="space-y-4">
              <MetricCard
                icon={<FiCheckCircle size={20} />}
                title="Materias Aprobadas"
                value={student.approvedSubjects}
                unit="materias"
              />
              <MetricCard
                icon={<FiBookOpen size={20} />}
                title="Créditos Cursados"
                value={student.credits}
                unit=""
              />
              <MetricCard
                icon={<FiTrendingUp size={20} />}
                title="Rendimiento Global"
                value={student.performance}
                unit=""
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            <div className="lg:col-span-3">
              <ResponsiveCoursesTable courses={coursesData} />
            </div>
            <div className="lg:col-span-2">
              <PerformanceBarChart />
            </div>
          </div>

          <AnnouncementsCarousel items={announcements} />
        </div>
      </main>
    </div>
  );
};

export default Dashboard;