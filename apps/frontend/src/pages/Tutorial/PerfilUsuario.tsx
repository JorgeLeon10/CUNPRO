// src/pages/Dashboard/DashboardTutorial.tsx

// --- IMPORTACIONES ---
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiMenu,
  FiZap,
  FiBarChart2,
  FiMessageSquare,
  FiChevronRight,
} from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";
import Lottie from "lottie-react";
import {
  useRive,
  Layout,
  Fit,
  Alignment,
  useStateMachineInput,
} from "@rive-app/react-canvas";
import type { IconType } from "react-icons";

// ASSETS (Asegúrate de que las rutas sean correctas)
import TrofeoKunAnimado from "@/assets/Rive/RiveTransversal/01_Kun_Animation_trophy.riv";
import RiveButtonBasic from "@/components/DashboardPrincipal/RiveButton";
import BtnPADesktop from "@/assets/Rive/Buttons/ProgresoAcademico/ProgresoAcademico_Desktop_Dashboard.riv";
import BtnPAPortatil from "@/assets/Rive/Buttons/ProgresoAcademico/ProgresoAcademico_Portatil_Dashboard.riv";
import BtnECDesktop from "@/assets/Rive/Buttons/EstadisticasCurso/EstadisticasCurso_Desktop_Dashboard.riv";
import BtnECPortatil from "@/assets/Rive/Buttons/EstadisticasCurso/EstadisticasCurso_Portatil_Dashboard.riv";
import BtnCMDesktop from "@/assets/Rive/Buttons/CentroMensajes/dashboard_centrodemensajes.riv";
import BtnPortatil from "@/assets/Rive/Buttons/CentroMensajes/centromensajes_portatil.riv";

// Animaciones para el tutorial
import Animation_FelizUno from "@/assets/Animations/19_KUN_Animation_FelizUno.json";
import Animation_Beso from "@/assets/Animations/12_KUN_Animation_Beso.json";
import Animation_FelizDos from "@/assets/Animations/20_KUN_Animation_FelizDos.json";
import Animation_Gafas from "@/assets/Animations/10_KUN_Animation_Gafas.json";

// Hooks y componentes de UI
import { useAudio } from "@/pages/audio/useAudio";
import Menu from "@/components/Ui/Menu";

// --- DEFINICIÓN DE TIPOS ---
type BarColor = "red-500" | "gray-500" | "green-500";
type UISemester = {
  id: number;
  title: string;
  subtitle: string;
  total: number;
  completed: number;
  color: BarColor;
};
type TutorialStepData = {
  id: number;
  text: string;
  highlightId: string | null;
  animation: Record<string, unknown>;
  offset: {
    desktop: { top: number; left: number };
    mobile: { top: number; left: number };
  };
};
type StepPosition = { top: number; left: number };

