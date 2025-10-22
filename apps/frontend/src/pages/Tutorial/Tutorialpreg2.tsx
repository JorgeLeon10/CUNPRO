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
// La importación del video se puede dejar, no afecta el rendimiento si no se usa.
// import tutorialVideo from "@/assets/Videos/Tutorial/preguntaOpcionMultiple.mp4";

const RIVE_STATE_MACHINE = "State Machine 1";

// --- COMPONENTE PRINCIPAL ---
const Tutorialpreg2: React.FC = () => {
  const [opcionSeleccionada, setOpcionSeleccionada] = useState<string | null>(
    null,
  );
  const navigate = useNavigate();
  const { play } = useAudio();

  // <--- AJUSTE REALIZADO: Se inicia en 'prompt' para saltar la fase de video comentada.
  const [tutorialPhase, setTutorialPhase] = useState<
    "video" | "prompt" | "interactive"
  >("prompt");

  // --- Lógica de Rive (sin cambios) ---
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
        {/* --- SECCIÓN DE VIDEO COMENTADA --- */}
        {/* Para reactivar, borra los comentarios de este bloque y cambia el estado inicial de 'tutorialPhase' a "video". */}
        {/* {tutorialPhase === "video" && (
          <motion.div
            key="video-view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 flex flex-col items-center justify-center p-4"
          >
            <div
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
              onClick={handleShowPrompt}
            />
            <motion.div
              className="relative z-10 bg-white/10 p-4 md:p-6 rounded-2xl shadow-2xl w-full max-w-3xl text-center"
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
        )} */}

        {tutorialPhase === "prompt" && (
          <motion.div
            key="prompt-view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
              onClick={handleStartInteraction}
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1, transition: { delay: 0.2 } }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative bg-white text-black p-8 rounded-xl shadow-lg text-center w-full max-w-sm"
            >
              <div className="flex items-center justify-center -mt-20 mb-2">
                <Lottie
                  animationData={TutorialLista}
                  loop
                  autoPlay
                  style={{ width: 180, height: 180 }}
                />
              </div>
              <p className="text-lg font-semibold mb-1">¡Inténtalo tú!</p>
              <p className="text-base font-medium text-gray-600 mb-6">
                Selecciona la opción que consideres correcta y da clic en
                continuar.
              </p>
              <motion.button
                onClick={handleStartInteraction}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-2 rounded-lg text-base font-semibold transition shadow"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Iniciar
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Tutorialpreg2;
