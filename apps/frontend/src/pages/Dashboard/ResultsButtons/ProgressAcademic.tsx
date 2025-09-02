// src/pages/Dashboard/ProgressAcademic.tsx

// --- 1. Importaciones de librerías, assets y tipos ---
import { useMemo, useState, useEffect, type ReactNode } from "react";
// React Hooks y tipos básicos. `ReactNode` se usa para tipar los props que pueden ser cualquier cosa que React pueda renderizar.

// Iconos de Feather Icons. Son ligeros y se integran fácilmente.
import {
  FiMenu, // Icono para abrir el menú lateral
  FiUser, // Icono de usuario para el menú
  FiSettings, // Icono de configuración
  FiLogOut, // Icono para cerrar sesión
  FiX, // Icono para cerrar el menú
  FiCheckCircle, // Icono para materias aprobadas
  FiBookOpen, // Icono para créditos cursados
  FiTrendingUp, // Icono para rendimiento
  FiArrowLeft, // Icono para volver
  FiChevronDown, // Icono para el selector de semestre
  FiLoader, // Icono de carga
} from "react-icons/fi";
// Iconos de otras librerías para variedad.
import { BiMessageRoundedDetail } from "react-icons/bi";
import { RiFlashlightLine } from "react-icons/ri";
import { MdOutlineAnalytics } from "react-icons/md";

// Librería para animaciones complejas en React.
import {
  motion, // Componente principal para animar elementos
  AnimatePresence, // Para animar componentes al montarse/desmontarse
  useMotionValue, // Para crear valores que pueden ser animados
  useTransform, // Para transformar un valor animado a otro
  animate, // Función para iniciar animaciones de forma programática
} from "framer-motion";

// Librería para carruseles (sliders).
import Slider from "react-slick";
import type { Settings } from "react-slick"; // Tipo para la configuración del carrusel

// Librería para animaciones vectoriales (archivos .riv).
import { useRive, Layout, Fit, Alignment } from "@rive-app/react-canvas";

// Hook para la navegación programática de React Router.
import { useNavigate } from "react-router-dom";

import { fetchAcademicData } from "@/services/ProgressServices";
import { semesterLabels } from "@/types/progreso";
import type {
  AcademicDataResponse,
  Course,
  Announcement,
  PerformanceData,
} from "../../../types/progreso";

// Importación de assets (imágenes y animaciones).
import Logo from "../../assets/images/LogoBlanco.svg";
import TrophyImage from "../../assets/images/copaprogresoacademico.svg";
import CharacterAnimation from "@/assets/Rive/cunjr.riv";

// Estilos necesarios para react-slick.
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

// --- 2. Definiciones de Tipos para Props ---
interface MetricCardProps {
  icon: ReactNode; // Icono para la tarjeta, puede ser cualquier cosa renderizable.
  title: string; // Título de la métrica.
  value: string | number; // Valor de la métrica.
  unit?: string; // Unidad opcional (ej: "%").
}
interface CoursesTableProps {
  allCourses: Record<string, Course[]>; // Objeto con semestres como clave y un array de cursos como valor.
}
interface AnnouncementsCarouselProps {
  items: Announcement[]; // Array de anuncios para el carrusel.
}
interface PerformanceBarChartProps {
  courses: Course[]; // Array de cursos para el gráfico de barras.
}

// --- 3. Componentes Reutilizables y Funciones Utilitarias ---

// Función para obtener las iniciales del nombre y apellido.
const getInitials = (n?: string, l?: string): string => {
  const a = (n || "").trim().charAt(0); // Obtiene la primera letra del nombre (o vacío).
  const b = (l || "").trim().charAt(0); // Obtiene la primera letra del apellido (o vacío).
  return `${a}${b}`.toUpperCase() || "A"; // Devuelve las iniciales en mayúsculas.
};

// Componente para animar un número al cambiar su valor.
const AnimatedNumber = ({ to }: { to: number }) => {
  const count = useMotionValue(0); // Crea un valor animable, inicializado en 0.
  const rounded = useTransform(count, (latest) => Math.round(latest)); // Transforma el valor animado a un número entero.
  useEffect(() => {
    // Cuando el valor 'to' o 'count' cambie, inicia una animación.
    const controls = animate(count, to, { duration: 1.2, ease: "easeOut" }); // Anima 'count' desde su valor actual hasta 'to'.
    return controls.stop; // Detiene la animación si el componente se desmonta.
  }, [to, count]);
  return <motion.span>{rounded}</motion.span>; // Muestra el valor animado.
};

