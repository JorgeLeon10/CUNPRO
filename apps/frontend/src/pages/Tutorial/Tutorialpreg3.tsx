// src/pages/tutorial/Tutorialpreg3.tsx

// --- IMPORTACIONES ---
import React, { useState, useEffect, useRef } from "react";
import Lottie from "lottie-react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import Personaje from "../../assets/images/Personaje2.svg";
import { useRive, Layout, Fit, Alignment } from "@rive-app/react-canvas";
import barraTiempoRiv from "@/assets/Rive/barradetiempo.riv";
import IconRegistry from "@/components/Ui/IconRegistry";
import { useAudio } from "../audio/useAudio";
import Animation_Guino from "../../assets/Animations/08_KUN_Animation_Guino.json";
import tutorialVideo from "@/assets/Videos/Tutorial/preguntaContexto.mp4";

const RIVE_STATE_MACHINE = "State Machine 1";

// ============================================================================
// --- NUEVOS COMPONENTES MODULARES PARA EL PROMPT ---
// Componentes con el nuevo diseño para el modal de esta pregunta.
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

const TutorialPrompt3 = ({
  handleStartInteraction,
}: {
  handleStartInteraction: () => void;
}) => (
  <motion.div
    key="prompt-view-3"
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
      className="relative pt-20 pb-8 px-8 text-center w-full max-w-md rounded-3xl
                 bg-slate-900/60 border border-sky-300/20
                 shadow-2xl shadow-sky-500/10 overflow-visible"
    >
      <motion.div
        animate={{ opacity: [0, 0.6, 0] }}
        transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
        className="absolute inset-0 rounded-3xl border-2 border-sky-400/80 blur-lg pointer-events-none"
      />
      <div className="absolute -top-28 left-1/2 -translate-x-1/2 w-48 h-48 pointer-events-none">
        <Lottie
          animationData={Animation_Guino}
          loop
          autoPlay
          style={{ width: "100%", height: "100%" }}
        />
      </div>
      <div className="relative z-10">
        <h2 className="text-3xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-white to-slate-300 sm:text-4xl">
          ¡Ahora inténtalo tú!
        </h2>
        <p className="mt-4 text-base font-medium text-slate-400 leading-relaxed">
          Selecciona la opción que consideres correcta.
        </p>
        <div className="mt-10">
          <ActionButton onClick={handleStartInteraction}>Iniciar</ActionButton>
        </div>
      </div>
    </motion.div>
  </motion.div>
);

// ============================================================================
// --- COMPONENTE PRINCIPAL ---
// ============================================================================

