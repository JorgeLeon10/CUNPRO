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
// <--- AJUSTE REALIZADO: Se importa el video desde la carpeta de assets.
import tutorialVideo from "@/assets/Videos/Tutorial/interactivauno.mp4";

// --- TIPOS Y DATOS (sin cambios) ---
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

// --- COMPONENTE PRINCIPAL (refactorizado) ---
const TutorialIntro: React.FC = () => {
  const navigate = useNavigate();
  const { play } = useAudio();

  // --- Estados de la Lógica de la Pregunta (sin cambios) ---
  const [droppedItems, setDroppedItems] = useState<(OpcionTutorial | null)[]>(
    () => Array(opcionesTutorial.length).fill(null),
  );
  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);

  // --- Estados del Tutorial (NUEVA LÓGICA) ---
  const [tutorialPhase, setTutorialPhase] = useState<
    "video" | "prompt" | "interactive"
  >("video");
  const isComplete = droppedItems.every((item) => item !== null);

  // --- Lógica de Rive y otros hooks (sin cambios) ---
  const { RiveComponent } = useRive({
    src: barraTiempoRiv,
    stateMachines: "State Machine 1",
    autoplay: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
  });

  // Eliminado: isMobile state y useEffect asociado (no se usaba).

  // --- Lógica de Drag & Drop (sin cambios) ---
  const isInDropzone = useCallback(
    (id: string) => droppedItems.some((i) => i?.id === id),
    [droppedItems],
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
    e: React.DragEvent<HTMLDivElement>,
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
      prev.map((item) => (item?.id === itemIdToRemove ? null : item)),
    );
    play("ui.popup");
  };

  // --- Handlers para el Nuevo Flujo ---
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
    navigate("/tutorialpreg2");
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

        {/* Botón para avanzar (aparece al completar la actividad) */}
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

      {/* --- Lógica del Overlay y Pop-up del Tutorial --- */}
      <AnimatePresence>
        {tutorialPhase === "video" && (
          <motion.div
            key="video-view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 flex flex-col items-center justify-center p-4"
          >
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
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
                  // <--- AJUSTE REALIZADO: Se usa la variable importada del video.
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

        {tutorialPhase === "prompt" && (
          <motion.div
            key="prompt-view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1, transition: { delay: 0.2 } }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative bg-white text-black p-8 rounded-xl shadow-lg text-center w-full max-w-sm"
            >
              <div className="flex items-center justify-center -mt-20 mb-2">
                <Lottie
                  animationData={TutorialCursor}
                  loop
                  autoplay
                  style={{ width: 180, height: 180 }}
                />
              </div>
              <p className="text-lg font-semibold mb-1">¡Ahora inténtalo tú!</p>
              <p className="text-base font-medium text-gray-600 mb-6">
                Arrastra los conceptos a la secuencia.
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

export default TutorialIntro;