// Componente de tarjeta reutilizable con estilos de fondo "glassmorphism".
const Card = ({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) => (
  <div
    className={`rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl ${className}`}
  >
    {children}
  </div>
);

// Componente para un "badge" con diferentes tonalidades de color.
const SoftBadge = ({
  children,
  tone = "slate",
}: {
  children: ReactNode;
  tone?: "green" | "red" | "yellow" | "slate";
}) => {
  const map: Record<string, string> = {
    // Mapeo de tonos a clases de Tailwind CSS.
    green: "text-emerald-300 bg-emerald-400/10 border border-emerald-300/20",
    red: "text-rose-300 bg-rose-400/10 border border-rose-300/20",
    yellow: "text-amber-300 bg-amber-400/10 border border-amber-300/20",
    slate: "text-slate-300 bg-slate-400/10 border border-slate-300/20",
  };
  return (
    <span
      className={`px-2 py-0.5 text-xs font-medium rounded-full ${map[tone]}`}
    >
      {children}
    </span>
  );
};

// Tarjeta de métrica animada que usa el componente AnimatedNumber.
const AnimatedMetricCard = ({ icon, title, value, unit }: MetricCardProps) => {
  const isNumeric = typeof value === "number"; // Verifica si el valor es un número para animarlo.
  return (
    <Card className="p-4 flex items-center gap-3 hover:bg-white/10 transition-colors">
      <div className="p-2 rounded-xl bg-white/10 text-cyan-300">{icon}</div>
      <div>
        <p className="text-[12px] tracking-wide text-white/70">{title}</p>
        <p className="text-xl font-semibold text-white">
          {isNumeric ? <AnimatedNumber to={value as number} /> : value}
          {unit ? (
            <span className="ml-1 text-sm text-white/50 font-normal">
              {unit}
            </span>
          ) : null}
        </p>
      </div>
    </Card>
  );
};

// Componente para renderizar la animación de Rive.
const RiveCharacterAnimation = () => {
  const { RiveComponent } = useRive({
    src: CharacterAnimation,
    stateMachines: "State Machine 1", // Define la máquina de estados a usar.
    autoplay: true,
    layout: new Layout({ fit: Fit.Cover, alignment: Alignment.Center }),
  });
  return <RiveComponent className="w-full h-full" />;
};

// --- 4. Componentes de Gráficos y Tablas ---

// Gráfico de rendimiento en forma de radar (polígono).
const RadarPerformanceChart = ({
  performanceData,
}: {
  performanceData: PerformanceData[];
}) => {
  const center = 50; // Centro del SVG
  const radius = 40; // Radio base para el gráfico

  // Genera los puntos para el polígono del gráfico de radar.
  const getPolygonPoints = (numSides: number, r: number) => {
    const pts: string[] = [];
    const step = (Math.PI * 2) / numSides;
    for (let i = 0; i < numSides; i++) {
      const a = step * i - Math.PI / 2;
      pts.push(`${center + r * Math.cos(a)},${center + r * Math.sin(a)}`);
    }
    return pts.join(" ");
  };

  // Usa useMemo para calcular los puntos de los datos solo cuando performanceData cambia.
  const dataPoints = useMemo(() => {
    const step = (Math.PI * 2) / performanceData.length;
    return performanceData
      .map((d, i) => {
        const r = (d.value / 100) * radius; // Escala el valor al radio.
        const a = step * i - Math.PI / 2;
        return `${center + r * Math.cos(a)},${center + r * Math.sin(a)}`;
      })
      .join(" ");
  }, [performanceData]);

  return (
    <Card className="p-5 h-full">
      <h3 className="text-sm font-semibold text-white mb-3 text-center tracking-wide">
        Desempeño por materia
      </h3>
      <div className="relative w-full h-64">
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Dibuja las capas de la cuadrícula del radar */}
          {[...Array(4)].map((_, i) => (
            <polygon
              key={i}
              points={getPolygonPoints(
                performanceData.length,
                (radius * (4 - i)) / 4
              )}
              fill="none"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="0.6"
            />
          ))}
          {/* Dibuja el polígono de los datos */}
          <polygon
            points={dataPoints}
            fill="rgba(34,211,238,0.35)"
            stroke="rgb(34,211,238)"
            strokeWidth="1"
          />
        </svg>
        {/* Renderiza las etiquetas de cada materia */}
        {performanceData.map((item, i) => {
          const a = (Math.PI * 2 * i) / performanceData.length - Math.PI / 2;
          const r = radius + 10;
          const x = center + r * Math.cos(a);
          const y = center + r * Math.sin(a);
          return (
            <div
              key={item.label}
              className="absolute text-[10px] font-medium text-slate-200"
              style={{
                top: `${y}%`,
                left: `${x}%`,
                transform: "translate(-50%, -50%)",
              }}
            >
              {item.label}
            </div>
          );
        })}
      </div>
    </Card>
  );
};

