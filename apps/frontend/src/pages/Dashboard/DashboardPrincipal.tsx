// apps/frontend/src/pages/Dashboard/DashboardPrincipal.tsx
import React, { useEffect, useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiMenu,
  FiVolume2,
  FiVolumeX,
  FiChevronLeft,
  FiChevronRight,
  FiMaximize,
  FiMinimize,
} from "react-icons/fi";
import { motion } from "framer-motion";

import {
  useRive,
  Layout,
  Fit,
  Alignment,
  useStateMachineInput,
} from "@rive-app/react-canvas";

import TrofeoKunAnimado from "@/assets/Rive/RiveTransversal/01_Kun_Animation_trophy.riv";

import RiveButtonBasic from "@/components/DashboardPrincipal/RiveButton";

//BotonProgresoAcademico
import BtnPADesktop from "@/assets/Rive/Buttons/ProgresoAcademico/ProgresoAcademico_Desktop_Dashboard.riv";
import BtnPAPortatil from "@/assets/Rive/Buttons/ProgresoAcademico/ProgresoAcademico_Portatil_Dashboard.riv";

//BotonProgresoAcademico
import BtnECDesktop from "@/assets/Rive/Buttons/EstadisticasCurso/EstadisticasCurso_Desktop_Dashboard.riv";
import BtnECPortatil from "@/assets/Rive/Buttons/EstadisticasCurso/EstadisticasCurso_Portatil_Dashboard.riv";

//BotonCentrodeMensajes
import BtnCMDesktop from "@/assets/Rive/Buttons/CentroMensajes/dashboard_centrodemensajes.riv";
import BtnPortatil from "@/assets/Rive/Buttons/CentroMensajes/centromensajes_portatil.riv";





import V1 from "@/assets/Videos/Anuncio1.mp4";
import V7 from "@/assets/Videos/Anuncio2.mp4";
import V8 from "@/assets/Videos/Anuncio3.mp4";
import V4 from "@/assets/Videos/Anuncio4.mp4";
import V5 from "@/assets/Videos/Anuncio5.mp4";
import V3 from "@/assets/Videos/Anuncio6.mp4";
import V2 from "@/assets/Videos/Anuncio7.mp4";
import V6 from "@/assets/Videos/Anuncio8.mp4";
import V9 from "@/assets/Videos/Anuncio9.mp4";

import { useAuth } from "@/context/useAuth";
import { apiGetSemestersSummary } from "@/services/questionService";
import type { SemesterSummary } from "@/types/academico";

// 👇 Nuevo: usa el menú desacoplado
import Menu from "@/components/Ui/Menu";

/* ---------- anim variants ---------- */
const pageFade = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.35 } },
};
const fadeUp = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35 } },
};
const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } },
};

const RIVE_STATE_MACHINE = "State Machine 1";



/* ================= Slider de videos ================= */
type VideoItem = { src: string; poster?: string; title?: string };
type Corner = "tr" | "tl" | "br" | "bl";

