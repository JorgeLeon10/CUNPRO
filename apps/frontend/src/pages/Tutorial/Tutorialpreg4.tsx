// src/pages/tutorial/Tutorialpreg4.tsx
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Lottie from "lottie-react";
import { motion, AnimatePresence } from "framer-motion";

import Personaje from "@/assets/images/Personaje2.svg";
import IconRegistry, { type IconName } from "@/components/Ui/IconRegistry";
import tutorialVideo from "@/assets/Videos/Tutorial/interactivados.mp4";
import barraTiempoJson from "@/assets/Animations/BarraTiempoNew.json";
import TutorialCursor from "@/assets/Animations/TutorialCursor.json"; // 👈 animación del cursor para el modal

type Opcion = { id: string; label: string; icon: IconName };

/* ----------------------- COMPONENTES DEL MODAL (idénticos a TutorialIntro) ----------------------- */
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

const PromptOverlay: React.FC<{ onStart: () => void }> = ({ onStart }) => (
  <motion.div
    key="prompt"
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
          Elimina las 3 opciones incorrectas y selecciona la correcta.
        </p>
        <div className="mt-10">
          <ActionButton onClick={onStart}>Iniciar</ActionButton>
        </div>
      </ContentModal>
    </div>
  </motion.div>
);
/* -------------------------------------------------------------------------------------------------- */

