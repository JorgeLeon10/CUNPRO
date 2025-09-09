// src/pages/Dashboard/Dashboard.tsx

// Importaciones de React y bibliotecas de terceros
import React, { useEffect, useState } from "react";
// Importa el ícono `FiMenu` de React Icons.
import { FiMenu } from "react-icons/fi";
// Importa `Lottie` para reproducir animaciones en formato Lottie JSON.
import Lottie from "lottie-react";
// Importa una imagen local.
import TROFEO from "../../assets/images/Trofeo.svg";
// Importa `motion` y `AnimatePresence` para animaciones con Framer Motion.
import { motion, AnimatePresence } from "framer-motion";
// Importa el hook `useNavigate` de React Router para la navegación.
import { useNavigate } from "react-router-dom";
// Importa las animaciones Lottie JSON.
import Animation_FelizUno from "../../assets/Animations/19_KUN_Animation_FelizUno.json";
import Animation_Beso from "../../assets/Animations/12_KUN_Animation_Beso.json";
import Animation_Fallo from "../../assets/Animations/11_KUN_Animation_Fallo.json";
import Animation_FelizDos from "../../assets/Animations/20_KUN_Animation_FelizDos.json";
import Animation_Gafas from "../../assets/Animations/10_KUN_Animation_Gafas.json";
// Importa el hook de audio personalizado.
import { useAudio } from "../audio/useAudio";

// --- DEFINICIÓN DE TIPOS ---
// Define la estructura de datos para un semestre.
type Semester = {
  title: string;
  subtitle: string;
  total: number;
  completed: number;
  color: "red-500" | "gray-500" | "green-500";
};

// --- DATOS SIMULADOS ---
// Array de objetos `Semester` que representan los semestres de una carrera.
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

// --- COMPONENTES REUTILIZABLES ---
// Componente para la barra de progreso.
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
  // Mapeo de colores para las clases de Tailwind CSS.
  const bgColors: Record<Semester["color"], string> = {
    "red-500": "bg-red-500",
    "gray-500": "bg-gray-500",
    "green-500": "bg-green-500",
  };
  return (
    <div className="w-full h-2 bg-indigo-200 rounded-full overflow-hidden">
      {/* Barra de progreso animada */}
      <div
        className={`h-full ${bgColors[color]} transition-all duration-500`}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
};

// Componente para una tarjeta de semestre.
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

