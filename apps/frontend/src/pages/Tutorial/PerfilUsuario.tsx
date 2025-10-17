// src/pages/Dashboard/Dashboard.tsx

// --- IMPORTACIONES ---
import { useEffect, useState } from "react";
import { FiMenu } from "react-icons/fi";
import Lottie from "lottie-react";
import TROFEO from "../../assets/images/Trofeo.svg";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import Animation_FelizUno from "../../assets/Animations/19_KUN_Animation_FelizUno.json";
import Animation_Beso from "../../assets/Animations/12_KUN_Animation_Beso.json";
//import Animation_Fallo from "../../assets/Animations/11_KUN_Animation_Fallo.json";
import Animation_FelizDos from "../../assets/Animations/20_KUN_Animation_FelizDos.json";
import Animation_Gafas from "../../assets/Animations/10_KUN_Animation_Gafas.json";
import { useAudio } from "../audio/useAudio";

// --- DEFINICIÓN DE TIPOS ---
type Semester = {
  title: string;
  subtitle: string;
  total: number;
  completed: number;
  color: "red-500" | "gray-500" | "green-500";
};

// --- CORRECCIÓN DE ERRORES: Se crean tipos específicos para evitar 'any' ---
type TutorialStepData = {
  id: number;
  text: string;
  highlightId: string | null;
  animation: Record<string, unknown>; // Representa los datos JSON de Lottie sin usar 'any'
  offset: {
    desktop: { top: number; left: number };
    mobile: { top: number; left: number };
  };
};

type StepPosition = {
  top: number;
  left: number;
};

// --- DATOS SIMULADOS ---
const semesters: Semester[] = [
  {
    title: "primer semestre",
    subtitle: "Ciclo Básico",
    total: 8,
    completed: 0,
    color: "red-500",
  },
  {
    title: "segundo semestre",
    subtitle: "Núcleo de programación y software",
    total: 8,
    completed: 0,
    color: "gray-500",
  },
  {
    title: "tercer semestre",
    subtitle: "Sistemas, redes y hardware",
    total: 8,
    completed: 0,
    color: "green-500",
  },
  {
    title: "cuarto semestre",
    subtitle: "Núcleo de programación y software",
    total: 8,
    completed: 0,
    color: "gray-500",
  },
  {
    title: "quinto semestre",
    subtitle: "Sistemas, redes y hardware",
    total: 6,
    completed: 0,
    color: "red-500",
  },
  {
    title: "sexto semestre",
    subtitle: "Gestión y proyectos",
    total: 6,
    completed: 0,
    color: "red-500",
  },
  {
    title: "séptimo semestre",
    subtitle: "Especialización técnica y tendencias",
    total: 8,
    completed: 0,
    color: "gray-500",
  },
  {
    title: "octavo semestre",
    subtitle: "Formación complementaria y humanística",
    total: 5,
    completed: 0,
    color: "red-500",
  },
];

// ============================================================================
// --- COMPONENTES MODULARES PARA LOS MODALES ---
// ============================================================================