const VideoSlider: React.FC<{
  items: VideoItem[];
  className?: string;
  heightClass?: string;
  audioPos?: Corner;
}> = ({
  items,
  className = "",
  heightClass = "h-56 md:h-64 xl:h-72",
  audioPos = "tr",
}) => {
  const [idx, setIdx] = useState(0);
  const [audioOn, setAudioOn] = useState(false);
  const [isFs, setIsFs] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const next = useCallback(
    () => setIdx((i) => (i + 1) % items.length),
    [items.length]
  );
  const prev = useCallback(
    () => setIdx((i) => (i - 1 + items.length) % items.length),
    [items.length]
  );

  // Reproducción & auto-next
  useEffect(() => {
    if (!items.length) return;
    const v = videoRef.current;
    if (!v) return;
    v.muted = !audioOn;
    v.currentTime = 0;
    v.play().catch(() => {});
    const onEnded = () => next();
    v.addEventListener("ended", onEnded);
    return () => v.removeEventListener("ended", onEnded);
  }, [idx, items.length, next, audioOn]);

  // Toggle audio
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !audioOn;
    if (!v.paused) v.play().catch(() => {});
  }, [audioOn]);

  const enterFullscreen = useCallback(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const v = videoRef.current as any;
    if (v && typeof v.webkitEnterFullscreen === "function") {
      v.webkitEnterFullscreen();
      setIsFs(true);
      return;
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const target = (containerRef.current as any) || v;
    if (target && target.requestFullscreen) {
      target.requestFullscreen().catch(() => {});
    }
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

  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const v = videoRef.current as any;
    if (!v) return;
    const onBegin = () => setIsFs(true);
    const onEnd = () => setIsFs(false);
    v.addEventListener("webkitbeginfullscreen", onBegin);
    v.addEventListener("webkitendfullscreen", onEnd);
    return () => {
      v.removeEventListener("webkitbeginfullscreen", onBegin);
      v.removeEventListener("webkitendfullscreen", onEnd);
    };
  }, [idx]);

  if (!items.length) {
    return (
      <div
        className={`relative rounded-2xl border border-white/40 bg-black/20 ${heightClass} ${className} flex items-center justify-center`}
      >
        <span className="text-sm text-white/70">
          Agrega videos al arreglo <code>videoItems</code>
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
      variants={fadeUp}
      className={`relative rounded-2xl overflow-hidden border border-white/40 bg-black/20 backdrop-blur-sm shadow-lg ${heightClass} ${className}`}
    >
      <video
        key={idx}
        ref={videoRef}
        className="w-full h-full object-cover"
        src={current.src}
        poster={current.poster}
        autoPlay
        muted={!audioOn}
        playsInline
        preload="metadata"
        controls={false}
        onLoadedData={() => videoRef.current?.play().catch(() => {})}
        onError={(e) => console.error("Error cargando video:", current.src, e)}
      />

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 to-black/0 z-10" />

      <div className={`absolute ${pos[audioPos]} z-20 flex gap-2`}>
        <button
          onClick={() => setAudioOn((on) => !on)}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 backdrop-blur-md ring-1 ring-white/40 shadow-sm hover:bg-white/25 hover:ring-white/60 transition"
          title={audioOn ? "Desactivar audio" : "Activar audio"}
          aria-label={audioOn ? "Desactivar audio" : "Activar audio"}
        >
          {audioOn ? (
            <FiVolume2 className="h-5 w-5 text-white drop-shadow" />
          ) : (
            <FiVolumeX className="h-5 w-5 text-white drop-shadow" />
          )}
        </button>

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

      <button
        onClick={prev}
        className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/35 p-2 text-white ring-1 ring-white/20 hover:bg-black/55 transition z-20 border"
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

      <div className="absolute bottom-2 left-0 right-0 flex items-center justify-center gap-1.5 z-20">
        {items.map((_, i) => (
          <span
            key={i}
            className={`h-1.5 rounded-full transition-all ${
              i === idx ? "w-5 bg-white" : "w-2 bg-white/50"
            }`}
          />
        ))}
      </div>
    </motion.div>
  );
};
/* ================= fin slider ================= */