const Tutorialpreg4: React.FC = () => {
  const navigate = useNavigate();

  const [phase, setPhase] = useState<"video" | "prompt" | "interactive">(
    "video"
  );

  // Timer (visible solo en la interacción)
  const [secondsLeft, setSecondsLeft] = useState(85);
  useEffect(() => {
    if (phase !== "interactive") return;
    const id = setInterval(
      () => setSecondsLeft((s) => (s > 0 ? s - 1 : 0)),
      1000
    );
    return () => clearInterval(id);
  }, [phase]);

  const timeLabel = useMemo(() => {
    const m = Math.floor(secondsLeft / 60)
      .toString()
      .padStart(2, "0");
    const s = (secondsLeft % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  }, [secondsLeft]);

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

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [eliminatedIds, setEliminatedIds] = useState<string[]>([]);
  const MAX_ELIMINATED = 3;

  const handleSelect = (id: string) => {
    if (eliminatedIds.includes(id))
      setEliminatedIds((prev) => prev.filter((x) => x !== id));
    setSelectedId((prev) => (prev === id ? null : id));
  };

  const handleEliminate = (id: string) => {
    if (selectedId === id) setSelectedId(null);
    setEliminatedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= MAX_ELIMINATED) return prev;
      return [...prev, id];
    });
  };

  const isComplete = !!selectedId && eliminatedIds.length === MAX_ELIMINATED;

  const showPrompt = () => setPhase("prompt");
  const startInteraction = () => setPhase("interactive");
  const continueNext = () => navigate("/Tutorialpreg5");

  return (
    <div className="relative min-h-screen w-full bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] text-white">
      {/* Overlays */}
      <AnimatePresence>
        {phase === "video" && (
          <motion.div
            key="video"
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
                onClick={showPrompt}
                className="mt-6 bg-green-600 hover:bg-green-700 text-white px-8 py-2 rounded-lg text-base font-semibold transition shadow-lg"
              >
                Siguiente
              </motion.button>
            </motion.div>
          </motion.div>
        )}

        {phase === "prompt" && <PromptOverlay onStart={startInteraction} />}
      </AnimatePresence>

      {/* HEADER */}
      <header className="w-full px-5 md:px-10 pt-6">
        {/* Fila superior: título (izq) y racha (der) */}
        <div className="mx-auto max-w-6xl grid grid-cols-2 items-center">
          <div className="text-sm md:text-base text-white/80">
            Fundamentos de Mercadeo
          </div>
          <div className="flex items-center justify-end gap-2 text-xs md:text-sm text-white/80">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400" />
            <span>RACHA 1</span>
          </div>
        </div>

        {/* Fila inferior: barra Lottie con timer a la derecha y etiqueta DEBAJO */}
        <div className="mx-auto max-w-6xl mt-2 relative">
          <Lottie
            animationData={barraTiempoJson}
            loop
            autoplay
            style={{ width: "100%", height: 64 }}
          />
          {/* Cronómetro pegado al extremo derecho de la barra (junto a la animación .json) */}
          <div className="absolute right-0 top-1/2 -translate-y-1/2 pr-1">
            <span className="font-semibold text-white text-sm md:text-base tabular-nums">
              {timeLabel}
            </span>
          </div>
          {/* Etiqueta DEBAJO de la barra */}
          <div className="mt-1 w-full flex items-center justify-center">
            <span className="text-xs md:text-sm text-white/90">
              Pregunta 2 / 6
            </span>
          </div>
        </div>
      </header>

      {/* CONTENIDO */}
      <main className="w-full max-w-7xl mx-auto flex flex-col p-4 md:px-6">
        <motion.div
          className="w-full flex flex-col items-center gap-6 mb-6"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <img
              src={Personaje}
              alt="Personaje"
              className="w-20 md:w-24 order-1 sm:order-none"
            />
            <div className="relative bg-white/10 text-white p-4 rounded-lg max-w-xl text-center sm:text-left font-semibold">
              <div
                className="absolute top-0 sm:top-1/2 left-1/2 sm:left-0 -translate-x-1/2 sm:-translate-x-1/2 -translate-y-1/2 sm:-translate-y-1/2 w-5 h-5 bg-white/10 rotate-45"
                style={{ clipPath: "polygon(0 0, 100% 100%, 0 100%)" }}
              />
              {enunciado}
            </div>
          </div>
        </motion.div>

        <motion.div
          className="w-full bg-slate-900/50 border border-white/10 text-white/90 p-5 rounded-lg mb-8 text-center"
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <p>{contexto}</p>
          <div className="inline-flex items-center gap-2 mt-4 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-sm">
            <span className="text-white/80">Eliminaciones</span>
            <span className="font-semibold text-white">
              {eliminatedIds.length}/{MAX_ELIMINATED}
            </span>
            <span className="text-white/60">•</span>
            <span className="text-white/80">Pendientes</span>
            <span className="font-semibold text-white">
              {Math.max(0, MAX_ELIMINATED - eliminatedIds.length)}
            </span>
          </div>
        </motion.div>

        {/* Opciones */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {opciones.map((op) => {
            const isSelected = selectedId === op.id;
            const isEliminated = eliminatedIds.includes(op.id);
            const isDisabled =
              !isSelected &&
              !isEliminated &&
              eliminatedIds.length >= MAX_ELIMINATED;

            return (
              <motion.div key={op.id} className="flex flex-col">
                <motion.div
                  animate={{
                    opacity: isEliminated ? 0.4 : 1,
                    scale: isEliminated ? 0.97 : 1,
                  }}
                  transition={{ duration: 0.25 }}
                  className={`relative bg-slate-900/50 rounded-2xl p-5 flex flex-col items-center justify-between border-2 h-full transition-all ${
                    isSelected ? "border-emerald-500" : "border-transparent"
                  }`}
                >
                  <div className="text-center w-full flex-grow">
                    <p className="text-white font-semibold mb-4">{op.label}</p>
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
                          ? "bg-emerald-500 border-emerald-400"
                          : "bg-white/10 border-white/20 hover:bg-emerald-500/50"
                      }`}
                      whileTap={{ scale: 0.92 }}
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
                          : "bg-white/10 border-white/20 hover:bg-red-500/50 disabled:opacity-30"
                      }`}
                      whileTap={{ scale: 0.92 }}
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

        {/* Continuar */}
        <div className="flex justify-center mt-10">
          <motion.button
            onClick={isComplete ? continueNext : undefined}
            className={`px-12 py-3 rounded-lg text-lg font-semibold transition shadow-md ${
              isComplete
                ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                : "bg-white/10 text-white/70 cursor-not-allowed"
            }`}
          >
            {isComplete ? "¡Entendido, continuar!" : "Continuar"}
          </motion.button>
        </div>
      </main>
    </div>
  );
};

export default Tutorialpreg4;