// Gráfico de barras horizontales para las calificaciones.
const PerformanceBarChart = ({ courses }: PerformanceBarChartProps) => {
  // Prepara y ordena los datos para el gráfico.
  const chartData = useMemo(
    () =>
      courses
        .map((c) => ({ subject: c.name, score: c.averageGrade * 20 })) // Convierte la nota (0-5) a un porcentaje (0-100).
        .sort((a, b) => b.score - a.score), // Ordena de mayor a menor puntuación.
    [courses]
  );
  return (
    <Card className="p-6 h-full">
      <h3 className="text-sm font-semibold text-white mb-5 tracking-wide">
        Calificaciones por materia
      </h3>
      <div className="space-y-4">
        {chartData.map((it) => (
          <div key={it.subject}>
            <div className="flex justify-between items-center mb-1 text-[13px]">
              <span className="text-slate-200 truncate pr-2" title={it.subject}>
                {it.subject}
              </span>
              <span className="font-semibold text-white">
                {it.score.toFixed(0)}%
              </span>
            </div>
            <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
              {/* Barra de progreso animada con Framer Motion */}
              <motion.div
                className="h-2 rounded-full bg-gradient-to-r from-cyan-400 to-indigo-500"
                initial={{ width: 0 }}
                whileInView={{ width: `${it.score}%` }} // Anima la barra al entrar en el viewport.
                viewport={{ once: true, margin: "-10% 0px -10% 0px" }}
                transition={{ duration: 0.8, ease: "easeOut" }}
              />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};

// Selector de semestre con animación de despliegue.
const SemesterSelector = ({
  semesters,
  selected,
  onSelect,
}: {
  semesters: string[];
  selected: string;
  onSelect: (semester: string) => void;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="relative w-full sm:w-64">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-full px-4 py-2 text-left bg-[#0E1231] border border-white/10 rounded-lg text-white font-semibold"
      >
        <div className="flex items-center gap-3">
          <FiMenu className="text-white/70" />
          <span>{semesterLabels[selected] || `Semestre ${selected}`}</span>
        </div>
        <FiChevronDown
          className={`transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>
      <AnimatePresence>
        {isOpen && (
          // El menú se anima al entrar y salir usando AnimatePresence.
          <motion.ul
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute z-10 w-full mt-2 bg-[#1A1F4D] border border-white/10 rounded-lg shadow-lg overflow-hidden"
          >
            {semesters.map((semester) => (
              <li
                key={semester}
                onClick={() => {
                  onSelect(semester);
                  setIsOpen(false);
                }}
                className="px-4 py-2 text-sm text-white/90 hover:bg-white/10 cursor-pointer"
              >
                {semesterLabels[semester] || `Semestre ${semester}`}
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
};

// Tabla responsiva de cursos con selector de semestre.
const ResponsiveCoursesTable = ({ allCourses }: CoursesTableProps) => {
  const [selectedSemester, setSelectedSemester] = useState("3"); // Estado local para el semestre seleccionado.
  const availableSemesters = Object.keys(allCourses);
  const courses = allCourses[selectedSemester] || [];
  // Función para determinar el tono del badge según el estado del curso.
  const statusTone = (s: Course["status"]): "green" | "red" | "yellow" =>
    s === "Aprobado" ? "green" : s === "En riesgo" ? "red" : "yellow";
  // Función para determinar el color de la barra de progreso.
  const barColor = (p: number) =>
    p < 40 ? "bg-rose-500" : p < 80 ? "bg-amber-400" : "bg-emerald-500";

  return (
    <Card className="p-5 sm:p-6 h-full">
      <div className="flex items-center justify-between mb-4">
        <SemesterSelector
          semesters={availableSemesters}
          selected={selectedSemester}
          onSelect={setSelectedSemester}
        />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left min-w-[680px]">
          <thead>
            <tr className="border-b border-white/10">
              <th className="p-3 text-[12px] font-semibold text-slate-300/90">
                Curso
              </th>
              <th className="p-3 text-[12px] font-semibold text-slate-300/90">
                Progreso
              </th>
              <th className="p-3 text-[12px] font-semibold text-slate-300/90">
                Nota prom.
              </th>
              <th className="p-3 text-[12px] font-semibold text-slate-300/90">
                Estado
              </th>
            </tr>
          </thead>
          <tbody>
            {courses.length > 0 ? (
              courses.map((c) => (
                <tr
                  key={c.name}
                  className="border-b border-white/5 hover:bg-white/5 transition-colors"
                >
                  <td className="p-3 font-medium text-white">{c.name}</td>
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <div className="w-28 bg-white/10 rounded-full h-1.5 overflow-hidden">
                        <div
                          className={`${barColor(
                            c.progressValue
                          )} h-1.5 rounded-full`}
                          style={{ width: `${c.progressValue}%` }}
                        />
                      </div>
                      <span className="text-xs text-slate-300">
                        {c.progressValue}%
                      </span>
                    </div>
                  </td>
                  <td className="p-3 text-slate-200">
                    {c.averageGrade.toFixed(1)}
                  </td>
                  <td className="p-3">
                    <SoftBadge tone={statusTone(c.status)}>
                      {c.status}
                    </SoftBadge>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="p-6 text-center text-slate-400">
                  No hay cursos para mostrar en este semestre.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
};

// Carrusel de anuncios usando react-slick.
const AnnouncementsCarousel = ({ items }: AnnouncementsCarouselProps) => {
  const settings: Settings = {
    // Configuración del carrusel.
    dots: true, // Habilitar puntos de navegación.
    infinite: true, // Bucle infinito.
    speed: 500, // Velocidad de la transición.
    slidesToShow: 1, // Muestra un slide a la vez.
    slidesToScroll: 1,
    autoplay: true, // Reproducción automática.
    arrows: false, // Oculta las flechas de navegación.
    appendDots: (dots) => (
      // Personaliza la ubicación de los puntos.
      <div>
        <ul className="m-0 p-0 absolute bottom-4 w-full flex justify-center">
          {dots}
        </ul>
      </div>
    ),
    customPaging: () => <div className="w-2 h-2 rounded-full bg-white/60" />, // Personaliza el estilo de los puntos.
  };
  return (
    <Card className="relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(50%_60%_at_50%_0%,rgba(255,255,255,0.06),transparent_70%)]" />
      <Slider {...settings}>
        {items.map((it, idx) => (
          <div key={idx} className="relative h-[240px] md:h-[300px]">
            <img
              src={it.url}
              alt={it.title}
              className="w-full h-full object-cover"
            />
            {/* Capa de gradiente para mejorar la legibilidad del texto sobre la imagen. */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-6">
              <h3 className="text-lg font-bold text-white mb-1">{it.title}</h3>
              <p className="text-sm text-slate-200">{it.description}</p>
            </div>
          </div>
        ))}
      </Slider>
    </Card>
  );
};

// --- 5. Componentes de Estado de UI ---

// Indicador de carga.
const LoadingSpinner = () => (
  <div className="flex flex-col items-center justify-center h-full w-full absolute inset-0">
    {" "}
    <FiLoader className="text-4xl text-cyan-300 animate-spin" />{" "}
    <p className="mt-4 text-white/80">Cargando progreso académico...</p>{" "}
  </div>
);
// Mensaje de error.
const ErrorMessage = ({ message }: { message: string }) => (
  <div className="flex flex-col items-center justify-center h-full w-full absolute inset-0">
    {" "}
    <p className="text-rose-400">{message}</p>{" "}
  </div>
);

// --- 6. Componente Principal `ProgressAcademic` ---

const ProgressAcademic = () => {
  const navigate = useNavigate(); // Hook para la navegación.
  const [isMenuOpen, setIsMenuOpen] = useState(false); // Estado para controlar el menú lateral.
  const [data, setData] = useState<AcademicDataResponse | null>(null); // Estado para los datos del estudiante.
  const [loading, setLoading] = useState(true); // Estado de carga.
  const [error, setError] = useState<string | null>(null); // Estado de error.

  useEffect(() => {
    // Hook para cargar los datos al montar el componente.
    const loadData = async () => {
      try {
        setLoading(true);
        const result = await fetchAcademicData(); // Llama a la API simulada.
        setData(result);
        setError(null);
      } catch (err) {
        setError("No se pudo cargar la información. Inténtalo más tarde.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // Usa useMemo para calcular las iniciales solo cuando los datos del estudiante cambian.
  const initials = useMemo(
    () => getInitials(data?.student.name, data?.student.lastName),
    [data]
  );

  useEffect(() => {
    // Efecto para deshabilitar el scroll del cuerpo cuando el menú está abierto.
    if (isMenuOpen) {
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "unset";
      };
    }
  }, [isMenuOpen]);

  // Función para renderizar el contenido según el estado de carga/error.
  const renderContent = () => {
    if (loading) return <LoadingSpinner />;
    if (error) return <ErrorMessage message={error} />;

    if (data) {
      const { student, coursesBySemester, announcements, performanceData } =
        data;
      return (
        <>
          {/* Encabezado del dashboard */}
          <header className="mb-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                {/* Botón para volver al dashboard, animado con Framer Motion */}
                <motion.button
                  onClick={() => navigate("/dashboard")}
                  className="inline-flex items-center gap-2 text-white/80 hover:text-white transition-colors"
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.35 }}
                >
                  <FiArrowLeft className="text-lg" />
                  <span className="font-medium">Volver</span>
                </motion.button>
                {/* Avatar del estudiante (generado dinámicamente) */}
                <img
                  src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(
                    student.fullName
                  )}`}
                  alt="Perfil"
                  className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white/5 p-1 border border-white/10"
                />
                <div>
                  <h1 className="text-xl sm:text-2xl font-semibold leading-tight">
                    Hola, <span className="text-white/90">{student.name}</span>
                  </h1>
                  <p className="text-sm text-slate-300/90">
                    {student.lastName}
                  </p>
                </div>
              </div>
              {/* Botón para abrir el menú lateral */}
              <button
                className="p-2 rounded-xl hover:bg-white/10 transition-colors"
                onClick={() => setIsMenuOpen(true)}
              >
                <FiMenu size={28} />
              </button>
            </div>
          </header>

          {/* Carrusel de anuncios */}
          <div className="mb-8">
            <AnnouncementsCarousel items={announcements} />
          </div>

          {/* Sección principal de métricas y gráficos */}
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-5 xl:grid-cols-12 gap-6">
              {/* Tarjeta principal con el progreso general */}
              <div className="md:col-span-2 xl:col-span-4 relative overflow-hidden rounded-2xl">
                <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/20 via-indigo-500/10 to-transparent" />
                <div className="relative flex flex-col xl:flex-row items-center gap-6 h-full p-8 bg-white/5 backdrop-blur-xl border border-white/10">
                  <img
                    src={TrophyImage}
                    alt="Trofeo de Progreso"
                    className="w-28 h-28 md:w-32 md:h-32 object-contain"
                  />
                  <div className="text-center xl:text-left">
                    <h2 className="text-2xl font-bold mb-1 tracking-tight">
                      Tu progreso académico
                    </h2>
                    <p className="text-slate-200/85 mb-4">
                      Resumen actualizado de tu avance.
                    </p>
                    <div>
                      <p className="text-slate-300 text-sm">Avance general</p>
                      <p className="text-4xl font-extrabold">
                        {/* Número animado para el progreso general */}
                        <AnimatedNumber to={student.progress} />%
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              {/* Animación de Rive (visible solo en pantallas grandes) */}
              <div className="hidden xl:flex xl:col-span-2 items-center justify-center min-h-[280px]">
                <Card className="w-full h-full p-0 overflow-hidden">
                  <RiveCharacterAnimation />
                </Card>
              </div>
              {/* Sección de métricas y gráfico de radar */}
              <div className="md:col-span-3 xl:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-1 space-y-4">
                  {/* Tarjetas de métricas animadas */}
                  <AnimatedMetricCard
                    icon={<FiCheckCircle size={18} />}
                    title="Materias aprobadas"
                    value={student.approvedSubjects}
                  />
                  <AnimatedMetricCard
                    icon={<FiBookOpen size={18} />}
                    title="Créditos cursados"
                    value={student.credits}
                  />
                  <AnimatedMetricCard
                    icon={<FiTrendingUp size={18} />}
                    title="Rendimiento global"
                    value={student.performance}
                  />
                </div>
                <div className="sm:col-span-2">
                  <RadarPerformanceChart performanceData={performanceData} />
                </div>
              </div>
            </div>
            {/* Sección de tabla de cursos y gráfico de barras */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
              <div className="md:col-span-3">
                <ResponsiveCoursesTable allCourses={coursesBySemester} />
              </div>
              <div className="md:col-span-2">
                <PerformanceBarChart courses={coursesBySemester["3"] || []} />
              </div>
            </div>
          </div>
        </>
      );
    }
    return null;
  };

  return (
    <div
      className="h-screen text-white font-sans relative flex flex-col overflow-x-hidden"
      style={{
        background: "linear-gradient(to bottom, #001f4d, #0b0046, #0a1a2f)",
      }}
    >
      {/* Contenedor principal con fondo degradado y estilos globales. */}
      {/* Animación del menú lateral con AnimatePresence */}
      <AnimatePresence>
        {isMenuOpen && data && (
          <div className="fixed inset-0 z-50 flex">
            {/* Panel del menú lateral */}
            <motion.aside
              key="sidebar"
              initial={{ x: "-102%" }}
              animate={{ x: 0 }}
              exit={{ x: "-102%" }}
              transition={{ duration: 0.28, ease: "easeInOut" }}
              className="w-80 h-full bg-[#101432]/95 backdrop-blur-xl border-r border-white/10 p-6 flex flex-col justify-between"
            >
              {/* Contenido del menú lateral */}
              <div>
                <div className="flex justify-between items-center mb-6">
                  {" "}
                  <img src={Logo} alt="Logo" className="h-7" />{" "}
                  <button
                    onClick={() => setIsMenuOpen(false)}
                    className="p-2 rounded-lg hover:bg-white/10"
                  >
                    <FiX size={20} />
                  </button>{" "}
                </div>
                <nav className="space-y-2">
                  {[
                    { icon: <FiUser />, label: "Perfil" },
                    { icon: <RiFlashlightLine />, label: "Progreso académico" },
                    { icon: <MdOutlineAnalytics />, label: "Estadísticas" },
                    { icon: <BiMessageRoundedDetail />, label: "Mensajes" },
                    { icon: <FiSettings />, label: "Configuración" },
                  ].map((item) => (
                    <button
                      key={item.label}
                      className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-slate-200 hover:bg-white/10"
                    >
                      {" "}
                      <span className="opacity-80">{item.icon}</span>
                      {item.label}{" "}
                    </button>
                  ))}
                </nav>
              </div>
              {/* Sección inferior del menú con opciones y datos del usuario */}
              <div className="space-y-4">
                <button className="flex items-center gap-3 text-sm font-medium text-rose-300/90 hover:text-rose-300">
                  <FiLogOut size={18} /> Cerrar sesión
                </button>
                <div className="flex items-center gap-3 pt-2 border-t border-white/10">
                  <div className="w-8 h-8 rounded-full bg-amber-400 text-black font-bold flex items-center justify-center">
                    {initials}
                  </div>
                  <p className="text-sm text-slate-200">
                    {data.student.fullName}
                  </p>
                </div>
              </div>
            </motion.aside>
            {/* Capa de fondo semitransparente (overlay) */}
            <motion.div
              key="overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 bg-black/60"
              onClick={() => setIsMenuOpen(false)}
            />
          </div>
        )}
      </AnimatePresence>
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 relative">
        {/* Renderiza el contenido principal del dashboard o los estados de UI. */}
        {renderContent()}
      </main>
    </div>
  );
};

export default ProgressAcademic;
