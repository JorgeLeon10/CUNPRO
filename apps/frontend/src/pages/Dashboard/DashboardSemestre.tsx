// src/pages/Dashboard/Materias/DashboardSemestre.tsx
import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  FiMenu,
  FiUser,
  FiSettings,
  FiLogOut,
  FiX,
  FiChevronLeft,
  FiChevronRight,
  FiMaximize,
  FiMinimize,
} from "react-icons/fi";
import { FaArrowLeft, FaClock } from "react-icons/fa";
import { BiMessageRoundedDetail } from "react-icons/bi";
import { RiFlashlightLine } from "react-icons/ri";
import { MdOutlineAnalytics } from "react-icons/md";
import { motion } from "framer-motion";
import Logo from "@/assets/images/LogoBlanco.svg";
import Personaje from "@/assets/images/PersonajeING.svg";
// Videos (mismos que usas en el Dashboard principal)
import B1 from "@/assets/images/Banner1.jpg";
import B2 from "@/assets/images/Banner2.jpg";
import B3 from "@/assets/images/Banner3.jpg";

/* ================= helpers ================= */

import { useAuth } from "../../context/AuthContext";
import { getDashboardData } from "../../services/dashboardService";
import type { Subject } from "../../types/entities";
import { useAudio } from "../audio/useAudio";

import { useRive, useStateMachineInput } from "@rive-app/react-canvas";
import AlejitoDashboard from "@/assets/Rive/RiveTransversal/02_alejito_animation_dashboard.riv";

/* ================= helpers ================= */
const generateSlug = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9 ]/g, "")
    .replace(/\s+/g, "-");

type Semester = {
  title: string;
  subtitle: string;
  subjects: Subject[];
  character: string;
};

const RIVE_STATE_MACHINE = "State Machine 1";

const fadeUp = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35 } },
};
const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } },
};

/* ================ ImageSlider ================ */
type ImageItem = { src: string; alt?: string };
type Corner = "tr" | "tl" | "br" | "bl";

