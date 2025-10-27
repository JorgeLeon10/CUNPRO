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
  FiZap,
  FiBarChart2,
} from "react-icons/fi";
import { motion } from "framer-motion";

import {
  useRive,
  Layout,
  Fit,
  Alignment,
  useStateMachineInput,
} from "@rive-app/react-canvas";

import type { IconType } from "react-icons";
import { FiMessageSquare } from "react-icons/fi";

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
import { getAllSemestersProgress, getGlobalProgress } from "@/services/ProgressServicesUI";
import { FiCheckCircle } from "react-icons/fi";

// 👇 Nuevo: usa el menú desacoplado
import Menu from "@/components/Ui/Menu";

type StaticBtnProps = {
  title: string;
  subtitle: string;
  onClick: () => void;
  icon: IconType;
  // esquema visual según el botón
  scheme: "progress" | "stats" | "help";
};

const schemeMap = {
  progress: {
    // título azul (como screenshot)
    titleCls: "text-[#2E60FF]",
    // capsulita de icono con violeta-azulado
    pillCls: "bg-[rgba(83,71,255,0.10)] ring-1 ring-[rgba(83,71,255,0.35)]",
  },
  stats: {
    titleCls: "text-[#6B5BFF]", // morado
    pillCls: "bg-[rgba(142,124,255,0.10)] ring-1 ring-[rgba(142,124,255,0.35)]",
  },
  help: {
    titleCls: "text-[#F2B544]", // dorado
    pillCls: "bg-[rgba(242,181,68,0.10)] ring-1 ring-[rgba(242,181,68,0.35)]",
  },
} as const;

