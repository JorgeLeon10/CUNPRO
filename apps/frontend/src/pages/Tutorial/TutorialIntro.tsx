// src/pages/tutorial/TutorialIntro.tsx
// --- IMPORTACIONES ---
import React, { useCallback, useEffect, useMemo, useState } from "react";
import Lottie from "lottie-react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
// Eliminado Rive para usar Lottie .json en la barra
import IconRegistry from "@/components/Ui/IconRegistry";
import TutorialCursor from "../../assets/Animations/TutorialCursor.json";
import animationData from "@/assets/Animations/mascota_cun_mover.json";
import { useAudio } from "../audio/useAudio";
import tutorialVideo from "@/assets/Videos/Tutorial/interactivauno.mp4";
// Barra de tiempo en Lottie (.json). Cambia la ruta/nombre si tu asset difiere
import barraTiempoJson from "../../assets/Animations/BarraTiempoNew.json";

// --- TIPOS Y DATOS ---
import type { IconName } from "@/components/Ui/IconRegistry";

type OpcionTutorial = {
  id: string;
  label: string;
  icon: IconName;
};

// Opciones visibles en la paleta (coinciden con el copy de la captura)
const opcionesTutorial: OpcionTutorial[] = [
  {
    id: "organizacion",
    label: "Organización",
    icon: "MdPrecisionManufacturing",
  },
  { id: "control", label: "Control", icon: "FaSearch" },
  { id: "direccion", label: "Dirección", icon: "FaExchangeAlt" },
  { id: "planeacion", label: "Planeación", icon: "FaClipboardList" },
];

