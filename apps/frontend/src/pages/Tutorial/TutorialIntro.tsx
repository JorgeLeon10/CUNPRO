// src/pages/tutorial/TutorialIntro.tsx

// --- IMPORTACIONES ---
import React, { useCallback, useState } from "react";
import Lottie from "lottie-react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useRive, Layout, Fit, Alignment } from "@rive-app/react-canvas";
import barraTiempoRiv from "@/assets/Rive/barradetiempo.riv";
import IconRegistry from "@/components/Ui/IconRegistry";
import TutorialCursor from "../../assets/Animations/TutorialCursor.json";
import { useAudio } from "../audio/useAudio";
import tutorialVideo from "@/assets/Videos/Tutorial/interactivauno.mp4";

// --- TIPOS Y DATOS ---
import type { IconName } from "@/components/Ui/IconRegistry";

type OpcionTutorial = {
  id: string;
  label: string;
  icon: IconName;
};

const opcionesTutorial: OpcionTutorial[] = [
  { id: "produccion", label: "Producción", icon: "MdPrecisionManufacturing" },
  { id: "distribucion", label: "Distribución", icon: "FaTruck" },
  { id: "consumo", label: "Consumo", icon: "FaShoppingCart" },
];

// ============================================================================
// --- NUEVOS COMPONENTES MODULARES PARA EL PROMPT ---
// Estos componentes encapsulan el nuevo diseño del pop-up del tutorial.
// ============================================================================