const ActionButton = ({
  onClick,
  children,
}: {
  onClick: () => void;
  children: React.ReactNode;
}) => (
  <motion.button
    onClick={onClick}
    className="relative group px-10 py-3 font-semibold text-white text-lg rounded-full
                 bg-sky-500 hover:bg-sky-400
                 transition-all duration-300 ease-in-out
                 shadow-[0_0_25px_rgba(56,189,248,0.3)]
                 focus:outline-none focus:ring-4 focus:ring-sky-500/50"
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

// --- CORRECCIÓN DE ERRORES: Se aplican los tipos específicos a los props ---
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
    // --- AJUSTE DE ALTURA: Aumentado el padding vertical (p-8) ---
    className="relative p-10 text-center rounded-3xl
                 bg-slate-900/70 backdrop-blur-xl border border-sky-300/70
                 shadow-2xl shadow-sky-500/10"
  >
    <motion.div
      animate={{ opacity: [0, 0.5, 0] }}
      transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
      className="absolute inset-0 rounded-3xl border-2 border-sky-400/80 blur-lg pointer-events-none"
    />
    <div className="relative z-10 flex flex-col items-center">
      {/* --- AJUSTE DE ALTURA: Se ajusta el margen para dar espacio --- */}
      <div className="-mt-20 w-48 h-48 pointer-events-none">
        <Lottie animationData={step.animation} loop autoplay />
      </div>
      {/* --- AJUSTE DE ALTURA: Se ajusta el margen para que el texto no se superponga --- */}
      <p className="text-lg font-medium text-slate-300 mb-8 -mt-5">
        {step.text}
      </p>
      <ActionButton onClick={onContinue}>Continuar</ActionButton>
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
      className="relative p-8 text-center w-full max-w-md rounded-3xl
                       bg-slate-900/60 border border-sky-300/20
                       shadow-2xl shadow-sky-500/10"
    >
      <motion.div
        animate={{ opacity: [0, 0.6, 0] }}
        transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
        className="absolute inset-0 rounded-3xl border-2 border-sky-400/80 blur-lg pointer-events-none"
      />
      <div className="relative z-10">
        {/* --- AJUSTE DE ALTURA: Se controla el espaciado con márgenes precisos --- */}
        <Lottie
          animationData={Animation_FelizUno}
          loop
          autoplay
          style={{
            width: 250,
            height: 250,
            marginTop: "-4rem",
            marginBottom: "-2rem",
            marginInline: "auto",
          }}
        />
        <h2 className="text-3xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-white to-slate-300">
          ¡Ya estás listo!
        </h2>
        <p className="mt-2 text-base font-medium text-slate-400 mb-8">
          Has completado el tutorial exitosamente.
        </p>
        <ActionButton onClick={onConfirm}>Ir al menú principal</ActionButton>
      </div>
    </motion.div>
  </motion.div>
);

