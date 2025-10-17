// src/pages/tu-ruta/Tutorialpreg2.tsx

// --- IMPORTACIONES ---
import React, { useState } from "react";
import Lottie from "lottie-react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import Personaje from "../../assets/images/Personaje2.svg";
import { useRive, Layout, Fit, Alignment } from "@rive-app/react-canvas";
import barraTiempoRiv from "@/assets/Rive/barradetiempo.riv";
import IconRegistry from "@/components/Ui/IconRegistry";
import { useAudio } from "../audio/useAudio";
import TutorialLista from "../../assets/Animations/TutorialLista.json";

const RIVE_STATE_MACHINE = "State Machine 1";

// ============================================================================
// --- NUEVOS COMPONENTES MODULARES PARA EL PROMPT ---
// Componentes reutilizables y con el nuevo diseño para el modal de esta pregunta.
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

const TutorialPrompt2 = ({
  handleStartInteraction,
}: {
  handleStartInteraction: () => void;
}) => (
  <motion.div
    key="prompt-view-2"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="fixed inset-0 z-50 flex items-center justify-center p-4"
  >
    {/* Fondo Aurora UI mejorado */}
    <div className="absolute inset-0 bg-slate-900/50 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(56,189,248,0.2),rgba(255,255,255,0))] backdrop-blur-xl" />

    {/* Modal de Cristal */}
    <motion.div
      initial={{ scale: 0.95, opacity: 0, y: 20 }}
      animate={{
        scale: 1,
        opacity: 1,
        y: 0,
        transition: { type: "spring", stiffness: 90, damping: 20, delay: 0.2 },
      }}
      exit={{ scale: 0.95, opacity: 0, y: 20 }}
      // 'overflow-visible' permite que la animación Lottie "salga" del contenedor
      className="relative pt-20 pb-8 px-8 text-center w-full max-w-md rounded-3xl
                 bg-slate-900/60 border border-sky-300/20
                 shadow-2xl shadow-sky-500/10 overflow-visible"
    >
      {/* Borde brillante animado */}
      <motion.div
        animate={{ opacity: [0, 0.6, 0] }}
        transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
        className="absolute inset-0 rounded-3xl border-2 border-sky-400/80 blur-lg pointer-events-none"
      />

      {/* Animación Lottie posicionada arriba del modal */}
      <div className="absolute -top-28 left-1/2 -translate-x-1/2 w-48 h-48 pointer-events-none">
        <Lottie
          animationData={TutorialLista}
          loop
          autoPlay
          style={{ width: "100%", height: "100%" }}
        />
      </div>

      {/* Contenido del Modal */}
      <div className="relative z-10">
        <h2 className="text-3xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-white to-slate-300 sm:text-4xl">
          ¡Inténtalo tú!
        </h2>
        <p className="mt-4 text-base font-medium text-slate-400 leading-relaxed">
          Selecciona la opción que consideres correcta y haz clic en continuar.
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

const Tutorialpreg2: React.FC = () => {
  const [opcionSeleccionada, setOpcionSeleccionada] = useState<string | null>(
    null
  );
  const navigate = useNavigate();
  const { play } = useAudio();
  const [tutorialPhase, setTutorialPhase] = useState<
    "video" | "prompt" | "interactive"
  >("prompt");

  // --- Lógica de Rive ---
  const { RiveComponent } = useRive({
    src: barraTiempoRiv,
    stateMachines: RIVE_STATE_MACHINE,
    autoplay: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
  });

  // --- Contenido de la Pregunta ---
  const opciones = [
    "La interpretación crítica de los datos, considerando qué variables se incluyen y cuáles se omiten.",
    "Confiar en cifras oficiales puede ser válido si se reconoce su origen y el método utilizado para su cálculo.",
    "Los datos deben ser analizados como parte de una construcción técnica que puede estar integrada a discursos políticos.",
    "El desempleo puede ser percibido como menos prioritario cuando hay crecimiento sostenido del producto interno bruto.",
  ];

  // --- Handlers ---
  const handleStartInteraction = () => {
    play("misc.transition1");
    setTutorialPhase("interactive");
  };

  const handleContinue = () => {
    play("ui.continue");
    navigate("/tutorialpreg3");
  };

  // Renderizado del componente.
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
        {/* Barra de Tiempo (Rive) */}
        <div
          id="barra-tiempo-tutorial"
          className="w-full max-w-xl mx-auto h-8 mt-2 mb-6 md:mb-6 overflow-hidden"
        >
          <RiveComponent className="w-full h-full" />
        </div>

        {/* Sección de Contexto */}
        <div
          id="contexto-tutorial"
          className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-8"
        >
          <motion.img
            src={Personaje}
            alt="Personaje"
            className="w-24 md:w-28 drop-shadow-lg shrink-0"
          />
          <motion.div className="relative max-w-[720px] w-full bg-white/10 backdrop-blur-sm text-white font-medium p-4 md:p-5 rounded-2xl shadow-lg border border-white/10">
            <p className="text-center md:text-left text-pretty">
              Durante una campaña electoral, un candidato afirma que el
              desempleo ha bajado al 6%. Días después, un informe independiente
              muestra un aumento en el empleo informal.
            </p>
          </motion.div>
        </div>

        {/* Sección de Pregunta */}
        <div
          id="pregunta-tutorial"
          className="w-full items-center justify-center text-center py-8 md:py-12"
        >
          <h2 className="text-2xl md:text-3xl font-bold text-white text-balance">
            ¿Qué debe tener en cuenta un estudiante de economía ante esta
            situación?
          </h2>
        </div>

        {/* Sección de Opciones */}
        <div id="opciones-tutorial" className="w-full">
          <div className="w-full max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-y-3 md:gap-y-3 gap-x-3 md:gap-x-4 p-6 md:p-10 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10 mb-5 justify-items-center">
            {opciones.map((op, i) => {
              const active = opcionSeleccionada === op;
              return (
                <motion.button
                  key={i}
                  onClick={() => setOpcionSeleccionada(op)}
                  className={`relative rounded-xl w-full md:w-[700px] max-w-full min-h-[96px] md:min-h-[104px] h-full px-10 py-4 md:py-5 text-left text-[15px] leading-snug font-semibold border transition-all duration-300 overflow-hidden min-w-0 break-words text-pretty ${
                    active
                      ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white border-transparent shadow-lg shadow-orange-500/30"
                      : "bg-white/5 border-white/10 text-white hover:bg-white/10"
                  }`}
                >
                  <span className="relative z-10 block">{op}</span>
                  <AnimatePresence>
                    {active && (
                      <motion.div className="absolute top-3 right-3 w-6 h-6 bg-white/20 rounded-full flex items-center justify-center">
                        <IconRegistry
                          name="FaCheck"
                          className="text-white text-sm"
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.button>
              );
            })}
          </div>
        </div>

        {opcionSeleccionada && tutorialPhase === "interactive" && (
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

      {/* --- Overlay y Pop-up del Tutorial --- */}
      <AnimatePresence>
        {/* ----> INICIO DEL CAMBIO <---- */}
        {/* El código antiguo del modal fue reemplazado por este componente único. */}
        {tutorialPhase === "prompt" && (
          <TutorialPrompt2 handleStartInteraction={handleStartInteraction} />
        )}
        {/* ----> FIN DEL CAMBIO <---- */}
      </AnimatePresence>
    </div>
  );
};

export default Tutorialpreg2;