const FloatingLottie = () => (
  <motion.div
    animate={{ y: [-10, 10, -10], scale: [1, 1.05, 1], rotate: [-3, 3, -3] }}
    transition={{ repeat: Infinity, duration: 8, ease: "easeInOut" }}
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

const ContentModal = ({ children }: { children: React.ReactNode }) => (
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
    <div className="relative z-10">{children}</div>
  </motion.div>
);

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

const PromptView = ({
  handleStartInteraction,
}: {
  handleStartInteraction: () => void;
}) => (
  <motion.div
    key="prompt-view"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="fixed inset-0 z-50 flex items-center justify-center p-4"
  >
    <div className="absolute inset-0 bg-slate-900/50 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(56,189,248,0.2),rgba(255,255,255,0))] backdrop-blur-xl" />
    <div className="relative flex flex-col items-center">
      <FloatingLottie />
      <ContentModal>
        <h2 className="text-3xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-white to-slate-300 sm:text-4xl">
          ¡Ahora inténtalo tú!
        </h2>
        <p className="mt-4 text-base font-medium text-slate-400 leading-relaxed">
          Arrastra los conceptos a la secuencia correcta para continuar.
        </p>
        <div className="mt-10">
          <ActionButton onClick={handleStartInteraction}>Empezar</ActionButton>
        </div>
      </ContentModal>
    </div>
  </motion.div>
);

// ============================================================================
// --- COMPONENTE PRINCIPAL ---
// ============================================================================

const TutorialIntro: React.FC = () => {
  const navigate = useNavigate();
  const { play } = useAudio();

  // --- Estados de la Lógica de la Pregunta ---
  const [droppedItems, setDroppedItems] = useState<(OpcionTutorial | null)[]>(
    () => Array(opcionesTutorial.length).fill(null)
  );
  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);

  // --- Estados del Tutorial ---
  const [tutorialPhase, setTutorialPhase] = useState<
    "video" | "prompt" | "interactive"
  >("video");
  const isComplete = droppedItems.every((item) => item !== null);

  // --- Lógica de Rive ---
  const { RiveComponent } = useRive({
    src: barraTiempoRiv,
    stateMachines: "State Machine 1",
    autoplay: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
  });

  // --- Lógica de Drag & Drop ---
  const isInDropzone = useCallback(
    (id: string) => droppedItems.some((i) => i?.id === id),
    [droppedItems]
  );
  const handleDragStart = (e: React.DragEvent<HTMLElement>, itemId: string) => {
    e.dataTransfer.setData("item", itemId);
    setDraggedItemId(itemId);
    play("feedback.select");
  };
  const handleDragEnd = () => setDraggedItemId(null);
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) =>
    e.preventDefault();
  const handleDrop = (
    slotIndex: number,
    e: React.DragEvent<HTMLDivElement>
  ) => {
    e.preventDefault();
    const itemId = e.dataTransfer.getData("item");
    if (!itemId) return;
    const itemData = opcionesTutorial.find((i) => i.id === itemId);
    if (!itemData) return;
    const newDroppedItems = [...droppedItems];
    const oldIndex = newDroppedItems.findIndex((d) => d?.id === itemId);
    if (oldIndex > -1) {
      [newDroppedItems[oldIndex], newDroppedItems[slotIndex]] = [
        newDroppedItems[slotIndex],
        newDroppedItems[oldIndex],
      ];
    } else {
      newDroppedItems[slotIndex] = itemData;
    }
    setDroppedItems(newDroppedItems);
    setDraggedItemId(null);
    play("feedback.drop");
  };
  const handleRemove = (itemIdToRemove: string) => {
    setDroppedItems((prev) =>
      prev.map((item) => (item?.id === itemIdToRemove ? null : item))
    );
    play("ui.popup");
  };

  // --- Handlers para el Flujo del Tutorial ---
  const handleShowPrompt = () => {
    play("ui.continue");
    setTutorialPhase("prompt");
  };

  const handleStartInteraction = () => {
    play("misc.transition1");
    setTutorialPhase("interactive");
  };

  const handleContinue = () => {
    play("ui.continue");
    navigate("/tutorialpreg3");
  };

  // --- Renderizado del Componente ---
  return (
    <div className="relative min-h-screen bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f]">
      {/* Capa que deshabilita la interacción durante las fases de 'video' y 'prompt'. */}
      <div
        className={
          tutorialPhase !== "interactive"
            ? "absolute inset-0 z-30"
            : "pointer-events-none"
        }
      />

      {/* --- UI de la Pregunta Interactiva --- */}
      <div className="w-full max-w-5xl mx-auto flex flex-col items-center justify-start py-6 px-4 text-white">
        {/* Sección de Título y Barra de Tiempo */}
        <div id="barra-tiempo-tutorial" className="w-full text-center mb-8">
          <h1 className="text-2xl md:text-3xl font-bold leading-tight">
            Tutorial Interactivo
          </h1>
          <p className="text-base md:text-lg font-medium text-white/90 mt-2 leading-snug">
            Aprende a resolver esta pregunta
          </p>
          <div className="w-full max-w-2xl mx-auto mt-6 h-8">
            <RiveComponent />
          </div>
        </div>

        {/* Zona de Slots */}
        <div
          id="zona-slots-tutorial"
          className="flex flex-col md:flex-row items-center justify-center gap-0 mb-12"
        >
          {Array.from({ length: opcionesTutorial.length }).map((_, idx) => {
            const item = droppedItems[idx];
            return (
              <React.Fragment key={`slot-wrapper-${idx}`}>
                <div
                  onDrop={(e) => handleDrop(idx, e)}
                  onDragOver={handleDragOver}
                  className={`w-32 h-32 md:w-36 md:h-36 lg:w-40 lg:h-40 bg-white/5 rounded-full flex items-center justify-center border-2 border-dashed transition-all duration-300 ${
                    draggedItemId && !item
                      ? "border-blue-500 bg-blue-500/10 scale-105"
                      : "border-white/20"
                  }`}
                >
                  {item && (
                    <div
                      draggable
                      onDragStart={(e) => handleDragStart(e, item.id)}
                      onDragEnd={handleDragEnd}
                      onClick={() => handleRemove(item.id)}
                      title="Clic para quitar"
                      className="w-28 h-28 md:w-32 md:h-32 lg:w-36 lg:h-36 bg-white rounded-full flex flex-col items-center justify-center text-center p-2 shadow-lg cursor-pointer transition-transform hover:scale-105"
                    >
                      <IconRegistry
                        name={item.icon}
                        className="text-4xl lg:text-5xl text-indigo-900"
                      />
                      <span className="text-xs md:text-sm font-bold text-indigo-900 mt-2 px-1">
                        {item.label}
                      </span>
                    </div>
                  )}
                </div>
                {idx < opcionesTutorial.length - 1 && (
                  <div className="w-1 h-8 md:w-8 md:h-1 lg:w-16 bg-white/20" />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Paleta de Opciones */}
        <div
          id="paleta-opciones-tutorial"
          className="w-full max-w-3xl bg-black/20 p-4 md:p-6 rounded-2xl"
        >
          <p className="text-center text-white/80 mb-4 font-semibold">
            Arrastra los conceptos a la secuencia
          </p>
          <div className="flex flex-wrap justify-center items-center gap-4 md:gap-6">
            {opcionesTutorial
              .filter((op) => !isInDropzone(op.id))
              .map((op) => (
                <div
                  key={op.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, op.id)}
                  onDragEnd={handleDragEnd}
                  className="flex flex-col items-center justify-center text-center p-2 w-28 h-28 md:w-32 md:h-32 bg-indigo-900 rounded-xl cursor-grab active:cursor-grabbing transition-all hover:scale-105 hover:bg-indigo-800"
                >
                  <IconRegistry
                    name={op.icon}
                    className="text-3xl md:text-4xl text-white"
                  />
                  <span className="text-xs md:text-sm font-semibold text-white mt-2">
                    {op.label}
                  </span>
                </div>
              ))}
          </div>
        </div>

        {/* Botón para avanzar */}
        {isComplete && tutorialPhase === "interactive" && (
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={handleContinue}
            className="mt-10 bg-green-600 hover:bg-green-700 text-white text-lg font-medium px-10 py-3 rounded-lg shadow-md transition"
          >
            ¡Entendido, continuar!
          </motion.button>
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
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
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
        {/* El código antiguo fue reemplazado por este componente único. */}
        {tutorialPhase === "prompt" && (
          <PromptView handleStartInteraction={handleStartInteraction} />
        )}
        {/* ----> FIN DEL CAMBIO <---- */}
      </AnimatePresence>
    </div>
  );
};

export default TutorialIntro;
