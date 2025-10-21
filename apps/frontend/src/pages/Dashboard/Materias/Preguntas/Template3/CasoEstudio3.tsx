// src/pages/Dashboard/Materias/Preguntas/Plantilla3/CasoEstudioV3.tsx
import { useEffect, useMemo, useState } from "react";
import ReactDOM from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useRive, Layout, Fit, Alignment } from "@rive-app/react-canvas";
import IconRegistry from "@/components/Ui/IconRegistry";
import Alejito from "@/assets/Rive/RiveTransversal/05_alejito_animation_casoestudio.riv";

type OpcionObj = { id: string; text: string; letter?: string };

type Props = {
  enunciado: string;
  contexto: string;
  pregunta: string;
  contextoAmpliado?: string;
  /** Compatible: string[] o { id, text, letter? }[] */
  opciones: Array<string | OpcionObj>;
  /** Enviamos id si existe; si no, texto (compat) */
  onChange: (value: string | null) => void;
  onValidityChange: (ok: boolean) => void;
};

const RIVE_STATE_MACHINE = "State Machine 1";

/* Normalizador: siempre a [{id,text,letter?}] */
function useNormalizedOptions(opciones: Array<string | OpcionObj>) {
  return useMemo<OpcionObj[]>(() => {
    const asObjs = opciones.map((op, i) =>
      typeof op === "string" ? { id: `opt-${i}-${op}`, text: op } : op
    );
    // si no viene letter del mapper, asignamos A,B,C… según orden (ya barajado)
    return asObjs.map((o, i) => ({ ...o, letter: o.letter ?? String.fromCharCode(65 + i) }));
  }, [opciones]);
}

export default function CasoEstudioV3({
  enunciado,
  contexto,
  pregunta,
  contextoAmpliado,
  opciones,
  onChange,
  onValidityChange,
}: Props) {
  const items = useNormalizedOptions(opciones);

  // selección por ID (preferimos id sobre texto)
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mostrarMas, setMostrarMas] = useState(false);

  // texto seleccionado (por compat si hiciera falta)
  const selectedText = useMemo(
    () => items.find((o) => o.id === selectedId)?.text ?? null,
    [items, selectedId]
  );

  // Animación Rive
  const RiveCharacterAnimation = () => {
    const { RiveComponent } = useRive({
      src: Alejito,
      stateMachines: RIVE_STATE_MACHINE,
      autoplay: true,
      layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
    });
    return <RiveComponent className="w-full h-full" />;
  };

  useEffect(() => {
    // enviamos id si existe; si no, texto (ExamRunner ya normaliza a id si llega texto)
    onChange(selectedId ?? selectedText);
    onValidityChange(!!selectedId);
  }, [selectedId, selectedText, onChange, onValidityChange]);

  return (
    <div className="w-full max-w-full mx-auto p-4 md:p-6 text-white font-inter flex flex-col">
      {/* Enunciado */}
      <motion.h1
        className="text-lg md:text-2xl font-bold text-center mb-3 md:mb-4 text-balance"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {enunciado}
      </motion.h1>

      {/* Layout asimétrico */}
      <div className="flex-grow grid grid-cols-1 md:grid-cols-[1fr_2fr] gap-4 md:gap-10 items-start">
        {/* Columna izquierda: personaje */}
        <div className="w-full h-full border rounded-xl border-cyan-400 bg-black/10 overflow-hidden">
          {/* En móvil: alto explícito */}
          <div className="block md:hidden w-full h-52 xs:h-60 sm:h-72">
            <RiveCharacterAnimation />
          </div>
          {/* Desktop */}
          <div className="hidden md:block w-full h-full">
            <RiveCharacterAnimation />
          </div>
        </div>

        {/* Columna derecha: contenido */}
        <div className="w-full h-full flex flex-col gap-4 md:gap-5">
          {/* Contexto */}
          <motion.div
            className="w-full rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm p-4 md:p-5 text-[0.9rem] md:text-sm text-white/90 text-pretty"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <p>{contexto}</p>
            {contextoAmpliado && (
              <div className="text-center mt-3 md:mt-4">
                <button
                  onClick={() => setMostrarMas(true)}
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-1.5 text-xs font-semibold text-blue-200 hover:bg-white/5 transition-colors"
                >
                  Leer más contexto
                </button>
              </div>
            )}
          </motion.div>

          {/* Pregunta */}
          <motion.div
            className="w-full rounded-xl border border-blue-400/40 bg-blue-900/40 shadow-[0_0_40px_rgba(59,130,246,0.25)] p-4 md:p-5"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
          >
            <h2 className="text-center text-[0.95rem] md:text-base font-bold text-blue-100 text-balance">
              {pregunta}
            </h2>
          </motion.div>

          {/* Opciones */}
          <div className="flex-grow flex flex-col gap-2.5 md:gap-3 justify-center">
            {items.map((op) => {
              const isSelected = selectedId === op.id;
              return (
                <motion.button
                  key={op.id}
                  onClick={() => setSelectedId(op.id)}
                  className={`relative rounded-lg text-left font-semibold border-2 transition-all duration-300 w-full
                              px-4 py-3 md:p-6 text-[0.9rem] md:text-sm
                    ${
                      isSelected
                        ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white border-transparent shadow-lg shadow-orange-500/30"
                        : "bg-white/5 border-white/10 text-white hover:bg-white/10"
                    }`}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2 }}
                  whileHover={{ scale: isSelected ? 1 : 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {/* letra decorativa si llega */}
                  {op.letter && (
                    <span className="absolute left-3 top-3 w-7 h-7 rounded-md flex items-center justify-center font-bold text-xs bg-white/10 text-white/70">
                      {op.letter}
                    </span>
                  )}
                  <span className="text-pretty pl-9">{op.text}</span>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Modal “Leer más” centrado (portal) */}
      {mostrarMas &&
        contextoAmpliado &&
        ReactDOM.createPortal(
          <AnimatePresence>
            {/* overlay */}
            <motion.div
              className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMostrarMas(false)}
            />

            {/* contenedor centrador */}
            <motion.div
              className="fixed inset-0 z-[101] flex items-center justify-center p-4 md:p-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              aria-modal
              role="dialog"
            >
              {/* tarjeta */}
              <motion.div
                className="w-full max-w-[680px] rounded-2xl border border-white/10
                           bg-[#0f172a] text-white shadow-2xl
                           max-h-[calc(100dvh-2rem)] md:max-h-[calc(100dvh-4rem)]
                           overflow-y-auto p-5 md:p-6"
                initial={{ scale: 0.96, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.96, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                style={{
                  paddingBottom: "max(1rem, env(safe-area-inset-bottom))",
                }}
              >
                <div className="mb-3 md:mb-4 flex items-center justify-between">
                  <h3 className="text-base md:text-xl font-bold">
                    Contexto ampliado
                  </h3>
                  <button
                    onClick={() => setMostrarMas(false)}
                    className="text-white/70 hover:text-white"
                    aria-label="Cerrar"
                  >
                    <IconRegistry
                      name="FaTimes"
                      className="text-xl md:text-2xl"
                    />
                  </button>
                </div>

                <p className="text-sm md:text-base text-white/85 leading-relaxed">
                  {contextoAmpliado}
                </p>

                <div className="mt-5 md:mt-6 flex justify-end">
                  <button
                    onClick={() => setMostrarMas(false)}
                    className="rounded-lg bg-orange-500 px-4 md:px-5 py-2 text-sm font-semibold text-white hover:bg-orange-600"
                  >
                    Entendido
                  </button>
                </div>
              </motion.div>
            </motion.div>
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
}
