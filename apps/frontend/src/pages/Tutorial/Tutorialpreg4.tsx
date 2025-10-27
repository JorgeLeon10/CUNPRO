// src/pages/tutorial/Tutorialpreg4.tsx

// --- IMPORTACIONES ---
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Lottie from "lottie-react";
import { motion, AnimatePresence } from "framer-motion";
import Personaje from "@/assets/images/Personaje2.svg";
import { useRive, Layout, Fit, Alignment } from "@rive-app/react-canvas";
import barraTiempoRiv from "@/assets/Rive/barradetiempo.riv";
import IconRegistry from "@/components/Ui/IconRegistry";
import type { IconName } from "@/components/Ui/IconRegistry";
import tutorialVideo from "@/assets/Videos/Tutorial/interactivados.mp4";
import TutorialCursor from "@/assets/Animations/TutorialCursor.json";

// --- TIPOS Y CONSTANTES ---
type Opcion = {
  id: string;
  label: string;
  icon: IconName;
};

const RIVE_STATE_MACHINE = "State Machine 1";

// ============================================================================
// --- NUEVOS COMPONENTES MODULARES PARA EL PROMPT ---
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

// --- COMPONENTE MODIFICADO ---
const FloatingLottie = () => (
  <motion.div
    // 1. Estado inicial: invisible y más pequeño.
    initial={{ opacity: 0, scale: 0.8 }}
    // 2. Estado final: visible, tamaño normal, y comienza a flotar.
    animate={{
      opacity: 1,
      scale: 1,
      y: [-10, 10, -10], // Ciclo de flotación
      rotate: [-3, 3, -3], // Ciclo de rotación
    }}
    // 3. Transición: Se aplica un DELAY a la entrada y luego comienza el ciclo infinito.
    transition={{
      // Transición para la animación de ENTRADA (opacity y scale)
      // Se añade el delay de 0.2s para que coincida con el modal.
      opacity: { delay: 0.2, duration: 0.4 },
      scale: { delay: 0.2, type: "spring", stiffness: 100, damping: 15 },

      // Transición para las animaciones en BUCLE (y, rotate)
      // El delay aquí es mayor para que el ciclo comience DESPUÉS de la entrada.
      y: { delay: 0.7, repeat: Infinity, duration: 8, ease: "easeInOut" },
      rotate: { delay: 0.7, repeat: Infinity, duration: 8, ease: "easeInOut" },
    }}
    className="absolute -top-40 z-10"
  >
    <Lottie
      animationData={TutorialCursor}
      loop
      autoplay
      style={{ width: 200, height: 200 }}
    />
  </motion.div>
);
// --- FIN DE LA MODIFICACIÓN ---

