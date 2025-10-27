// src/pages/Dashboard/Materias/Preguntas/Plantilla2/OpcionMultipleV2.tsx
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useRive, Layout, Fit, Alignment } from "@rive-app/react-canvas";
import alejito from "@/assets/Rive/RiveTransversal/09_alejito_template2_pc.riv"; // ojo: una sola .riv

type OpcionObj = { id: string; text: string; letter?: string };

type Props = {
  enunciado?: string;         // ahora opcional
  contexto?: string;          // puede no venir
  pregunta?: string;          // puede no venir si el mapeo está mal
  /** Compatible: string[] o { id, text, letter? }[] */
  opciones: Array<string | OpcionObj>;
  /** Enviamos id si existe; si no, el texto (compat) */
  onChange: (value: string | null) => void;
  onValidityChange: (ok: boolean) => void;
  showTitle?: boolean;        // NUEVO: default false
};

/* Normalizador: siempre a [{id,text,letter?}] */
function useNormalizedOptions(opciones: Array<string | OpcionObj>) {
  return useMemo<OpcionObj[]>(() => {
    const asObjs = opciones.map((op, i) =>
      typeof op === "string" ? { id: `opt-${i}-${op}`, text: op } : op
    );
    // Si no viene la letter desde el mapper, asignamos A,B,C,D… según el orden (ya barajado)
    return asObjs.map((o, i) => ({ ...o, letter: o.letter ?? String.fromCharCode(65 + i) }));
  }, [opciones]);
}

export default function OpcionMultipleV2({
  enunciado,
  contexto,
  pregunta,
  opciones,
  onChange,
  onValidityChange,
  showTitle = false,
}: Props) {
  const items = useNormalizedOptions(opciones);

  // Personaje Rive
  const { RiveComponent: RivePersonaje, rive: rivePersonajeInstance } = useRive({
    src: alejito,
    stateMachines: "State Machine 1",
    autoplay: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
  });


  // Guardamos selección por ID (preferimos id sobre texto)
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedText = useMemo(
    () => items.find((o) => o.id === selectedId)?.text ?? null,
    [items, selectedId]
  );

  useEffect(() => {
    // Enviamos el id si existe; si no, el texto (ExamRunner ya normaliza a id)
    onChange(selectedId ?? selectedText);
    onValidityChange(!!selectedId);
  }, [selectedId, selectedText, onChange, onValidityChange]);

  const opcionesIzquierda = useMemo(() => items.slice(0, 2), [items]);
  const opcionesDerecha   = useMemo(() => items.slice(2, 4), [items]);

  // --- Dev helper: avisar si no llega 'pregunta' ---
  if (import.meta.env.DEV && !pregunta) {
    console.warn("[OpcionMultipleV2] 'pregunta' viene vacío. Revisa el mapper BE->FE.");
  }

  return (
    <div className="w-full max-w-7xl mx-auto p-4 md:p-6 text-white font-inter flex flex-col">

      {/* Título grande: SOLO si lo pides explícitamente */}
      {showTitle && enunciado && (
        <motion.h1
          className="text-2xl md:text-4xl font-bold text-center mb-6 text-balance"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {enunciado}
        </motion.h1>
      )}

      {/* 1) Contexto */}
      {contexto && (
        <motion.div
          className="w-full bg-white/10 border border-white/10 rounded-xl p-4 md:p-5 text-sm md:text-base text-white/90 text-pretty mb-4"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.05 }}
        >
          <p>{contexto}</p>
        </motion.div>
      )}

      {/* 2) Pregunta */}
      {pregunta && (
        <motion.div
          className="w-full rounded-xl border border-blue-400/40 bg-blue-900/40 shadow-[0_0_40px_rgba(59,130,246,0.25)] p-4 md:p-6 mb-6"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.12 }}
        >
          <h2 className="text-center text-base md:text-xl font-bold text-blue-100 text-balance">
            {pregunta}
          </h2>
        </motion.div>
      )}

      {/* Layout de respuestas + personaje */}
      <div className="w-full grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-stretch gap-5 md:gap-8">
        {/* Columna izquierda */}
        <div className="flex flex-col gap-5 w-full">
          {opcionesIzquierda.map((op, i) => {
            const isSelected = selectedId === op.id;
            return (
              <motion.button
                key={op.id}
                onClick={() => setSelectedId(op.id)}
                className={`relative flex-1 flex items-center justify-center rounded-xl p-4 text-center font-semibold border-2 transition-all duration-300 w-full text-sm ${
                  isSelected
                    ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white border-transparent shadow-lg shadow-orange-500/30"
                    : "bg-white/5 border-white/10 text-white hover:bg-white/10"
                }`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.22 + i * 0.08 }}
                whileHover={{ scale: isSelected ? 1 : 1.03 }}
                whileTap={{ scale: 0.98 }}
              >
                {/* letra decorativa si existe */}
                {op.letter && (
                  <span className="absolute left-3 top-3 w-5 h-5 rounded-md flex items-center justify-center font-bold text-xs bg-white/10 text-white/70">
                    {op.letter}
                  </span>
                )}
                <span className="text-pretty">{op.text}</span>
              </motion.button>
            );
          })}
        </div>

        {/* Personaje central */}
        <motion.div>
          <div className="w-60 h-80 cursor-pointer" onClick={() => {
            const inputs = rivePersonajeInstance?.stateMachineInputs("State Machine 1");
            const trigger = inputs?.find((inp) => inp.name === "Click");
            trigger?.fire();
          }}>
            <RivePersonaje />
          </div>
        </motion.div>

        {/* Columna derecha */}
        <div className="flex flex-col gap-5 w-full">
          {opcionesDerecha.map((op, i) => {
            const isSelected = selectedId === op.id;
            return (
              <motion.button
                key={op.id}
                onClick={() => setSelectedId(op.id)}
                className={`relative flex-1 flex items-center justify-center rounded-xl p-4 text-center font-semibold border-2 transition-all duration-300 w-full text-sm ${
                  isSelected
                    ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white border-transparent shadow-lg shadow-orange-500/30"
                    : "bg-white/5 border-white/10 text-white hover:bg-white/10"
                }`}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.28 + i * 0.08 }}
                whileHover={{ scale: isSelected ? 1 : 1.03 }}
                whileTap={{ scale: 0.98 }}
              >
                {op.letter && (
                  <span className="absolute left-3 top-3 w-5 h-5 rounded-md flex items-center justify-center font-bold text-xs bg-white/10 text-white/70">
                    {op.letter}
                  </span>
                )}
                <span className="text-pretty">{op.text}</span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
