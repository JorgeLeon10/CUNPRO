// src/pages/tutorial/Tutorialpreg5.tsx

// --- IMPORTACIONES ---
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Lottie from "lottie-react";
import { motion, AnimatePresence } from "framer-motion";
import { useRive, Layout, Fit, Alignment } from "@rive-app/react-canvas";

import cunjrRiv from "@/assets/Rive/cunjr.riv";
import tutorialVideo from "@/assets/Videos/Tutorial/interactivatres.mp4";

// Unidad visual del header (igual a Intro/preg4)
import barraTiempoJson from "@/assets/Animations/BarraTiempoNew.json";

// Animación de cursor para el modal (igual a Intro/preg4)
import TutorialCursor from "@/assets/Animations/TutorialCursor.json";

// --- TIPOS Y CONSTANTES ---
type PalabraClave = { id: string; texto: string };

const RIVE_STATE_MACHINE = "State Machine 1";
const BLANK_PLACEHOLDER = "__BLANK__";

// ============================================================================
// --- COMPONENTES MODULARES (Modal idéntico a Intro/preg4) ---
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

const TutorialPrompt5 = ({
  handleStartInteraction,
}: {
  handleStartInteraction: () => void;
}) => (
  <motion.div
    key="prompt-view-5"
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
          Arrastra las palabras para completar el texto.
        </p>
        <div className="mt-10">
          <ActionButton onClick={handleStartInteraction}>Iniciar</ActionButton>
        </div>
      </ContentModal>
    </div>
  </motion.div>
);