const TutorialPrompt4 = ({
  handleStartInteraction,
}: {
  handleStartInteraction: () => void;
}) => (
  <motion.div
    key="prompt-view-4"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="fixed inset-0 z-50 flex items-center justify-center p-4"
  >
    <div className="absolute inset-0 bg-slate-900/50 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(56,189,248,0.2),rgba(255,255,255,0))] backdrop-blur-xl" />
    <div className="relative flex flex-col items-center">
      <FloatingLottie />
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{
          scale: 1,
          opacity: 1,
          y: 0,
          transition: {
            type: "spring",
            stiffness: 90,
            damping: 20,
            delay: 0.2, // El delay clave que debe coincidir.
          },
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
        <div className="relative z-10 pt-8">
          <h2 className="text-3xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-white to-slate-300 sm:text-4xl">
            ¡Ahora inténtalo tú!
          </h2>
          <p className="mt-4 text-base font-medium text-slate-400 leading-relaxed">
            Elimina las 3 opciones incorrectas y selecciona la correcta.
          </p>
          <div className="mt-10">
            <ActionButton onClick={handleStartInteraction}>
              Iniciar
            </ActionButton>
          </div>
        </div>
      </motion.div>
    </div>
  </motion.div>
);

// ============================================================================
// --- COMPONENTE PRINCIPAL (sin cambios) ---
// ============================================================================

const Tutorialpreg4: React.FC = () => {
  const navigate = useNavigate();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [eliminatedIds, setEliminatedIds] = useState<string[]>([]);
  const [isComplete, setIsComplete] = useState(false);
  const MAX_ELIMINATED = 3;
  const [tutorialPhase, setTutorialPhase] = useState<
    "video" | "prompt" | "interactive"
  >("video");

  const enunciado =
    "Un país muestra un alto crecimiento del PIB, pero la inflación también está subiendo. ¿Qué indicador deberías analizar para entender el poder adquisitivo de la gente?";
  const contexto =
    "Analiza los siguientes indicadores macroeconómicos. Elimina los tres que no se relacionan directamente con el costo de vida y selecciona el más relevante.";
  const opciones: Opcion[] = [
    { id: "1", label: "Crecimiento del PIB", icon: "FaFileInvoiceDollar" },
    { id: "2", label: "Tasa de Desempleo", icon: "FaBoxOpen" },
    {
      id: "3",
      label: "Índice de Precios al Consumidor (IPC)",
      icon: "FaShoppingCart",
    },
    { id: "4", label: "Balanza Comercial", icon: "FaExchangeAlt" },
  ];

  const { RiveComponent } = useRive({
    src: barraTiempoRiv,
    stateMachines: RIVE_STATE_MACHINE,
    autoplay: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
  });

  const handleSelect = (id: string) => {
    if (eliminatedIds.includes(id)) {
      setEliminatedIds((prev) => prev.filter((elimId) => elimId !== id));
    }
    setSelectedId(id);
  };

  const handleEliminate = (id: string) => {
    if (selectedId === id) setSelectedId(null);
    if (eliminatedIds.length < MAX_ELIMINATED && !eliminatedIds.includes(id)) {
      setEliminatedIds((prev) => [...prev, id]);
    }
  };

  useEffect(() => {
    const isQuestionComplete =
      selectedId !== null && eliminatedIds.length === MAX_ELIMINATED;
    setIsComplete(isQuestionComplete);
  }, [selectedId, eliminatedIds]);

  const handleShowPrompt = () => setTutorialPhase("prompt");
  const handleStartInteraction = () => setTutorialPhase("interactive");
  const handleContinue = () => navigate("/Tutorialpreg5");

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] flex items-center justify-center p-4">
      <div
        className={
          tutorialPhase !== "interactive"
            ? "absolute inset-0 z-40"
            : "pointer-events-none"
        }
      />
      <AnimatePresence>
        {tutorialPhase === "video" && (
          <motion.div
            key="video-view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4 bg-black/50 backdrop-blur-lg"
          >
            <motion.div
              className="relative bg-white/10 p-4 md:p-6 rounded-2xl shadow-2xl w-full max-w-6xl text-center"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
            >
              <h2 className="text-xl md:text-2xl font-bold text-white mb-4">
                Mira cómo funciona este tipo de pregunta
              </h2>
              <div className="aspect-video w-full bg-black rounded-lg overflow-hidden border border-white/20">
                <video
                  src={tutorialVideo}
                  className="w-full h-full object-cover"
                  autoPlay
                  muted
                  loop
                  playsInline
                />
              </div>
              <motion.button
                onClick={handleShowPrompt}
                className="mt-6 bg-green-600 hover:bg-green-700 text-white px-8 py-2 rounded-lg text-base font-semibold transition shadow-lg"
              >
                Siguiente
              </motion.button>
            </motion.div>
          </motion.div>
        )}

        {tutorialPhase === "prompt" && (
          <TutorialPrompt4 handleStartInteraction={handleStartInteraction} />
        )}
      </AnimatePresence>

      <div className="w-full max-w-7xl mx-auto flex flex-col text-white font-inter">
        <motion.div
          className="w-full flex flex-col items-center gap-6 mb-6"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="w-full max-w-2xl h-4 md:h-6">
            <RiveComponent />
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <img
              src={Personaje}
              alt="Personaje"
              className="w-20 md:w-24 order-1 sm:order-none"
            />
            <div className="relative bg-white/10 text-white p-4 rounded-lg max-w-md text-center sm:text-left font-semibold text-balance">
              <div
                className="absolute top-0 sm:top-1/2 left-1/2 sm:left-0 -translate-x-1/2 sm:-translate-x-1/2 -translate-y-1/2 sm:-translate-y-1/2 w-5 h-5 bg-white/10 transform rotate-45"
                style={{ clipPath: "polygon(0 0, 100% 100%, 0 100%)" }}
              />
              {enunciado}
            </div>
          </div>
        </motion.div>
        <motion.div
          className="w-full bg-slate-900/50 border border-white/10 text-white/90 p-5 rounded-lg mb-8 text-center text-pretty"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <p>{contexto}</p>
        </motion.div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {opciones.map((op, i) => {
            const isSelected = selectedId === op.id;
            const isEliminated = eliminatedIds.includes(op.id);
            const isDisabled =
              !isSelected &&
              !isEliminated &&
              eliminatedIds.length >= MAX_ELIMINATED;
            return (
              <motion.div
                key={op.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.5 + i * 0.1 }}
                className="flex flex-col"
              >
                <motion.div
                  animate={{
                    opacity: isEliminated ? 0.4 : 1,
                    scale: isEliminated ? 0.95 : 1,
                  }}
                  transition={{ duration: 0.3 }}
                  className={`relative bg-slate-900/50 rounded-2xl p-5 flex flex-col items-center justify-between border-2 h-full transition-colors ${
                    isSelected ? "border-green-500" : "border-transparent"
                  }`}
                >
                  <div className="text-center w-full flex-grow">
                    <p className="text-white font-semibold mb-4 flex items-center justify-center text-balance min-h-[4rem]">
                      {op.label}
                    </p>
                    <div className="bg-white/10 w-32 h-32 rounded-lg flex items-center justify-center mb-4 mx-auto">
                      <IconRegistry
                        name={op.icon}
                        className="text-7xl text-white"
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-center gap-4 w-full mt-auto">
                    <motion.button
                      onClick={() => handleSelect(op.id)}
                      className={`w-14 h-14 rounded-full flex items-center justify-center border-2 transition-all ${
                        isSelected
                          ? "bg-green-500 border-green-400"
                          : "bg-white/10 border-white/20 hover:bg-green-500/50"
                      }`}
                      whileTap={{ scale: 0.9 }}
                    >
                      <IconRegistry
                        name="FaCheck"
                        className="text-2xl text-white"
                      />
                    </motion.button>
                    <motion.button
                      onClick={() => handleEliminate(op.id)}
                      disabled={isDisabled}
                      className={`w-14 h-14 rounded-full flex items-center justify-center border-2 transition-all ${
                        isEliminated
                          ? "bg-red-500 border-red-400"
                          : "bg-white/10 border-white/20 hover:bg-red-500/50 disabled:opacity-30 disabled:hover:bg-white/10"
                      }`}
                      whileTap={{ scale: 0.9 }}
                    >
                      <IconRegistry
                        name="FaTimes"
                        className="text-2xl text-white"
                      />
                    </motion.button>
                  </div>
                </motion.div>
              </motion.div>
            );
          })}
        </div>
        {isComplete && tutorialPhase === "interactive" && (
          <div className="flex justify-center mt-8">
            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={handleContinue}
              className="bg-green-600 text-white text-xl font-bold px-12 py-3 rounded-lg hover:bg-green-700 transition"
            >
              ¡Entendido, continuar!
            </motion.button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Tutorialpreg4;