// ============================================================================
// --- COMPONENTES MODULARES PARA LOS MODALES DEL TUTORIAL ---
// ============================================================================
const ActionButtonTutorial = ({
  onClick,
  children,
}: {
  onClick: () => void;
  children: React.ReactNode;
}) => (
  <motion.button
    onClick={onClick}
    className="relative group px-10 py-3 font-semibold text-white text-lg rounded-full bg-sky-500 hover:bg-sky-400 transition-all duration-300 ease-in-out shadow-[0_0_25px_rgba(56,189,248,0.3)] focus:outline-none focus:ring-4 focus:ring-sky-500/50"
    whileHover={{
      scale: 1.05,
      y: -2,
      boxShadow: "0 0 35px rgba(56,189,248,0.5)",
    }}
    whileTap={{ scale: 0.95, y: 0 }}
  >
    <span className="absolute inset-0 overflow-hidden rounded-full">
      <span className="absolute inset-0 -translate-x-full bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.4),transparent)] transition-transform duration-1000 ease-out group-hover:translate-x-full" />
    </span>
    <span className="relative">{children}</span>
  </motion.button>
);
const TutorialStepModal = ({
  step,
  position,
  onContinue,
}: {
  step: TutorialStepData;
  position: StepPosition;
  onContinue: () => void;
}) => (
  <motion.div
    key={step.id}
    initial={{ opacity: 0, scale: 0.9, y: 20 }}
    animate={{ opacity: 1, scale: 1, y: 0 }}
    exit={{ opacity: 0, scale: 0.9, y: 20 }}
    transition={{ type: "spring", stiffness: 100, damping: 20 }}
    style={{ position: "absolute", ...position, maxWidth: "340px", zIndex: 60 }}
    className="relative p-8 text-center rounded-3xl bg-slate-900/70 backdrop-blur-xl border border-sky-300/70 shadow-2xl shadow-sky-500/10"
  >
    <motion.div
      animate={{ opacity: [0, 0.5, 0] }}
      transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
      className="absolute inset-0 rounded-3xl border-2 border-sky-400/80 blur-lg pointer-events-none"
    />
    <div className="relative z-10 flex flex-col items-center">
      <div className="-mt-24 w-48 h-48 pointer-events-none">
        <Lottie animationData={step.animation} loop autoplay />
      </div>
      <p className="text-lg font-medium text-slate-300 mb-8 -mt-4">
        {step.text}
      </p>
      <ActionButtonTutorial onClick={onContinue}>
        Continuar
      </ActionButtonTutorial>
    </div>
  </motion.div>
);
const FinalTutorialModal = ({ onConfirm }: { onConfirm: () => void }) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="fixed inset-0 z-50 flex items-center justify-center p-4"
  >
    <div className="absolute inset-0 bg-slate-900/50 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(56,189,248,0.2),rgba(255,255,255,0))] backdrop-blur-xl" />
    <motion.div
      initial={{ scale: 0.95, opacity: 0, y: 20 }}
      animate={{
        scale: 1,
        opacity: 1,
        y: 0,
        transition: { type: "spring", stiffness: 90, damping: 20, delay: 0.2 },
      }}
      exit={{ scale: 0.95, opacity: 0, y: 20 }}
      className="relative p-8 text-center w-full max-w-md rounded-3xl bg-slate-900/60 border border-sky-300/20 shadow-2xl shadow-sky-500/10"
    >
      <motion.div
        animate={{ opacity: [0, 0.6, 0] }}
        transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
        className="absolute inset-0 rounded-3xl border-2 border-sky-400/80 blur-lg pointer-events-none"
      />
      <div className="relative z-10">
        <Lottie
          animationData={Animation_FelizUno}
          loop
          autoplay
          style={{
            width: 250,
            height: 250,
            marginTop: "-4rem",
            marginBottom: "-1.5rem",
            marginInline: "auto",
          }}
        />
        <h2 className="text-3xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-white to-slate-300">
          ¡Tutorial finalizado!
        </h2>
        <p className="mt-2 text-base font-medium text-slate-400 mb-8">
          Has completado el recorrido. ¡Ya estás listo!
        </p>
        <ActionButtonTutorial onClick={onConfirm}>
          Ir al Dashboard
        </ActionButtonTutorial>
      </div>
    </motion.div>
  </motion.div>
);

