// src/pages/Dashboard/Materias/Preguntas/Plantilla2/CasoEstudioV2.tsx
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import kunjr from "@/assets/Rive/cunjr_tarjetas.riv";
import barraTiempoRiv from "@/assets/Rive/barradetiempo.riv";
import {
  useRive,
  Layout,
  Fit,
  Alignment,
  useStateMachineInput,
} from "@rive-app/react-canvas";
import IconRegistry from "@/components/Ui/IconRegistry";

type Props = {
  contexto: string; // Texto del recuadro principal (contexto)
  pregunta: string; // La pregunta directa
  contextoAmpliado?: string;
  opciones: string[];
  onChange: (value: string | null) => void;
  onValidityChange: (ok: boolean) => void;
};

// --- Animación KunJr ---
const RiveCharacterAnimation = ({
  src,
  stateMachine,
}: {
  src: string;
  stateMachine: string;
}) => {
  const { RiveComponent } = useRive({
    src,
    stateMachines: stateMachine,
    autoplay: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
  });

  return <RiveComponent className="w-full h-full" />;
};

// --- Componente de Tarjeta con Giro ---
const FlipCard = ({
  texto,
  isSelected,
  onClick,
}: {
  texto: string;
  isSelected: boolean;
  onClick: () => void;
}) => {
  const cardVariants = {
    front: { rotateY: 0 },
    back: { rotateY: 180 },
  };

  return (
    <div
      className="w-full h-full cursor-pointer"
      style={{ perspective: 1000 }}
      onClick={onClick}
    >
      <motion.div
        className="relative w-full h-full"
        style={{ transformStyle: "preserve-3d" }}
        initial={false}
        animate={isSelected ? "back" : "front"}
        variants={cardVariants}
        transition={{ duration: 0.6 }}
      >
        {/* Anverso: Texto de la opción */}
        <div
          style={{ backfaceVisibility: "hidden" }}
          className={`absolute w-full h-full rounded-2xl p-5 flex items-center justify-center text-center font-semibold border-2 transition-colors duration-300 text-sm md:text-base leading-relaxed text-pretty ${
            isSelected
              ? "border-orange-500 bg-white/10 text-white"
              : "bg-white/5 border-transparent text-white hover:bg-white/10"
          }`}
        >
          {texto}
        </div>

        {/* Reverso: Animación KunJr */}
        <div
          style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
          className="absolute w-full h-full bg-gradient-to-br from-orange-500 to-amber-500 rounded-2xl flex flex-col items-center justify-center p-5 border-2 border-orange-400"
        >
          <div className="w-64 h-64 md:w-75 md:h-75">
            <RiveCharacterAnimation
              src={kunjr}
              stateMachine={RIVE_STATE_MACHINE}
            />
          </div>
        </div>
      </motion.div>
    </div>
  );
};

const RIVE_STATE_MACHINE = "State Machine 1";
const RIVE_PROGRESS_INPUT = "progress";

export default function CasoEstudioV2({
  contexto,
  pregunta,
  contextoAmpliado,
  opciones,
  onChange,
  onValidityChange,
}: Props) {
  const [seleccion, setSeleccion] = useState<string | null>(null);
  const [mostrarMas, setMostrarMas] = useState(false);

  // --- Lógica de Rive y Temporizador ---
  const { RiveComponent, rive } = useRive({
    src: barraTiempoRiv,
    stateMachines: RIVE_STATE_MACHINE,
    autoplay: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
  });

  const progressInput = useStateMachineInput(
    rive,
    RIVE_STATE_MACHINE,
    RIVE_PROGRESS_INPUT,
    100
  ) as import("@rive-app/react-canvas").StateMachineInput | null;

  const DURATION_SECONDS = 60;

  useEffect(() => {
    if (!progressInput) return;
    const startTime = Date.now();
    let rafId = 0;
    const updateProgress = () => {
      const elapsedTime = (Date.now() - startTime) / 1000;
      const percentageLeft = Math.max(
        0,
        100 - (elapsedTime / DURATION_SECONDS) * 100
      );
      if (progressInput) progressInput.value = percentageLeft;
      if (percentageLeft > 0) rafId = requestAnimationFrame(updateProgress);
    };
    rafId = requestAnimationFrame(updateProgress);
    return () => cancelAnimationFrame(rafId);
  }, [progressInput]);

  useEffect(() => {
    onChange(seleccion);
    onValidityChange(!!seleccion);
  }, [seleccion, onChange, onValidityChange]);

  return (
    <div className="w-full mx-auto max-w-[1400px] px-4 md:px-6 py-2 text-white font-inter flex flex-col">
      {/* 1) Barra de Progreso Rive */}
      <div className="w-full max-w-2xl mx-auto h-15 mb-4">
        <RiveComponent />
      </div>

      {/* 2) Contexto principal */}
      <motion.div
        className="w-full rounded-xl border border-white/10 bg-white/5 p-4 md:p-5 text-[13px] md:text-base leading-relaxed text-pretty text-white/90 mb-4"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <p>{contexto}</p>
        {contextoAmpliado && (
          <div className="text-center mt-3">
            <button
              onClick={() => setMostrarMas(true)}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-1.5 text-xs font-semibold text-blue-200 hover:bg-white/5"
            >
              Leer más
            </button>
          </div>
        )}
      </motion.div>

      {/* 3) Caja de la pregunta */}
      <motion.div
        className="w-full rounded-xl border border-blue-400/40 bg-blue-900/40 shadow-[0_0_40px_rgba(59,130,246,0.25)] p-4 md:p-6 mb-6"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <h2 className="text-center text-base md:text-xl font-bold tracking-[0.2px] text-blue-100 text-balance">
          {pregunta}
        </h2>
      </motion.div>

      {/* 4) Grid de opciones */}
      <div className="flex-grow grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 pb-4">
        {opciones.slice(0, 4).map((op, idx) => (
          <motion.div
            key={idx}
            className="h-56 md:h-96"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 + idx * 0.1 }}
          >
            <FlipCard
              texto={op}
              isSelected={seleccion === op}
              onClick={() => setSeleccion(seleccion === op ? null : op)}
            />
          </motion.div>
        ))}
      </div>

      {/* Modal: Leer más */}
      <AnimatePresence>
        {mostrarMas && contextoAmpliado && (
          <>
            <motion.div
              className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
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
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg md:text-xl font-bold">
                  Contexto ampliado
                </h3>
                <button
                  onClick={() => setMostrarMas(false)}
                  className="text-white/60 hover:text-white"
                >
                  <IconRegistry name="FaTimes" className="text-2xl" />
                </button>
              </div>
              <p className="text-sm text-white/85">{contextoAmpliado}</p>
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
}