// --- COMPONENTES REUTILIZABLES (Originales) ---
const ProgressBar = ({
  completed,
  total,
  color,
}: {
  completed: number;
  total: number;
  color: Semester["color"];
}) => {
  const percentage = (completed / total) * 100;
  const bgColors: Record<Semester["color"], string> = {
    "red-500": "bg-red-500",
    "gray-500": "bg-gray-500",
    "green-500": "bg-green-500",
  };
  return (
    <div className="w-full h-2 bg-indigo-200 rounded-full overflow-hidden">
      <div
        className={`h-full ${bgColors[color]} transition-all duration-500`}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
};

const SemesterCard = ({ semester }: { semester: Semester }) => (
  <div className="bg-white rounded-xl border shadow p-4 flex flex-col justify-between cursor-pointer hover:scale-[1.02] transition-all">
    <div>
      <p className="text-xs font-semibold text-slate-950 leading-snug">
        {semester.subtitle}
      </p>
      <h3 className="text-lg font-semibold text-slate-950">{semester.title}</h3>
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

// ============================================================================
// --- COMPONENTE PRINCIPAL ---
// ============================================================================
const Dashboard = () => {
  const { play } = useAudio();
  const [tutorialStep, setTutorialStep] = useState(0);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [showFinalMessage, setShowFinalMessage] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // --- CORRECCIÓN DE ERRORES: Se usa el tipo 'TutorialStepData' para el array ---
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
      text: "Aquí ves tu perfil y tu escuela actual.",
      highlightId: "header-perfil",
      animation: Animation_Beso,
      offset: { desktop: { top: 100, left: 0 }, mobile: { top: 100, left: 0 } },
    },
    /*     {
      id: 2,
      text: "Esta es la sección donde se muestra tu escuela.",
      highlightId: "titulo-escuela",
      animation: Animation_Fallo,
      offset: { desktop: { top: 60, left: 0 }, mobile: { top: 60, left: 0 } },
    }, */
    {
      id: 3,
      text: "Aquí puedes ver tu programa, el avance general y un trofeo de progreso.",
      highlightId: "panel-superior",
      animation: Animation_FelizDos,
      offset: {
        desktop: { top: 250, left: 100 },
        mobile: { top: 230, left: 0 },
      },
    },
    {
      id: 4,
      text: "Y aquí están los semestres que conforman tu carrera.",
      highlightId: "tarjetas-semestres",
      animation: Animation_Gafas,
      offset: {
        desktop: { top: -400, left: 0 },
        mobile: { top: 100, left: 0 },
      },
    },
  ];

  const currentStep = tutorialSteps[tutorialStep];
  const highlightId = currentStep?.highlightId;

  // --- CORRECCIÓN DE ERRORES: La función ahora retorna el tipo 'StepPosition' ---
  const getStepPosition = (): StepPosition => {
    const step = tutorialSteps[tutorialStep];
    const highlightEl = document.getElementById(step.highlightId ?? "");
    const offset = isMobile ? step.offset?.mobile : step.offset?.desktop;

    if (!highlightEl && step.highlightId === null) {
      return { top: offset?.top ?? 100, left: window.innerWidth / 2 - 170 };
    }
    if (highlightEl) {
      const rect = highlightEl.getBoundingClientRect();
      return {
        top: rect.top + window.scrollY + (offset?.top ?? -180),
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

  const handleStart = () => navigate("/dashboard");

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] text-white font-inter p-4 md:p-10 relative">
      <header
        id="header-perfil"
        className="flex items-center justify-between mb-6"
      >
        <div className="flex items-center gap-4">
          <img
            src="https://api.dicebear.com/7.x/adventurer/svg?seed=Camila"
            alt="Perfil"
            className="w-20 h-20 rounded-full bg-white"
          />
          <div>
            <h1 className="text-4xl font-bold">Nombres</h1>
            <p className="text-3x1 font-medium">Apellidos</p>
          </div>
        </div>
        <button className="text-indigo-100 p-1 rounded-sm hover:bg-indigo-200 hover:text-slate-950 transition">
          <FiMenu size={34} />
        </button>
      </header>
      <h2 id="titulo-escuela" className="text-4xl font-semibold mb-25">
        Escuela de ingeniería
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div id="panel-superior" className="relative col-span-1 md:col-span-2">
          <img
            src={TROFEO}
            alt="Trofeo"
            className="absolute -top-18 -right-2 w-30 sm:-top-20 sm:right-12 sm:w-28 lg:-top-34 lg:right-6 lg:w-60 z-10"
          />
          <div className="bg-white text-slate-950 p-10 rounded-xl shadow flex flex-col justify-between relative z-0">
            <div>
              <p className="text-xl sm:text-2xl md:text-3xl font-semibold">
                Ingeniería
              </p>
              <h3 className="text-3xl sm:text-4xl md:text-5xl font-bold">
                de sistemas
              </h3>
            </div>
            <div className="mt-8">
              <p className="text-sm font-semibold text-gray-400 mb-1">
                Avance 50%
              </p>
              <div className="w-full h-2 bg-indigo-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-yellow-400"
                  style={{ width: "50%" }}
                />
              </div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow h-full p-20"></div>
      </div>
      <div
        id="tarjetas-semestres"
        className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-8"
      >
        {semesters.map((semester, index) => (
          <SemesterCard key={index} semester={semester} />
        ))}
      </div>
      {tutorialStep >= tutorialSteps.length && !showFinalMessage && (
        <div className="flex justify-center mt-10">
          <button
            onMouseDown={() => play("ui.click", { volume: 1 })}
            onClick={() => setShowFinalMessage(true)}
            className="bg-green-600 hover:bg-green-700 text-white px-10 py-3 rounded-md text-xl font-semibold transition shadow"
          >
            Finalizar
          </button>
        </div>
      )}
      <AnimatePresence>
        {showFinalMessage && <FinalTutorialModal onConfirm={handleStart} />}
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
            <TutorialStepModal
              step={currentStep}
              position={getStepPosition()}
              onContinue={() => {
                play("ui.click", { volume: 0.9 });
                setTutorialStep(tutorialStep + 1);
              }}
            />
          </AnimatePresence>
        </>
      )}
    </div>
  );
};

export default Dashboard;