// ============================================================================
// --- COMPONENTES MODULARES ---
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
    className="relative p-8 text-center w-full max-w-md rounded-3xl bg-slate-900/60 border border-sky-300/20 shadow-2xl shadow-sky-500/10"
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

  // Estados de la pregunta
  const [droppedItems, setDroppedItems] = useState<(OpcionTutorial | null)[]>(
    () => Array(opcionesTutorial.length).fill(null)
  );
  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);

  // Estados del tutorial
  const [tutorialPhase, setTutorialPhase] = useState<
    "video" | "prompt" | "interactive"
  >("video");
  const isComplete = droppedItems.every((item) => item !== null);

  // Temporizador header
  const [secondsLeft, setSecondsLeft] = useState(85);
  useEffect(() => {
    if (tutorialPhase !== "interactive") return;
    const id = setInterval(
      () => setSecondsLeft((s) => (s > 0 ? s - 1 : 0)),
      1000
    );
    return () => clearInterval(id);
  }, [tutorialPhase]);
  const timeLabel = useMemo(() => {
    const m = Math.floor(secondsLeft / 60)
      .toString()
      .padStart(2, "0");
    const s = (secondsLeft % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  }, [secondsLeft]);

  // Drag & Drop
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
    const next = [...droppedItems];
    const oldIdx = next.findIndex((d) => d?.id === itemId);
    if (oldIdx > -1) {
      [next[oldIdx], next[slotIndex]] = [next[slotIndex], next[oldIdx]];
    } else {
      next[slotIndex] = itemData;
    }
    setDroppedItems(next);
    setDraggedItemId(null);
    play("feedback.drop");
  };
  const handleRemove = (idToRemove: string) => {
    setDroppedItems((prev) =>
      prev.map((it) => (it?.id === idToRemove ? null : it))
    );
    play("ui.popup");
  };
  const handleQuickPlace = useCallback(
    (itemId: string) => {
      if (isInDropzone(itemId)) return;
      const firstEmpty = droppedItems.findIndex((i) => i === null);
      if (firstEmpty === -1) return;
      const itemData = opcionesTutorial.find((i) => i.id === itemId);
      if (!itemData) return;
      setDroppedItems((prev) => {
        const n = [...prev];
        n[firstEmpty] = itemData;
        return n;
      });
      play("feedback.drop");
    },
    [droppedItems, isInDropzone, play]
  );

  // Flujo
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
    navigate("/tutorialpreg4");
  };

  const filledCount = droppedItems.filter(Boolean).length;
  const totalSlots = opcionesTutorial.length;

  const SlotCircle: React.FC<{ idx: number; item: OpcionTutorial | null }> = ({
    idx,
    item,
  }) => {
    const isDraggingOver = !!draggedItemId && !item;
    return (
      <div className="relative flex items-center justify-center">
        <div
          onDrop={(e) => handleDrop(idx, e)}
          onDragOver={handleDragOver}
          className={
            `relative z-[1] w-32 h-32 md:w-36 md:h-36 lg:w-40 lg:h-40 flex items-center justify-center rounded-full transition-all duration-300 ` +
            (!item
              ? `border-2 border-dashed ${
                  isDraggingOver
                    ? "border-sky-400 bg-sky-400/10 scale-105"
                    : "border-white/25 bg-white/5"
                }`
              : "bg-white shadow-xl")
          }
          role="button"
          aria-label={`Soltar en el espacio ${idx + 1}`}
          tabIndex={0}
        >
          {!item && (
            <div className="w-[85%] h-[85%] opacity-50 pointer-events-none">
              <Lottie animationData={animationData} loop autoplay />
            </div>
          )}
          {item && (
            <div
              draggable
              onDragStart={(e) => handleDragStart(e, item.id)}
              onDragEnd={handleDragEnd}
              onClick={() => handleRemove(item.id)}
              title="Clic para quitar"
              className="w-28 h-28 md:w-32 md:h-32 lg:w-36 lg:h-36 bg-white rounded-full flex flex-col items-center justify-center text-center p-2 cursor-pointer transition-transform hover:scale-105"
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
      </div>
    );
  };

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] text-white select-none">
      {/* Bloqueo de clics durante video/prompt */}
      <div
        className={
          tutorialPhase !== "interactive"
            ? "absolute inset-0 z-30"
            : "pointer-events-none"
        }
      />

      {/* HEADER unificado */}
      <header className="w-full px-5 md:px-10 pt-6">
        {/* Fila superior */}
        <div className="mx-auto max-w-6xl grid grid-cols-2 items-center gap-4">
          <div className="text-sm md:text-base text-white/80">
            Fundamentos de Mercadeo
          </div>
          <div className="flex items-center justify-end gap-2 text-xs md:text-sm text-white/80">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400" />
            <span>RACHA 1</span>
          </div>
        </div>

        {/* Fila inferior: barra + cronómetro; etiqueta DEBAJO de la animación */}
        <div className="mx-auto max-w-6xl mt-3 flex items-center gap-4">
          <div className="flex-1">
            <Lottie
              animationData={barraTiempoJson}
              loop
              autoplay
              style={{ width: "100%", height: 64 }}
            />
            {/* Etiqueta debajo de la barra */}
            <div className="mt-1 w-full flex items-center justify-center">
              <span className="text-xs md:text-sm text-white/90">
                Pregunta 1 / 6
              </span>
            </div>
          </div>
          <div className="shrink-0 font-semibold text-white text-sm md:text-base tabular-nums">
            {timeLabel}
          </div>
        </div>
      </header>

      {/* CONTENIDO */}
      <main className="w-full max-w-6xl mx-auto flex flex-col items-center justify-start py-8 px-4">
        {/* Enunciado */}
        <section className="text-center max-w-4xl">
          <h1 className="text-xl md:text-2xl font-bold leading-tight">
            Una tienda de ropa va a reorganizar su equipo y necesita estructurar
            las funciones por áreas (ventas, inventario, atención al cliente).
          </h1>
          <p className="text-base md:text-lg font-medium text-white/90 mt-3 leading-snug">
            Ordena de izquierda a derecha las etapas del proceso administrativo
            que la tienda debe seguir para reorganizar su equipo.
          </p>
        </section>

        {/* Badge de Completado */}
        <div className="inline-flex items-center gap-2 mt-6 mb-10 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-sm">
          <span className="text-white/80">Completado</span>
          <span className="font-semibold text-white">
            {filledCount}/{opcionesTutorial.length}
          </span>
        </div>

        {/* Slots */}
        <section className="relative w-full max-w-4xl flex items-center justify-between px-2 md:px-8 mb-12">
          {Array.from({ length: opcionesTutorial.length }).map((_, idx) => (
            <SlotCircle
              key={`slot-${idx}`}
              idx={idx}
              item={droppedItems[idx]}
            />
          ))}
        </section>

        {/* Paleta */}
        <section className="w-full max-w-3xl bg-black/20 p-4 md:p-6 rounded-2xl">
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
                  onClick={() => handleQuickPlace(op.id)}
                  className="flex flex-col items-center justify-center text-center p-2 w-28 h-28 md:w-32 md:h-32 bg-indigo-900 rounded-xl cursor-grab active:cursor-grabbing transition-all hover:scale-105 hover:bg-indigo-800"
                  role="button"
                  aria-label={`Mover ${op.label} al primer espacio libre`}
                  tabIndex={0}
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
        </section>

        {/* Botón continuar */}
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={isComplete ? handleContinue : undefined}
          className={`mt-10 text-white text-lg font-medium px-10 py-3 rounded-lg shadow-md transition ${
            isComplete
              ? "bg-green-600 hover:bg-green-700 cursor-pointer"
              : "bg-white/10 cursor-not-allowed"
          }`}
        >
          {isComplete ? "¡Entendido, continuar!" : "Continuar"}
        </motion.button>
      </main>

      {/* OVERLAYS */}
      <AnimatePresence>
        {tutorialPhase === "video" && (
          <motion.div
            key="video-view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 flex flex-col items-center justify-center p-4"
          >
            <div className="absolute inset-0 bg-black/50 backdrop-blur-lg" />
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

        {tutorialPhase === "prompt" && (
          <PromptView handleStartInteraction={handleStartInteraction} />
        )}
      </AnimatePresence>
    </div>
  );
};

export default TutorialIntro;