// --- COMPONENTE PRINCIPAL ---
const Dashboard = () => {
  // Hook de audio para reproducir sonidos.
  const { play } = useAudio();
  // Estado para el seguimiento del paso del tutorial.
  const [tutorialStep, setTutorialStep] = useState(0);
  // Estado para detectar si el dispositivo es móvil.
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  // Estado para mostrar el mensaje final del tutorial.
  const [showFinalMessage, setShowFinalMessage] = useState(false);
  // Hook de navegación.
  const navigate = useNavigate();

  // Efecto para manejar el cambio de tamaño de la ventana y actualizar `isMobile`.
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Definición de los pasos del tutorial.
  const tutorialSteps = [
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
    {
      id: 2,
      text: "Esta es la sección donde se muestra tu escuela.",
      highlightId: "titulo-escuela",
      animation: Animation_Fallo,
      offset: { desktop: { top: 60, left: 0 }, mobile: { top: 60, left: 0 } },
    },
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

  // Función para calcular la posición de la ventana del tutorial.
  const getStepPosition = () => {
    const step = tutorialSteps[tutorialStep];
    // Obtiene el elemento a resaltar por su ID.
    const highlightEl = document.getElementById(step.highlightId ?? "");
    // Obtiene los offsets según el tipo de dispositivo.
    const offset = isMobile ? step.offset?.mobile : step.offset?.desktop;

    // Si no hay un elemento a resaltar, se centra la ventana del tutorial.
    if (!highlightEl && step.highlightId === null) {
      return { top: offset?.top ?? 100, left: window.innerWidth / 2 - 160 };
    }
    // Si hay un elemento, se calcula la posición relativa a este.
    if (highlightEl) {
      const rect = highlightEl.getBoundingClientRect();
      return {
        top: rect.top + window.scrollY + (offset?.top ?? -180),
        left:
          rect.left +
          window.scrollX +
          rect.width / 2 -
          160 +
          (offset?.left ?? 0),
      };
    }
    // Posición por defecto si falla el cálculo.
    return { top: 100, left: 100 };
  };

  // Handler para el botón de "Ir al menú principal".
  const handleStart = () => {
    navigate("/dashboard"); // Navega a la ruta del dashboard principal.
  };

  // Renderizado del componente.
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] text-white font-inter p-4 md:p-10 relative">
      {/* Header */}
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
            <h1 className="text-2xl font-bold">Laura Camila</h1>
            <p className="text-lg font-medium">Lopez Caro</p>
          </div>
        </div>
        <button className="text-indigo-100 p-1 rounded-sm hover:bg-indigo-200 hover:text-slate-950 transition">
          <FiMenu size={34} />
        </button>
      </header>

      {/* Título */}
      <h2 id="titulo-escuela" className="text-4xl font-semibold mb-22">
        Escuela de ingeniería
      </h2>

      {/* Panel superior */}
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

      {/* Semestres */}
      <div
        id="tarjetas-semestres"
        className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-8"
      >
        {semesters.map((semester, index) => (
          <SemesterCard key={index} semester={semester} />
        ))}
      </div>

      {/* Botón Finalizar */}
      {/* Se muestra solo si todos los pasos del tutorial han sido completados y no se ha mostrado el mensaje final. */}
      {tutorialStep >= tutorialSteps.length && !showFinalMessage && (
        <div className="flex justify-center mt-10">
          <button
            onMouseDown={() => play("ui.click", { volume: 1 })}
            onClick={() => {
              // Al hacer clic, se muestra el mensaje final.
              setShowFinalMessage(true);
            }}
            className="bg-green-600 hover:bg-green-700 text-white px-10 py-3 rounded-md text-xl font-semibold transition shadow"
          >
            Finalizar
          </button>
        </div>
      )}

      {/* Mensaje final */}
      {/* Se muestra solo si `showFinalMessage` es verdadero. */}
      {showFinalMessage && (
        <div className="fixed inset-0 bg-[#112233c4] z-50 flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.4 }}
            className="bg-white p-8 rounded-2xl shadow-xl text-center max-w-sm w-full"
          >
            <Lottie
              animationData={Animation_FelizUno}
              loop
              autoplay
              style={{ width: "300px", height: "300px" }}
            />
            <h2 className="text-2xl font-bold text-slate-800 mb-2">
              ¡Ya estás listo!
            </h2>
            <p className="text-slate-600 mb-6">
              Has completado el tutorial exitosamente.
            </p>
            <button
              onMouseDown={() => play("ui.click", { volume: 1 })}
              onClick={handleStart}
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg text-lg font-semibold transition shadow"
            >
              Ir al menú principal
            </button>
          </motion.div>
        </div>
      )}

      {/* Overlay y pasos del tutorial */}
      {/* Se muestran solo si el tutorial aún no ha terminado. */}
      {tutorialStep < tutorialSteps.length && (
        <>
          {/* Overlay oscuro para enfocar la atención. */}
          <div className="fixed inset-0 bg-[#00000033] z-40" />
          <AnimatePresence>
            {/* Resalta el elemento actual del tutorial. */}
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
            {/* Ventana del paso del tutorial. */}
            <motion.div
              key={tutorialStep}
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ duration: 0.4 }}
              style={{
                position: "absolute",
                ...getStepPosition(),
                maxWidth: "320px",
                zIndex: 50,
              }}
              className="bg-white text-black p-6 rounded-xl shadow-lg text-center"
            >
              <div className="flex items-center justify-center">
                <Lottie
                  animationData={currentStep.animation}
                  loop
                  autoplay
                  style={{ width: "200px", height: "200px" }}
                />
              </div>
              <motion.p className="text-lg font-medium mb-4">
                {currentStep.text}
              </motion.p>
              <motion.button
                onClick={() => {
                  play("ui.click", { volume: 0.9 });
                  setTutorialStep(tutorialStep + 1);
                }}
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg text-lg font-semibold transition shadow"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Continuar
              </motion.button>
            </motion.div>
          </AnimatePresence>
        </>
      )}
    </div>
  );
};

export default Dashboard;