// --- Componentes del Dashboard (Copiados de tu código original) ---
type StaticBtnProps = {
  title: string;
  subtitle: string;
  onClick: () => void;
  icon: IconType;
  scheme: "progress" | "stats" | "help";
};
const schemeMap = {
  progress: {
    titleCls: "text-[#2E60FF]",
    pillCls: "bg-[rgba(83,71,255,0.10)] ring-1 ring-[rgba(83,71,255,0.35)]",
  },
  stats: {
    titleCls: "text-[#6B5BFF]",
    pillCls: "bg-[rgba(142,124,255,0.10)] ring-1 ring-[rgba(142,124,255,0.35)]",
  },
  help: {
    titleCls: "text-[#F2B544]",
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
      className="w-full rounded-2xl bg-white text-slate-900 border border-white/50 shadow hover:shadow-md transition-shadow px-4 py-3 flex items-center gap-4"
    >
      <span
        className={`h-12 w-12 rounded-xl flex items-center justify-center ${s.pillCls}`}
      >
        <Icon className={`${s.titleCls.replace("text", "fill")} h-6 w-6`} />
      </span>
      <span className="flex-1 text-left leading-tight">
        <span className={`block text-base font-semibold ${s.titleCls}`}>
          {title}
        </span>
        <span className="block text-[13px] text-slate-400">{subtitle}</span>
      </span>
      <FiChevronRight className="h-5 w-5 text-slate-300" />
    </button>
  );
};
type ActionButtonProps = {
  label: string;
  subtitle: string;
  onClick: () => void;
  riveDesktopSrc: string;
  riveLaptopSrc: string;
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
      <div className="hidden xl:block">
        <RiveButtonBasic
          src={riveDesktopSrc}
          label={label}
          className="aspect-[365/75] w-full"
          onClick={onClick}
          fit={Fit.Cover}
        />
      </div>
      <div className="hidden lg:block xl:hidden">
        <RiveButtonBasic
          src={riveLaptopSrc}
          label={label}
          className="aspect-[217/80] w-full"
          onClick={onClick}
          fit={Fit.Cover}
        />
      </div>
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
const SemesterCard: React.FC<{ semester: UISemester }> = ({ semester }) => {
  //const navigate = useNavigate();
  //const handleClick = () => navigate(`/dashboard/semestre/${semester.id}`);
  return (
    <div
      //onClick={handleClick}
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

// ============================================================================
// --- COMPONENTE PRINCIPAL: TUTORIAL DEL DASHBOARD ---
// ============================================================================
const DashboardTutorial: React.FC = () => {
  const navigate = useNavigate();
  const { play } = useAudio();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  // --- ESTADO DEL TUTORIAL ---
  const [tutorialStep, setTutorialStep] = useState(0);
  const [showFinalMessage, setShowFinalMessage] = useState(false);

  // --- DATOS MOC (en lugar de useAuth y API) ---
  const mockUser = {
    name: "Nombres",
    lastName: "Apellidos",
    school: "Ingeniería",
    program: "de Sistemas",
    fullName: "Laura Camila Lopez Caro",
  };
  const mockSemesters: UISemester[] = Array.from({ length: 8 }, (_, i) => ({
    id: i + 1,
    title: `Semestre ${i + 1}`,
    subtitle: "Materias del plan",
    total: 8,
    completed: Math.floor(Math.random() * 5) + 1,
    color: i % 3 === 0 ? "green-500" : i % 2 === 0 ? "gray-500" : "red-500",
  }));

  // Rive Trofeo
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

  // --- LÓGICA DEL TUTORIAL ---
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const tutorialSteps: TutorialStepData[] = [
    {
      id: 0,
      text: "¡Hola! Este es tu panel principal. Vamos a hacer un recorrido.",
      highlightId: null,
      animation: Animation_FelizUno,
      offset: { desktop: { top: 100, left: 0 }, mobile: { top: 200, left: 0 } },
    },
    {
      id: 1,
      text: "Aquí ves tu perfil con tu foto y nombre.",
      highlightId: "header-perfil",
      animation: Animation_Beso,
      offset: { desktop: { top: 150, left: 0 }, mobile: { top: 150, left: 0 } },
    },
    {
      id: 2,
      text: "Esta es la tarjeta principal con tu programa, avance y un trofeo de progreso.",
      highlightId: "panel-superior",
      animation: Animation_FelizDos,
      offset: {
        desktop: { top: 300, left: -100 },
        mobile: { top: 300, left: 0 },
      },
    },
    {
      id: 3,
      text: "Desde aquí accedes a tu progreso, estadísticas y al centro de ayuda.",
      highlightId: "action-buttons",
      animation: Animation_FelizDos,
      offset: { desktop: { top: 200, left: 0 }, mobile: { top: 200, left: 0 } },
    },
    {
      id: 4,
      text: "Aquí verás anuncios y noticias importantes.",
      highlightId: "video-slider",
      animation: Animation_FelizDos,
      offset: { desktop: { top: 200, left: 0 }, mobile: { top: 200, left: 0 } },
    },
    {
      id: 5,
      text: "Y aquí están todos los semestres que conforman tu carrera.",
      highlightId: "tarjetas-semestres",
      animation: Animation_Gafas,
      offset: {
        desktop: { top: -250, left: 0 },
        mobile: { top: 100, left: 0 },
      },
    },
  ];

  const currentStep = tutorialSteps[tutorialStep];
  const highlightId = currentStep?.highlightId;

  const getStepPosition = (): StepPosition => {
    const step = tutorialSteps[tutorialStep];
    if (!step) return { top: 100, left: 100 }; // Fallback
    const highlightEl = document.getElementById(step.highlightId ?? "");
    const offset = isMobile ? step.offset?.mobile : step.offset?.desktop;

    if (!highlightEl && step.highlightId === null) {
      return { top: offset?.top ?? 100, left: window.innerWidth / 2 - 170 };
    }
    if (highlightEl) {
      const rect = highlightEl.getBoundingClientRect();
      return {
        top: rect.top + window.scrollY + (offset?.top ?? 0),
        left:
          rect.left +
          window.scrollX +
          rect.width / 2 -
          170 +
          (offset?.left ?? 0),
      };
    }
    return { top: 100, left: 100 };
  };

  const handleEndTutorial = () => navigate("/dashboard");
  const goToProgress = () => console.log("Navegar a Progreso");
  const goToStats = () => console.log("Navegar a Estadísticas");
  const goToMessages = () => console.log("Navegar a Mensajes");

  return (
    <motion.div
      {...pageFade}
      className="relative min-h-screen bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] text-white font-inter p-4 md:p-10"
    >
      <Menu isMenuOpen={isMenuOpen} setIsMenuOpen={setIsMenuOpen} />
      <motion.header
        id="header-perfil"
        variants={fadeUp}
        initial="hidden"
        animate="show"
        className="flex items-center justify-between mb-6"
      >
        <div className="flex items-center gap-4">
          <img
            src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(
              mockUser.fullName
            )}`}
            alt="Perfil"
            className="w-20 h-20 rounded-full bg-white"
          />
          <div>
            <h1 className="text-2xl font-bold">{mockUser.name}</h1>
            <p className="text-lg font-medium">{mockUser.lastName}</p>
          </div>
        </div>
        <button
          className="p-2 rounded-xl hover:bg-white/10 transition-colors"
          onClick={() => setIsMenuOpen(true)}
        >
          <FiMenu size={28} />
        </button>
      </motion.header>

      <motion.h2
        variants={fadeUp}
        initial="hidden"
        animate="show"
        className="text-4xl font-semibold mb-5"
      >
        {mockUser.school ? `Escuela de ${mockUser.school}` : "Escuela"}
      </motion.h2>

      <motion.div
        variants={stagger}
        initial="hidden"
        animate="show"
        className="w-full mb-6"
      >
        <div className="grid grid-cols-1 gap-3 mb-5 items-start md:grid-cols-2 lg:[grid-template-columns:2.2fr_1fr_1.25fr]">
          <motion.div
            id="panel-superior"
            variants={fadeUp}
            className="relative bg-white text-slate-950 p-8 rounded-xl shadow-md flex flex-col justify-between min-h-[280px]"
          >
            <div
              onMouseEnter={() =>
                trofeoHoveringInput && (trofeoHoveringInput.value = true)
              }
              onMouseLeave={() =>
                trofeoHoveringInput && (trofeoHoveringInput.value = false)
              }
              className="absolute right-2 top-24 sm:-top-6 md:-top-10 lg:-top-5 w-28 h-28 sm:w-36 sm:h-36 md:w-44 md:h-44 lg:w-64 lg:h-64 z-10 pointer-events-none md:pointer-events-auto drop-shadow-[0_6px_5px_rgba(51,73,244,0.6)]"
            >
              <TrofeoComponent className="w-full h-full" />
            </div>
            <div>
              <p className="text-xl font-semibold">
                {mockUser.school ? mockUser.school.split(" ")[0] : "Programa"}
              </p>
              <h3 className="text-3xl font-bold">
                {mockUser.program || "Programa"}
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
          <div id="action-buttons" className="grid gap-3">
            <ActionButton
              label="Progreso Académico"
              subtitle="Resumen de tu avance por curso"
              onClick={goToProgress}
              riveDesktopSrc={BtnPADesktop}
              riveLaptopSrc={BtnPAPortatil}
              icon={FiZap}
              scheme="progress"
            />
            <ActionButton
              label="Estadísticas del curso"
              subtitle="Rendimiento, tiempo e hitos."
              onClick={goToStats}
              riveDesktopSrc={BtnECDesktop}
              riveLaptopSrc={BtnECPortatil}
              icon={FiBarChart2}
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

          {/* --- AJUSTE PARA ELIMINAR ERRORES DE VIDEO --- */}
          <div
            id="video-slider"
            className="relative rounded-2xl overflow-hidden border border-white/40 bg-slate-800/50 backdrop-blur-sm shadow-lg aspect-video w-full flex items-center justify-center"
          >
            <p className="text-white/70">Anuncios y Novedades</p>
          </div>
        </div>
      </motion.div>

      <motion.div
        id="tarjetas-semestres"
        variants={stagger}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5"
      >
        {mockSemesters.map((semester, i) => (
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

      {/* --- LÓGICA DEL TUTORIAL --- */}
      {tutorialStep >= tutorialSteps.length && !showFinalMessage && (
        <div className="flex justify-center mt-10">
          <button
            onClick={() => {
              play("ui.click");
              setShowFinalMessage(true);
            }}
            className="bg-green-600 hover:bg-green-700 text-white px-10 py-3 rounded-md text-xl font-semibold transition shadow"
          >
            Finalizar Tutorial
          </button>
        </div>
      )}
      <AnimatePresence>
        {showFinalMessage && (
          <FinalTutorialModal onConfirm={handleEndTutorial} />
        )}
      </AnimatePresence>
      {tutorialStep < tutorialSteps.length && (
        <>
          <div className="fixed inset-0 bg-black/60 z-40" />
          <AnimatePresence>
            {highlightId && (
              <motion.div
                key={highlightId + tutorialStep}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
                className="absolute z-50 pointer-events-none"
                style={{
                  top:
                    (document.getElementById(highlightId)?.offsetTop ?? 0) - 12,
                  left:
                    (document.getElementById(highlightId)?.offsetLeft ?? 0) -
                    12,
                  width:
                    (document.getElementById(highlightId)?.offsetWidth ?? 0) +
                    24,
                  height:
                    (document.getElementById(highlightId)?.offsetHeight ?? 0) +
                    24,
                }}
              >
                <div className="w-full h-full rounded-xl border-[3px] border-[#00ff15] shadow-[0_0_25px_rgba(34,197,94,0.4)] animate-pulse bg-[#ffffff2a]" />
              </motion.div>
            )}
          </AnimatePresence>
          <AnimatePresence mode="wait">
            {currentStep && (
              <TutorialStepModal
                step={currentStep}
                position={getStepPosition()}
                onContinue={() => {
                  play("ui.click", { volume: 0.9 });
                  setTutorialStep(tutorialStep + 1);
                }}
              />
            )}
          </AnimatePresence>
        </>
      )}
    </motion.div>
  );
};

export default DashboardTutorial;