const ImageSlider: React.FC<{
  items: ImageItem[];
  className?: string;
  heightClass?: string;
  autoplayMs?: number;
  controlsPos?: Corner;
}> = ({
  items,
  className = "",
  heightClass = "h-60 md:h-72 xl:h-80",
  autoplayMs = 6000,
  controlsPos = "tr",
}) => {
  const [idx, setIdx] = useState(0);
  const [isFs, setIsFs] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const next = useCallback(
    () => setIdx((i) => (i + 1) % items.length),
    [items.length],
  );
  const prev = useCallback(
    () => setIdx((i) => (i - 1 + items.length) % items.length),
    [items.length],
  );

  // autoplay
  useEffect(() => {
    if (!items.length) return;
    const id = setInterval(next, autoplayMs);
    return () => clearInterval(id);
  }, [items.length, autoplayMs, next]);

  // fullscreen helpers
  const enterFullscreen = useCallback(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const target: any = containerRef.current;
    if (target?.requestFullscreen) target.requestFullscreen().catch(() => {});
  }, []);
  const exitFullscreen = useCallback(() => {
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }, []);
  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) exitFullscreen();
    else enterFullscreen();
  }, [enterFullscreen, exitFullscreen]);
  useEffect(() => {
    const onChange = () => setIsFs(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  if (!items.length) {
    return (
      <div
        className={`relative rounded-2xl border border-white/40 bg-black/20 ${heightClass} ${className} flex items-center justify-center`}
      >
        <span className="text-sm text-white/70">
          Agrega imágenes al arreglo <code>imageItems</code>
        </span>
      </div>
    );
  }

  const current = items[idx];
  const pos: Record<Corner, string> = {
    tr: "top-2 right-2",
    tl: "top-2 left-2",
    br: "bottom-2 right-2",
    bl: "bottom-2 left-2",
  };

  return (
    <motion.div
      ref={containerRef}
      className={`relative rounded-2xl overflow-hidden border border-white/40 bg-black/20 backdrop-blur-sm shadow-lg ${heightClass} ${className}`}
    >
      {/* Imagen a tamaño fijo del contenedor */}
      <motion.img
        key={idx}
        src={current.src}
        alt={current.alt || `slide-${idx + 1}`}
        className="absolute inset-0 w-full h-full object-cover"
        draggable={false}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      />

      {/* overlay sutil */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 to-black/0 z-10" />

      {/* controles (sin audio) */}
      <div className={`absolute ${pos[controlsPos]} z-20 flex gap-2`}>
        <button
          onClick={toggleFullscreen}
          className="hidden md:hidden lg:hidden xl:flex h-10 w-10 items-center justify-center rounded-full bg-white/15 backdrop-blur-md ring-1 ring-white/40 shadow-sm hover:bg-white/25 hover:ring-white/60 transition"
          title={isFs ? "Salir de pantalla completa" : "Pantalla completa"}
          aria-label={isFs ? "Salir de pantalla completa" : "Pantalla completa"}
        >
          {isFs ? (
            <FiMinimize className="h-5 w-5 text-white drop-shadow" />
          ) : (
            <FiMaximize className="h-5 w-5 text-white drop-shadow" />
          )}
        </button>
      </div>

      {/* flechas */}
      <button
        onClick={prev}
        className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/35 p-2 text-white ring-1 ring-white/20 hover:bg-black/55 transition z-20"
        aria-label="Anterior"
      >
        <FiChevronLeft />
      </button>
      <button
        onClick={next}
        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/35 p-2 text-white ring-1 ring-white/20 hover:bg-black/55 transition z-20"
        aria-label="Siguiente"
      >
        <FiChevronRight />
      </button>

      {/* puntos */}
      <div className="absolute bottom-2 left-0 right-0 flex items-center justify-center gap-1.5 z-20">
        {items.map((_, i) => (
          <span
            key={i}
            className={`h-1.5 rounded-full transition-all ${i === idx ? "w-5 bg-white" : "w-2 bg-white/50"}`}
          />
        ))}
      </div>
    </motion.div>
  );
};
/* ================= fin ImageSlider ================= */

/* ================= componente principal ================= */
const DashboardSemestre = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [semesterData, setSemesterData] = useState<Semester | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const { play } = useAudio();

  // Rive
  const { RiveComponent, rive } = useRive({
    src: AlejitoDashboard,
    stateMachines: RIVE_STATE_MACHINE,
    autoplay: true,
  });
  const onClickInput = useStateMachineInput(
    rive,
    RIVE_STATE_MACHINE,
    "OnClick",
  );
  const handleClick = () => onClickInput?.fire();

  const slugToMateriaId: Record<string, string> = {
    "fundamentos-de-mercadeo": "materia-de-mercadeo-3-creditos",
    "fundamentos-de-administracion": "materia-de-administracion-2-creditos",
    "logica-para-ciencias-administrativas": "materia-de-logica-3-creditos",
  };

  useEffect(() => {
    if (user?.email && id) {
      setIsLoading(true);
      getDashboardData(user.email)
        .then((response) => {
          const currentSemesterSubjects = response.data.subjects.filter(
            (subject: Subject) => String(subject.semester) === id,
          );
          if (currentSemesterSubjects.length > 0) {
            setSemesterData({
              title: `Semestre ${id}`,
              subtitle: `Materias del Semestre ${id}`,
              subjects: currentSemesterSubjects,
              character: Personaje,
            });
          } else {
            setSemesterData(null);
          }
        })
        .catch((error) => {
          console.error("Error al cargar los datos del semestre:", error);
          setSemesterData(null);
        })
        .finally(() => setIsLoading(false));
    }
  }, [id, user?.email]);

  if (isLoading)
    return <div className="text-white p-10">Cargando materias...</div>;
  if (!semesterData)
    return (
      <div className="text-white p-10">
        Semestre no encontrado o sin materias asignadas.
      </div>
    );

  const handleStart = () => {
    play("ui.continue");
    navigate("/dashboard");
  };
  const handleMenuOpen = () => {
    play("ui.modalOpen");
    setIsMenuOpen(true);
  };
  const handleMenuClose = () => {
    play("ui.click");
    setIsMenuOpen(false);
  };

  // Videos para el slider
  const imageItems: { src: string; alt?: string }[] = [
    { src: B1, alt: "Bienvenida" },
    { src: B2, alt: "Anuncio" },
    { src: B3, alt: "Recordatorio" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] text-white font-inter p-6 md:p-10">
      {/* Menú lateral */}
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
                <img
                  src={Logo}
                  alt="Logo"
                  className="w-24 h-auto object-contain"
                />
                <button onClick={handleMenuClose}>
                  <FiX className="text-white" size={24} />
                </button>
              </div>
              <ul className="space-y-5">
                {[
                  {
                    icon: <FiUser size={18} />,
                    label: "Perfil del estudiante",
                  },
                  {
                    icon: <RiFlashlightLine size={18} />,
                    label: "Progreso académico",
                  },
                  {
                    icon: <MdOutlineAnalytics size={18} />,
                    label: "Estadísticas de cursos",
                  },
                  {
                    icon: <BiMessageRoundedDetail size={18} />,
                    label: "Centro de mensajes",
                  },
                  { icon: <FiSettings size={18} />, label: "Configuración" },
                ].map((item, i) => (
                  <li
                    key={i}
                    className="flex items-center gap-4 text-sm font-medium hover:text-violet-400 cursor-pointer"
                    onMouseEnter={() => play("ui.hover")}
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
                onClick={() => play("ui.continue")}
              >
                <FiLogOut size={18} /> Cerrar sesión
              </button>
              <div className="flex items-center gap-3 mt-4">
                <div className="w-7 h-7 rounded-full bg-yellow-500 flex items-center justify-center text-black font-bold">
                  A
                </div>
                <p className="text-sm">Paula Camila</p>
              </div>
            </div>
          </motion.div>
          <div className="flex-1 bg-[#00000070]" onClick={handleMenuClose} />
        </div>
      )}

      {/* Header */}
      <header className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <img
            src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(user?.fullName || "Estudiante")}`}
            alt="Perfil"
            className="w-20 h-20 rounded-full bg-white"
          />
          <div className="flex flex-col">
            <div>
              <h2 className="text-xl font-bold">{user?.name}</h2>
              <p className="text-md font-medium">{user?.lastName}</p>
            </div>
            <button
              onClick={handleStart}
              className="mt-1 flex items-center gap-1 text-white hover:text-purple-300 transition text-sm font-medium"
            >
              <FaArrowLeft className="mr-2" /> Volver
            </button>
          </div>
        </div>
        <button
          className="text-white hover:text-violet-300"
          onClick={handleMenuOpen}
        >
          <FiMenu size={30} />
        </button>
      </header>

      {/* Panel superior (tarjeta + video) */}
      <motion.div
        variants={stagger}
        initial="hidden"
        animate="show"
        className="
          grid grid-cols-1
          md:grid-cols-[2.2fr_1.6fr]
          lg:grid-cols-[2.2fr_1.8fr]
          xl:grid-cols-[2.5fr_1fr]
          gap-6 mb-5 items-stretch"
      >
        {/* Tarjeta del semestre */}
        <motion.div
          variants={fadeUp}
          className="relative bg-white text-slate-950 p-8 rounded-xl shadow-md flex flex-col justify-between min-h-[280px]"
        >
          <div className="relative z-10">
            <p className="text-sm font-semibold text-gray-500">
              {semesterData.subtitle}
            </p>
            <h2 className="text-2xl font-bold">{semesterData.title}</h2>
            <p className="text-md mt-2 font-semibold text-gray-500">
              0/{semesterData.subjects.length}
            </p>
            <p className="text-sm font-medium text-gray-400 mt-4 mb-1">
              Avance 50%
            </p>
            <div className="w-full h-2 bg-indigo-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-purple-400 transition-all duration-500"
                style={{ width: "50%" }}
              />
            </div>
          </div>

          {/* Rive */}
          <div
            onClick={handleClick}
            className="absolute right-2
                top-10 sm:-top-8 md:-top-10 lg:-top-22
                w-28 h-28 sm:w-36 sm:h-36 md:w-44 md:h-44 lg:w-56 lg:h-56
                z-10
                pointer-events-none md:pointer-events-auto
                drop-shadow-[0_6px_16px_rgba(0,0,0,0.25)]"
          >
            <RiveComponent className="w-full h-full" />
          </div>
        </motion.div>

        {/* VideoSlider (sustituye el preview estático) */}
        <ImageSlider items={imageItems} heightClass="h-60 md:h-72 xl:h-80" />
      </motion.div>

      {/* Tarjetas de materias */}
      <motion.div
        variants={stagger}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6"
      >
        {semesterData.subjects.map((subject, idx) => {
          const slug = generateSlug(subject.name);
          const materiaId = slugToMateriaId[slug];
          return (
            <motion.div
              key={idx}
              role="button"
              tabIndex={0}
              variants={fadeUp}
              whileHover={{ y: -3, scale: 1.01 }}
              transition={{ type: "spring", stiffness: 260, damping: 18 }}
              onClick={() => {
                if (materiaId) {
                  play("feedback.correct");
                  navigate(`/materia/${materiaId}`);
                } else {
                  console.warn(
                    `No se encontró un ID de materia para el slug: ${slug}`,
                  );
                  alert(
                    "Esta materia aún no está configurada para el nuevo sistema de rachas.",
                  );
                }
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && materiaId)
                  navigate(`/materia/${materiaId}`);
              }}
              className="bg-white text-slate-900 rounded-xl p-6 flex justify-between items-start shadow-sm cursor-pointer"
            >
              <div>
                <p className="text-sm font-semibold mb-2">{subject.name}</p>
                <div className="flex items-center gap-3 text-sm text-gray-500">
                  <span className="text-pink-600 font-bold">
                    {(subject.score ?? 0).toString().padStart(2, "0")}
                  </span>
                  <div className="flex items-center gap-1">
                    <FaClock />
                    <span>{subject.duration ?? "N/A"}</span>
                  </div>
                </div>
              </div>
              <div className="text-2xl">🧠</div>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
};

export default DashboardSemestre;