/* ================= ProgressBar ================= */
type BarColor = "red-500" | "gray-500" | "green-500";
const ProgressBar: React.FC<{
  completed: number;
  total: number;
  color: BarColor;
}> = ({ completed, total, color }) => {
  const pct = total > 0 ? (completed / total) * 100 : 0;
  const map = {
    "red-500": "bg-red-500",
    "gray-500": "bg-gray-500",
    "green-500": "bg-green-500",
  } as const;
  return (
    <div className="w-full h-2 bg-indigo-200 rounded-full overflow-hidden">
      <div
        className={`h-full ${map[color]} transition-all duration-500`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
};

/* ================= Tipos UI y mapeo ================= */
type UISemester = {
  id: number;
  title: string;
  subtitle: string;
  total: number;
  completed: number;
  color: BarColor;
};

const toUISemester = (s: SemesterSummary): UISemester => {
  const anyS = s as unknown as Record<string, unknown>;
  const id = (anyS["id"] as number) ?? (anyS["semester"] as number) ?? 0;
  const total =
    (anyS["total"] as number) ?? (anyS["totalSubjects"] as number) ?? 0;
  const completed =
    (anyS["completed"] as number) ?? (anyS["completedSubjects"] as number) ?? 0;

  const ratio = total > 0 ? completed / total : 0;
  const color: BarColor =
    ratio >= 0.66 ? "green-500" : ratio > 0 ? "gray-500" : "red-500";

  return {
    id,
    title: `Semestre ${id}`,
    subtitle: "Materias del plan",
    total,
    completed,
    color,
  };
};

/* ================= Main Dashboard ================= */
const Dashboard: React.FC = () => {
  const { user, isLoading: isAuthLoading } = useAuth();
  const navigate = useNavigate();

  const [semesters, setSemesters] = useState<UISemester[]>([]);
  const [isSemestersLoading, setIsSemestersLoading] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Rive Trofeo (header)
  const trophyRef = useRef<HTMLDivElement | null>(null);
  const { RiveComponent: TrofeoComponent, rive: riveTrofeo } = useRive({
    src: TrofeoKunAnimado,
    stateMachines: RIVE_STATE_MACHINE,
    autoplay: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.TopCenter }),
  });
  const trofeoHoveringInput = useStateMachineInput(
    riveTrofeo,
    RIVE_STATE_MACHINE,
    "isHovering"
  );

  // Carga semestres (validando programId)
  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const pid = Number((user as any)?.programId);

    if (!isAuthLoading && (!Number.isFinite(pid) || pid <= 0)) {
      console.warn(
        "programId inválido, omito carga de semestres:",
        user?.programId
      );
      setIsSemestersLoading(false);
      setSemesters([]);
      return;
    }

    if (Number.isFinite(pid) && pid > 0) {
      setIsSemestersLoading(true);
      apiGetSemestersSummary(pid)
        .then((data) => setSemesters((data || []).map(toUISemester)))
        .catch((err) => {
          console.error("Error cargando el resumen de semestres:", err);
          setSemesters([]);
        })
        .finally(() => setIsSemestersLoading(false));
    }
    // 👇 incluye 'user' además de isAuthLoading
  }, [isAuthLoading, user]);

  // Redirección si no hay usuario
  useEffect(() => {
    if (!isAuthLoading && !user) navigate("/login");
  }, [user, isAuthLoading, navigate]);

  const goToProgress = () => navigate("/dashboard/ProgressAcademic");
  const goToStats = () => navigate("/dashboard/ResultadosHomologacion");
  const goToMessages = () => navigate("/dashboard/mensajes");

  const videoItems: VideoItem[] = [
    { src: V1, title: "Bienvenida" },
    { src: V2, title: "Anuncio 1" },
    { src: V3, title: "Anuncio 2" },
    { src: V4, title: "Anuncio 3" },
    { src: V5, title: "Anuncio 4" },
    { src: V6, title: "Anuncio 5" },
    { src: V7, title: "Anuncio 6" },
    { src: V8, title: "Anuncio 7" },
    { src: V9, title: "Anuncio 8" },
  ];

  const handleTrofeoMouseEnter = () =>
    trofeoHoveringInput && (trofeoHoveringInput.value = true);
  const handleTrofeoMouseLeave = () =>
    trofeoHoveringInput && (trofeoHoveringInput.value = false);

  if (isAuthLoading || isSemestersLoading) {
    return <div className="text-white text-center p-10">Cargando...</div>;
  }

  return (
    <motion.div
      {...pageFade}
      className="relative min-h-screen bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] text-white font-inter p-4 md:p-10"
    >
      {/* ⬇️ Menú reutilizable */}
      <Menu isMenuOpen={isMenuOpen} setIsMenuOpen={setIsMenuOpen} />

      {/* Header */}
      <motion.header
        variants={fadeUp}
        initial="hidden"
        animate="show"
        className="flex items-center justify-between mb-6"
      >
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
            <p className="text-lg font-medium">
              {user?.lastName || "Apellido"}
            </p>
          </div>
        </div>
        <button
          className="p-2 rounded-xl hover:bg-white/10 transition-colors"
          onClick={() => setIsMenuOpen(true)}
        >
          <FiMenu size={28} />
        </button>
      </motion.header>

      {/* Título escuela/programa */}
      <motion.h2
        variants={fadeUp}
        initial="hidden"
        animate="show"
        className="text-4xl font-semibold mb-5"
      >
        {user?.school ? `Escuela ${user.school}` : "Escuela"}
      </motion.h2>

      {/* Panel superior */}
      <motion.div
        variants={stagger}
        initial="hidden"
        animate="show"
        className="w-full mb-6"
      >
        <div className="grid grid-cols-1 gap-3 mb-5 items-start md:grid-cols-2 lg:[grid-template-columns:2.2fr_1fr_1.25fr]">
          {/* Tarjeta principal */}
          <motion.div
            variants={fadeUp}
            className="relative bg-white text-slate-950 p-8 rounded-xl shadow-md flex flex-col justify-between min-h-[280px]"
          >
            <div
              ref={trophyRef}
              onMouseEnter={handleTrofeoMouseEnter}
              onMouseLeave={handleTrofeoMouseLeave}
              className="absolute right-2 top-24 sm:-top-6 md:-top-10 lg:-top-5 w-28 h-28 sm:w-36 sm:h-36 md:w-44 md:h-44 lg:w-64 lg:h-64 z-10 pointer-events-none md:pointer-events-auto drop-shadow-[0_6px_5px_rgba(51,73,244,0.6)]"
            >
              <TrofeoComponent className="w-full h-full" />
            </div>

            <div>
              <p className="text-xl font-semibold">
                {user?.school ? user.school.split(" ")[0] : "Programa"}
              </p>
              <h3 className="text-3xl font-bold">
                {user?.program || "Programa"}
              </h3>
            </div>

            <div className="mt-4">
              <p className="text-sm font-semibold text-gray-400 mb-1">
                Avance 50%
              </p>
              <div className="w-full h-2 bg-indigo-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-yellow-400 transition-all duration-500"
                  style={{ width: "50%" }}
                />
              </div>
            </div>
          </motion.div>

          {/* Botones animados */}
          <div className="grid gap-3">
          {/* ProgresoAcademico */}
          <div>
              <div className="block lg:hidden xl:block w-full max-w-[420px] mx-auto">
                  <RiveButtonBasic
                    src={BtnPADesktop}
                    label="Progreso Académico"
                    className="aspect-[365/75] w-full"
                    onClick={goToProgress}
                    fit={Fit.Cover}
                  />
              </div>

            {/* PORTÁTIL: 1024–1279 */}
              <div className="hidden lg:block xl:hidden w-full max-w-[420px] mx-auto">
                <RiveButtonBasic
                  src={BtnPAPortatil}
                  label="Progreso Académico"
                  className="aspect-[217/80] w-full"
                  onClick={goToProgress}
                  fit={Fit.Cover}
                />
              </div>
          </div>
        
          {/* EstadisticasCurso */}

          <div>
            <div className="block lg:hidden xl:block w-full max-w-[420px] mx-auto overflow-hidden">
                  <RiveButtonBasic
                    src={BtnECDesktop}
                    label="Estadisticas Curso"
                    className="aspect-[365/75] w-full"
                    onClick={goToStats}
                    fit={Fit.Cover}
                  />
              </div>

            {/* PORTÁTIL: 1024–1279 */}
              <div className="hidden lg:block xl:hidden w-full max-w-[420px] mx-auto">
                <RiveButtonBasic
                  src={BtnECPortatil}
                  label="Estadisticas Curso"
                  className="aspect-[217/80] w-full"
                  onClick={goToStats}
                  fit={Fit.Cover}
                />
              </div>
          </div>

          {/* CentroMensajes */}

          <div>
            <div className="block lg:hidden xl:block w-full max-w-[420px] mx-auto">
                  <RiveButtonBasic
                    src={BtnCMDesktop}
                    label="Centro Mensajes"
                    className="aspect-[365/75] w-full"
                    onClick={goToMessages}
                    fit={Fit.Cover}
                  />
              </div>

            {/* PORTÁTIL: 1024–1279 */}
              <div className="hidden lg:block xl:hidden w-full max-w-[420px] mx-auto">
                <RiveButtonBasic
                  src={BtnPortatil}
                  label="Centro Mensajes"
                  className="aspect-[217/80] w-full"
                  onClick={goToMessages}
                  fit={Fit.Cover}
                />
              </div>
          </div>
              
          </div>

          {/* Slider de videos */}
          <VideoSlider
            items={videoItems}
            heightClass="h-56 md:h-62 xl:h-70"
            audioPos="tr"
          />
        </div>
      </motion.div>

      {/* Tarjetas de semestre */}
      <motion.div
        variants={stagger}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5"
      >
        {semesters.map((semester, i) => (
          <motion.div
            key={semester.id}
            variants={fadeUp}
            whileHover={{ y: -2 }}
            transition={{ delay: i * 0.04 }}
          >
            <SemesterCard semester={semester} />
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
};

/* ================= Tarjeta de Semestre ================= */
const SemesterCard: React.FC<{ semester: UISemester }> = ({ semester }) => {
  const navigate = useNavigate();
  const handleClick = () => navigate(`/dashboard/semestre/${semester.id}`);

  return (
    <div
      onClick={handleClick}
      className="bg-white text-slate-900 rounded-xl border shadow p-4 flex flex-col justify-between cursor-pointer hover:shadow-md transition"
    >
      <div>
        <p className="text-xs font-semibold leading-snug text-slate-500">
          {semester.subtitle}
        </p>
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