const StaticDashboardButton: React.FC<StaticBtnProps> = ({
  title,
  subtitle,
  onClick,
  icon: Icon,
  scheme,
}) => {
  const s = schemeMap[scheme];
  return (
    <button
      onClick={onClick}
      className="w-full rounded-2xl bg-white text-slate-900 border border-white/50 shadow
                 hover:shadow-md transition-shadow px-4 py-3
                 flex items-center gap-4"
    >
      {/* icono en “cápsula” */}
      <span
        className={`h-12 w-12 rounded-xl flex items-center justify-center ${s.pillCls}`}
      >
        <Icon className={`${s.titleCls.replace("text", "fill")} h-6 w-6`} />
      </span>

      {/* textos */}
      <span className="flex-1 text-left leading-tight">
        <span className={`block text-base font-semibold ${s.titleCls}`}>
          {title}
        </span>
        <span className="block text-[13px] text-slate-400">{subtitle}</span>
      </span>

      {/* chevron (opcional) */}
      <FiChevronRight className="h-5 w-5 text-slate-300" />
    </button>
  );
};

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
  // ya no usamos heightClass; forzamos aspect ratio 16:9 responsive
  audioPos?: Corner;
}> = ({ items, className = "", audioPos = "tr" }) => {
  const [idx, setIdx] = useState(0);
  const [audioOn, setAudioOn] = useState(false);
  const [isFs, setIsFs] = useState(false);
  const [isReady, setIsReady] = useState(false); // para crossfade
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

  const current = items[idx];

  // Cambia src sin remount + reproduce al tener metadata
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    setIsReady(false);
    v.pause();
    v.muted = !audioOn;
    // Forzamos el cambio de src de forma controlada
    if (v.src !== current.src) {
      v.src = current.src;
    }
    if (current.poster) v.poster = current.poster;
    v.load();
    const onMeta = () => {
      setIsReady(true);
      v.currentTime = 0;
      v.play().catch(() => {});
    };
    const onEnded = () => next();

    v.addEventListener("loadedmetadata", onMeta);
    v.addEventListener("ended", onEnded);
    return () => {
      v.removeEventListener("loadedmetadata", onMeta);
      v.removeEventListener("ended", onEnded);
    };
  }, [idx, current.src, current.poster, next, audioOn]);

  // Toggle audio
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !audioOn;
    if (!v.paused) v.play().catch(() => {});
  }, [audioOn]);

  // Fullscreen helpers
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
    if (target && target.requestFullscreen)
      target.requestFullscreen().catch(() => {});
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
        className={`relative rounded-2xl border border-white/40 bg-black/20 aspect-video ${className} flex items-center justify-center`}
      >
        <span className="text-sm text-white/70">
          Agrega videos al arreglo <code>videoItems</code>
        </span>
      </div>
    );
  }

  const pos: Record<Corner, string> = {
    tr: "top-2 right-2",
    tl: "top-2 left-2",
    br: "bottom-2 right-2",
    bl: "bottom-2 left-2",
  };

  return (
    <motion.div
      ref={containerRef}
      variants={{ hidden: { opacity: 0 }, show: { opacity: 1 } }}
      initial="hidden"
      animate="show"
      className={`relative rounded-2xl overflow-hidden border border-white/40 bg-black/20 backdrop-blur-sm shadow-lg aspect-video w-full ${className}`}
    >
      {/* Capa de video tamaño fijo: absolute + object-cover evita reflow */}
      <video
        ref={videoRef}
        className={`absolute inset-0 w-full h-full object-cover will-change-transform transition-opacity duration-200 ${
          isReady ? "opacity-100" : "opacity-0"
        }`}
        // NOTA: sin key, React no desmonta el nodo -> no hay salto
        autoPlay
        muted={!audioOn}
        playsInline
        preload="metadata"
        controls={false}
        onError={(e) => console.error("Error cargando video:", current.src, e)}
      />

      {/* Overlay */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 to-black/0 z-10" />

      {/* Controles (audio + fullscreen) */}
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

      {/* Prev / Next */}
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

      {/* Dots */}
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

type ActionButtonProps = {
  label: string;
  subtitle: string;
  onClick: () => void;
  riveDesktopSrc: string; // XL (≥1280)
  riveLaptopSrc: string; // LG (1024–1279)
  icon: IconType;
  scheme: "progress" | "stats" | "help";
};

const ActionButton: React.FC<ActionButtonProps> = ({
  label,
  subtitle,
  onClick,
  riveDesktopSrc,
  riveLaptopSrc,
  icon,
  scheme,
}) => {
  return (
    <div className="w-full max-w-[420px] mx-auto">
      {/* XL (≥1280): Rive Desktop */}
      <div className="hidden xl:block">
        <RiveButtonBasic
          src={riveDesktopSrc}
          label={label}
          className="aspect-[365/75] w-full"
          onClick={onClick}
          fit={Fit.Cover}
        />
      </div>

      {/* LG only (1024–1279): Rive Portátil */}
      <div className="hidden lg:block xl:hidden">
        <RiveButtonBasic
          src={riveLaptopSrc}
          label={label}
          className="aspect-[217/80] w-full"
          onClick={onClick}
          fit={Fit.Cover}
        />
      </div>

      {/* < LG (≤1023): botón estático con el mismo look */}
      <div className="lg:hidden">
        <StaticDashboardButton
          title={label}
          subtitle={subtitle}
          onClick={onClick}
          icon={icon}
          scheme={scheme}
        />
      </div>
    </div>
  );
};

/* ================= ProgressBar (paleta elegante) ================= */
type BarColor =
  | "indigo"
  | "violet"
  | "emerald"
  | "teal"
  | "cyan"
  | "blue"
  | "amber"
  | "rose"
  | "slate"; // neutral (sin datos)

const BAR_CLS: Record<BarColor, string> = {
  indigo:  "bg-gradient-to-r from-indigo-400 to-indigo-600",
  violet:  "bg-gradient-to-r from-violet-400 to-violet-600",
  emerald: "bg-gradient-to-r from-emerald-400 to-emerald-600",
  teal:    "bg-gradient-to-r from-teal-400 to-teal-600",
  cyan:    "bg-gradient-to-r from-cyan-400 to-cyan-600",
  blue:    "bg-gradient-to-r from-sky-400 to-blue-600",
  amber:   "bg-gradient-to-r from-amber-400 to-amber-600",
  rose:    "bg-gradient-to-r from-rose-400 to-rose-600",
  slate:   "bg-slate-300", // para 0/0
};

const ProgressBar: React.FC<{
  completed: number;
  total: number;
  color: BarColor;
}> = ({ completed, total, color }) => {
  const pct = total > 0 ? (completed / total) * 100 : 0;
  return (
    <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden ring-1 ring-slate-300/60">
      <div
        className={[
          "h-full transition-[width] duration-500 ease-out",
          "shadow-[0_0_8px_rgba(0,0,0,0.08)]",
          BAR_CLS[color],
        ].join(" ")}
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

// paleta rotativa
const BAR_KEYS: BarColor[] = [
  "indigo",
  "violet",
  "emerald",
  "teal",
  "cyan",
  "blue",
  "amber",
  "rose",
];

const toUISemester = (s: SemesterSummary): UISemester => {
  const anyS = s as unknown as Record<string, unknown>;
  const id =
    (anyS["id"] as number) ?? (anyS["semester"] as number) ?? 0;
  const total =
    (anyS["total"] as number) ?? (anyS["totalSubjects"] as number) ?? 0;
  const completed =
    (anyS["completed"] as number) ?? (anyS["completedSubjects"] as number) ?? 0;

  const color: BarColor = total === 0
    ? "slate"
    : BAR_KEYS[(Math.max(1, id) - 1) % BAR_KEYS.length];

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
  const [globalProgress, setGlobalProgress] = useState<{ progress: number }>({ progress: 0 });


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

  //Ui materia useEffect
  useEffect(() => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const pid = Number((user as any)?.programId);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const uid = Number((user as any)?.id);

  if (!isAuthLoading && Number.isFinite(pid) && pid > 0 && Number.isFinite(uid)) {
    setIsSemestersLoading(true);
    apiGetSemestersSummary(pid)
      .then(async (data) => {
        const list = (data || []).map(toUISemester);
        const semesterIds = list.map((s) => s.id);
        const progMap = await getAllSemestersProgress(uid, pid, semesterIds);
        // fusionar
        const merged = list.map((s) => {
        const p = progMap[s.id];
        const completed = p?.completedSubjects ?? s.completed;
        const total = p?.totalSubjects ?? s.total;
        return {
          ...s,
          completed,
          total,
          _complete: !!p?.completeSemester,
          _pct: p?.progress ?? 0,
        };
      });
        setSemesters(merged);
      })
      .catch((err) => {
        console.error("Error cargando el resumen de semestres:", err);
        setSemesters([]);
      })
      .finally(() => setIsSemestersLoading(false));
  }
}, [isAuthLoading, user]);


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


        if (!isAuthLoading && user) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const uid = Number((user as any)?.id);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const pid = Number((user as any)?.programId);
      if (uid && pid) {
        getGlobalProgress(uid, pid).then((res) => setGlobalProgress(res));
      }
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
            <p className="text-sm font-semibold text-gray-500 mb-1">
              Avance {globalProgress.progress}%
            </p>
            <div className="w-full h-2.5 bg-indigo-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-yellow-400 to-amber-500 transition-all duration-700 ease-out shadow-[0_0_10px_rgba(255,193,7,0.35)]"
                style={{ width: `${globalProgress.progress}%` }}
              />
            </div>
          </div>
          </motion.div>

          {/* Botones (Rive en XL/LG, estático en MD/SM) */}
          <div className="grid gap-3">
            <ActionButton
              label="Progreso Académico"
              subtitle="Resumen de tu avance por curso"
              onClick={goToProgress}
              riveDesktopSrc={BtnPADesktop}
              riveLaptopSrc={BtnPAPortatil}
              icon={FiZap} // o el ícono que uses
              scheme="progress"
            />
            <ActionButton
              label="Estadísticas del curso"
              subtitle="Rendimiento, tiempo e hitos."
              onClick={goToStats}
              riveDesktopSrc={BtnECDesktop}
              riveLaptopSrc={BtnECPortatil}
              icon={FiBarChart2} // cambia por el que prefieras
              scheme="stats"
            />
            <ActionButton
              label="Centro de ayuda"
              subtitle="Contáctanos"
              onClick={goToMessages}
              riveDesktopSrc={BtnCMDesktop}
              riveLaptopSrc={BtnPortatil}
              icon={FiMessageSquare}
              scheme="help"
            />
          </div>

          {/* Slider de videos */}
          <VideoSlider items={videoItems} audioPos="tr" />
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
const SemesterCard: React.FC<{ semester: UISemester & { _complete?: boolean } }> = ({ semester }) => {
  const navigate = useNavigate();
  const handleClick = () => navigate(`/dashboard/semestre/${semester.id}`);

  return (
    <div
      onClick={handleClick}
      className="relative bg-white text-slate-900 rounded-xl border shadow p-4 cursor-pointer hover:shadow-md transition"
    >
      {semester._complete && (
        <span className="absolute -top-2 -right-2 inline-flex items-center gap-1 rounded-full bg-emerald-50 text-emerald-600 text-xs font-semibold px-2 py-1 ring-1 ring-emerald-200">
          <FiCheckCircle className="h-4 w-4" /> Completado
        </span>
      )}
      <div>
        <p className="text-xs font-semibold leading-snug text-slate-500">
          Materias del plan
        </p>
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