const Tutorialpreg3: React.FC = () => {
  const [opcionSeleccionada, setOpcionSeleccionada] = useState<number | null>(
    null
  );
  const [mostrarMas, setMostrarMas] = useState(false);
  const navigate = useNavigate();
  const { play } = useAudio();
  const [tutorialPhase, setTutorialPhase] = useState<
    "video" | "prompt" | "interactive"
  >("video");

  // --- Lógica de Rive ---
  const { RiveComponent } = useRive({
    src: barraTiempoRiv,
    stateMachines: RIVE_STATE_MACHINE,
    autoplay: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
  });

  // --- Lógica del Tutorial ---
  const openedOnceRef = useRef(false);
  useEffect(() => {
    if (!openedOnceRef.current) {
      openedOnceRef.current = true;
      play("ui.modalOpen", { volume: 0.9 });
    }
  }, [play]);

  const opciones = [
    "Verificar si el informe considera tanto cobertura como calidad educativa.",
    "Aceptar los datos del concejo como válidos, ya que provienen de una fuente oficial.",
    "Considerar que más estudiantes matriculados siempre significa mejor educación.",
    "Confiar en la prensa como única fuente de información objetiva sobre educación.",
  ];

  // --- Handlers ---
  const handleShowPrompt = () => {
    play("ui.continue");
    setTutorialPhase("prompt");
  };

  const handleStartInteraction = () => {
    play("misc.transition1");
    setTutorialPhase("interactive");
  };

  const handleContinue = () => {
    play("ui.continue", { volume: 1 });
    navigate("/Tutorialpreg4");
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] font-inter overflow-hidden relative">
      <div
        className={
          tutorialPhase !== "interactive"
            ? "absolute inset-0 z-30"
            : "pointer-events-none"
        }
      />

      {/* --- UI de la Pregunta --- */}
      <div className="relative w-full font-inter flex flex-col p-4">
        <div
          id="barra-tiempo"
          className="w-full max-w-xl mx-auto h-8 mt-2 mb-6 md:mb-6 overflow-hidden"
        >
          <RiveComponent className="w-full h-full" />
        </div>
        <div
          id="contexto"
          className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-8"
        >
          <motion.img
            src={Personaje}
            alt="Personaje"
            className="w-24 md:w-28 drop-shadow-lg shrink-0"
          />
          <motion.div className="relative max-w-[720px] w-full bg-white/10 backdrop-blur-sm text-white font-medium p-4 md:p-5 rounded-2xl shadow-lg border border-white/10">
            <p className="text-center md:text-left text-pretty">
              Durante una sesión del concejo municipal, se presenta un informe
              que afirma que el nivel educativo ha mejorado. Sin embargo, un
              análisis independiente revela que aunque ha aumentado la
              cobertura, la calidad sigue siendo baja.
            </p>
            <div
              id="leer-mas"
              className="mt-4 flex justify-center md:justify-start w-full"
            >
              <button
                onClick={() => setMostrarMas(true)}
                className="bg-[#2234d6] text-white font-semibold px-5 py-2 rounded-full shadow-md hover:bg-[#4657f3] transition-colors text-sm"
              >
                Leer más contexto
              </button>
            </div>
          </motion.div>
        </div>
        <div
          id="pregunta"
          className="w-full items-center justify-center text-center py-8 md:py-12"
        >
          <h2 className="text-2xl md:text-3xl font-bold text-white text-balance">
            ¿Qué debe analizar un estudiante para evaluar correctamente el
            impacto de estas políticas educativas?
          </h2>
        </div>
        <div id="opciones" className="w-full">
          <div className="w-full max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-y-3 gap-x-4 p-6 md:p-10 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10 mb-5 justify-items-center">
            {opciones.map((opcion, index) => {
              const active = opcionSeleccionada === index;
              return (
                <motion.button
                  key={index}
                  onClick={() => setOpcionSeleccionada(index)}
                  className={`relative rounded-xl w-full md:w-[700px] max-w-full min-h-[96px] h-full px-10 py-4 text-left text-[15px] font-semibold border transition-all ${
                    active
                      ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white border-transparent"
                      : "bg-white/5 border-white/10 text-white hover:bg-white/10"
                  }`}
                >
                  <span className="relative z-10 block">{opcion}</span>
                  {active && (
                    <motion.div className="absolute top-3 right-3 w-6 h-6 bg-white/20 rounded-full flex items-center justify-center">
                      <IconRegistry
                        name="FaCheck"
                        className="text-white text-sm"
                      />
                    </motion.div>
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>
        {opcionSeleccionada !== null && tutorialPhase === "interactive" && (
          <div className="flex justify-center py-4">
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

      {/* --- Overlays del Tutorial --- */}
      <AnimatePresence>
        {tutorialPhase === "video" && (
          <motion.div
            key="video-view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 flex flex-col items-center justify-center p-4"
          >
            <div
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              onClick={handleShowPrompt}
            />
            <motion.div
              className="relative z-10 bg-white/10 p-4 md:p-6 rounded-2xl shadow-2xl w-full max-w-6xl text-center"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
            >
              <h2 className="text-xl md:text-2xl font-bold text-white mb-4">
                Mira cómo se hace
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
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Siguiente
              </motion.button>
            </motion.div>
          </motion.div>
        )}

        {/* ----> INICIO DEL CAMBIO <---- */}
        {tutorialPhase === "prompt" && (
          <TutorialPrompt3 handleStartInteraction={handleStartInteraction} />
        )}
        {/* ----> FIN DEL CAMBIO <---- */}
      </AnimatePresence>

      {/* Modal "Leer más" (sin cambios) */}
      <AnimatePresence>
        {mostrarMas && (
          <>
            <motion.div
              className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMostrarMas(false)}
            />
            <motion.div
              className="fixed z-50 left-1/2 top-1/2 w-[92%] max-w-2xl -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-white/10 bg-[#0f172a] p-6 text-white shadow-2xl"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
            >
              <h3 className="text-lg md:text-xl font-bold mb-4">
                Contexto Ampliado (Ejemplo)
              </h3>
              <p className="text-sm text-white/85">
                En economía, las cifras pueden ser interpretadas de distintas
                formas dependiendo de su contexto político, técnico y social...
              </p>
              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => setMostrarMas(false)}
                  className="rounded-lg bg-orange-500 px-5 py-2 text-sm font-semibold text-white hover:bg-orange-600"
                >
                  Entendido
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Tutorialpreg3;