// ============================================================================
// --- COMPONENTE PRINCIPAL ---
// ============================================================================
const Tutorialpreg5: React.FC = () => {
  const navigate = useNavigate();

  // Fases
  const [tutorialPhase, setTutorialPhase] = useState<
    "video" | "prompt" | "interactive"
  >("video");

  // Timer (solo en interacción)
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

  // Enunciado y texto
  const enunciado =
    "Completa el párrafo con las palabras clave correctas para describir el ciclo económico.";
  const textoPrincipal = `El ciclo económico se compone de varias fases. La fase de ${BLANK_PLACEHOLDER} se caracteriza por un aumento en la producción y el empleo. Le sigue la fase de auge, que puede llevar a una ${BLANK_PLACEHOLDER} si la demanda supera la oferta. Eventualmente, esto puede conducir a una ${BLANK_PLACEHOLDER}, donde la actividad económica disminuye, y finalmente a una fase de recuperación.`;

  const palabrasClave: PalabraClave[] = [
    { id: "1", texto: "expansión" },
    { id: "2", texto: "inflación" },
    { id: "3", texto: "recesión" },
  ];

  // Segmentos y slots
  const { segmentos, numSlots } = useMemo(() => {
    const parts = textoPrincipal.split(BLANK_PLACEHOLDER);
    return { segmentos: parts, numSlots: parts.length - 1 };
  }, [textoPrincipal]);

  const [droppedItems, setDroppedItems] = useState<(PalabraClave | null)[]>(
    () => Array(numSlots).fill(null)
  );
  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);
  const [isComplete, setIsComplete] = useState(false);

  // Rive – personaje
  const { RiveComponent: RiveCunjrComponent } = useRive({
    src: cunjrRiv,
    stateMachines: RIVE_STATE_MACHINE,
    autoplay: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
  });

  useEffect(() => {
    setIsComplete(droppedItems.every((item) => item !== null));
  }, [droppedItems]);

  // Utils
  const isInDropzone = useCallback(
    (id: string) => droppedItems.some((item) => item?.id === id),
    [droppedItems]
  );

  // DnD
  const handleDragStart = (e: React.DragEvent, item: PalabraClave) => {
    e.dataTransfer.setData("application/json", JSON.stringify(item));
    setDraggedItemId(item.id);
  };
  const handleDragEnd = () => setDraggedItemId(null);
  const handleDragOver = (e: React.DragEvent) => e.preventDefault();

  const handleDrop = (e: React.DragEvent, slotIndex: number) => {
    e.preventDefault();
    try {
      const item = JSON.parse(
        e.dataTransfer.getData("application/json")
      ) as PalabraClave;
      setDroppedItems((prev) => {
        const next = [...prev];
        const oldIndex = next.findIndex((d) => d?.id === item.id);
        if (oldIndex > -1) next[oldIndex] = null;

        const inDest = next[slotIndex];
        if (inDest && oldIndex > -1) next[oldIndex] = inDest;

        next[slotIndex] = item;
        return next;
      });
    } catch (err) {
      console.error("Error al soltar el elemento:", err);
    }
    setDraggedItemId(null);
  };

  const handleRemove = (id: string) => {
    setDroppedItems((prev) => prev.map((it) => (it?.id === id ? null : it)));
  };

  const handleQuickPlace = (item: PalabraClave) => {
    // evita duplicados
    if (isInDropzone(item.id)) return;
    setDroppedItems((prev) => {
      const next = [...prev];
      const firstEmpty = next.findIndex((s) => s === null);
      if (firstEmpty !== -1) next[firstEmpty] = item;
      return next;
    });
  };

  // Flujo
  const handleShowPrompt = () => setTutorialPhase("prompt");
  const handleStartInteraction = () => setTutorialPhase("interactive");
  const handleContinue = () => navigate("/Tutorialpreg6");

  return (
    <div className="relative min-h-screen w-full bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] text-white">
      {/* Overlays */}
      <AnimatePresence>
        {tutorialPhase === "video" && (
          <motion.div
            key="video-view"
            className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4 bg-black/50 backdrop-blur-lg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="relative bg-white/10 p-4 md:p-6 rounded-2xl shadow-2xl w-full max-w-6xl text-center"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
            >
              <h2 className="text-xl md:text-2xl font-bold text-white mb-4">
                Mira cómo se completa el texto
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
          <TutorialPrompt5 handleStartInteraction={handleStartInteraction} />
        )}
      </AnimatePresence>

      {/* HEADER unificado */}
      <header className="w-full px-5 md:px-10 pt-6">
        {/* fila superior */}
        <div className="mx-auto max-w-6xl grid grid-cols-2 items-center">
          <div className="text-sm md:text-base text-white/80">
            Fundamentos de Mercadeo
          </div>
          <div className="flex items-center justify-end gap-2 text-xs md:text-sm text-white/80">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400" />
            <span>RACHA 1</span>
          </div>
        </div>

        {/* barra Lottie + timer a la derecha + etiqueta debajo */}
        <div className="mx-auto max-w-6xl mt-2 relative">
          <Lottie
            animationData={barraTiempoJson}
            loop
            autoplay
            style={{ width: "100%", height: 64 }}
          />
          {/* Timer al borde derecho de la barra */}
          <div className="absolute right-0 top-1/2 -translate-y-1/2 pr-1">
            <span className="font-semibold text-white text-sm md:text-base tabular-nums">
              {timeLabel}
            </span>
          </div>
          {/* Etiqueta debajo */}
          <div className="mt-1 w-full flex items-center justify-center">
            <span className="text-xs md:text-sm text-white/90">
              Pregunta 3 / 6
            </span>
          </div>
        </div>
      </header>

      {/* CONTENIDO */}
      <main className="w-full max-w-6xl mx-auto text-white font-inter flex flex-col p-4">
        {/* Enunciado */}
        <motion.div
          className="w-full bg-slate-900/50 border border-white/10 rounded-xl p-5 text-center text-white/90 mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <p className="font-semibold text-base md:text-lg">{enunciado}</p>
        </motion.div>

        {/* Párrafo + personaje */}
        <motion.div
          className={`w-full rounded-2xl border bg-blue-950/20 p-6 md:p-10 mb-5 transition-colors duration-300 flex flex-col md:flex-row items-center gap-x-12 ${
            draggedItemId ? "border-blue-400/50" : "border-blue-400/20"
          }`}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="w-40 h-40 md:w-64 md:h-64 flex-shrink-0 mb-6 md:mb-0">
            <RiveCunjrComponent />
          </div>

          <div className="flex-grow">
            <div className="text-base md:text-xl leading-10 md:leading-loose text-blue-100/90 text-left">
              {segmentos.map((segmento, i) => (
                <React.Fragment key={i}>
                  {segmento}
                  {i < numSlots && (
                    <span
                      onDrop={(e) => handleDrop(e, i)}
                      onDragOver={handleDragOver}
                      className="inline-block align-baseline mx-1"
                    >
                      {droppedItems[i] ? (
                        <span
                          draggable
                          onDragStart={(e) =>
                            handleDragStart(e, droppedItems[i]!)
                          }
                          onDragEnd={handleDragEnd}
                          onClick={() => handleRemove(droppedItems[i]!.id)}
                          className="inline-block px-3 py-1 bg-gradient-to-r from-orange-500 to-amber-500 shadow-inner shadow-black/20 rounded-lg font-bold text-white cursor-pointer text-sm align-baseline"
                        >
                          {droppedItems[i]!.texto}
                        </span>
                      ) : (
                        <span
                          className={`inline-block align-baseline min-w-[3rem] border-b-2 transition-colors duration-200 ${
                            draggedItemId
                              ? "border-orange-500 border-solid"
                              : "border-blue-300/50 border-dotted"
                          }`}
                        />
                      )}
                    </span>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Paleta */}
        <div className="w-full bg-black/20 p-6 rounded-2xl mt-auto">
          <p className="text-center text-white/80 mb-5 font-semibold">
            Arrastra las palabras para completar el texto
          </p>
          <div className="flex flex-wrap justify-center items-center gap-4">
            {palabrasClave
              .filter((p) => !isInDropzone(p.id))
              .map((palabra, i) => (
                <motion.div
                  key={palabra.id}
                  className="shadow-lg rounded-lg"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.1 + i * 0.1 }}
                  whileHover={{
                    y: -5,
                    scale: 1.05,
                    boxShadow: "0px 10px 20px rgba(0,0,0,0.2)",
                  }}
                >
                  <div
                    draggable
                    onDragStart={(e) => handleDragStart(e, palabra)}
                    onDragEnd={handleDragEnd}
                    onClick={() => handleQuickPlace(palabra)}
                    className="bg-gradient-to-br from-indigo-800 to-indigo-900 rounded-lg font-semibold cursor-grab active:cursor-grabbing border border-indigo-700"
                    role="button"
                    aria-label={`Colocar ${palabra.texto} en el siguiente hueco`}
                  >
                    <div className="px-5 py-2">{palabra.texto}</div>
                  </div>
                </motion.div>
              ))}
          </div>
        </div>

        {/* Continuar */}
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
      </main>
    </div>
  );
};

export default Tutorialpreg5;
