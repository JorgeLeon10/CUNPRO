// src/pages/Dashboard/Materias/Preguntas/Opcionmultiple.tsx
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useRive, Layout, Fit, Alignment } from "@rive-app/react-canvas";
import IconRegistry from "@/components/Ui/IconRegistry";
import Alejito from "@/assets/Rive/RiveTransversal/01_alejito_racha_uno_jorge.riv";

type OpcionObj = { id: string; text: string; letter?: string };

type Props = {
  enunciado: string;
  contexto?: string;
  /** Compatible: string[] o { id, text, letter? }[] */
  opciones: Array<string | OpcionObj>;
  /** Enviamos id si existe; si no, el texto (compat) */
  onChange: (value: string | null) => void;
  onValidityChange: (ok: boolean) => void;
};

const RIVE_STATE_MACHINE = "State Machine 1";

/* --- Personaje Rive --- */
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
  return <RiveComponent className="w-full h-full" style={{ willChange: "transform" }} />;
};

/* Normalizador: siempre a [{id,text,letter}] */
function useNormalizedOptions(opciones: Array<string | OpcionObj>) {
  return useMemo<OpcionObj[]>(() => {
    const arr = opciones.map((op, i) =>
      typeof op === "string" ? { id: `opt-${i}-${op}`, text: op } : op
    );
    // si no viene letter desde el mapper, asignamos A,B,C,... según el orden ya barajado
    return arr.map((o, i) => ({
      ...o,
      letter: o.letter ?? String.fromCharCode(65 + i),
    }));
  }, [opciones]);
}

export default function Opcionmultiple({
  enunciado,
  contexto,
  opciones,
  onChange,
  onValidityChange,
}: Props) {
  const items = useNormalizedOptions(opciones);

  // Guardamos selección por ID (preferimos id sobre texto)
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Texto seleccionado (útil para mostrar y compat)
  const selectedText = useMemo(
    () => items.find((o) => o.id === selectedId)?.text ?? null,
    [items, selectedId]
  );

  useEffect(() => {
    // Enviamos el id si existe; si no, el texto (ExamRunner ya normaliza a id)
    onChange(selectedId ?? selectedText);
    onValidityChange(!!selectedId);
  }, [selectedId, selectedText, onChange, onValidityChange]);

  return (
    <div
      className="
        w-full min-h-[50dvh] font-inter overflow-x-hidden relative flex flex-col
        pt-0
      "
    >
      {/* Personaje + contexto */}
      <div className="flex flex-col md:flex-row items-center justify-center gap-6 md:gap-8 px-4 md:px-0 mt-1 md:mt-4">
        <div className="w-48 h-48 xs:w-56 xs:h-56 sm:w-60 sm:h-60 md:w-64 md:h-64 shrink-0 mx-auto md:mx-0">
          <RiveCharacterAnimation src={Alejito} stateMachine={RIVE_STATE_MACHINE} />
        </div>

        {contexto && (
          <motion.div
            className="relative max-w-[820px] w-full bg-white/10 backdrop-blur-sm text-white font-medium p-4 md:p-6 rounded-2xl shadow-lg border border-white/10"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <p className="text-center md:text-left text-pretty leading-relaxed">
              {contexto}
            </p>
          </motion.div>
        )}
      </div>

      {/* Enunciado */}
      <div className="flex items-center justify-center text-center px-4 py-5 md:py-6">
        <h2 className="text-[1.45rem] sm:text-[1.65rem] md:text-2xl font-bold leading-snug tracking-tight text-white max-w-6xl text-balance">
          {enunciado}
        </h2>
      </div>

      {/* Opciones */}
      <div className="w-full px-4 md:px-6 pb-12 md:pb-12 mt-1 md:mt-3">
        <div
          className="
            w-full max-w-7xl mx-auto
            grid grid-cols-1 md:grid-cols-2
            gap-y-4 md:gap-y-5 gap-x-4 md:gap-x-6
            p-5 md:p-8
            rounded-2xl
            bg-white/5 backdrop-blur-sm
            border border-white/10
            justify-items-center
          "
        >
          {items.map((op) => {
            const active = selectedId === op.id;
            return (
              <motion.button
                key={op.id}
                onClick={() => setSelectedId(op.id)}
                className={`
                  relative rounded-xl
                  w-full md:w-[700px] max-w-full
                  min-h-[112px] md:min-h-[120px] h-full
                  px-6 md:px-8 py-4 md:py-5
                  text-left text-[15px] leading-snug font-semibold
                  border transition-all duration-300
                  overflow-hidden min-w-0 break-words text-pretty
                  ${active
                    ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white border-transparent shadow-lg shadow-orange-500/30"
                    : "bg-white/5 border-white/10 text-white hover:bg-white/10"}
                `}
                whileHover={{ scale: active ? 1 : 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {/* Etiqueta letra decorativa */}
                <div
                  className={`absolute left-3 top-3 w-7 h-7 rounded-md flex items-center justify-center font-bold text-xs
                    ${active ? "bg-white/30 text-white" : "bg-white/10 text-white/70"}`}
                >
                  {op.letter}
                </div>

                <span className="relative z-10 block pl-9">{op.text}</span>

                <AnimatePresence>
                  {active && (
                    <motion.div
                      className="absolute top-3 right-3 w-6 h-6 bg-white/20 rounded-full flex items-center justify-center"
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                    >
                      <IconRegistry name="FaCheck" className="text-white text-sm" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
