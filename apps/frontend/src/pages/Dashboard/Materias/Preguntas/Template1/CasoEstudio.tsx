// src/pages/Dashboard/Materias/Preguntas/CasoEstudio.tsx
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useRive, Layout, Fit, Alignment } from "@rive-app/react-canvas";
import Alejito from "@/assets/Rive/RiveTransversal/06_alejito_template1_opcionmultiple.riv";
import IconRegistry from "@/components/Ui/IconRegistry";

type OpcionObj = { id: string; text: string };

type Props = {
  contexto: string;
  pregunta: string;
  contextoAmpliado?: string;
  /** 👇 Compatible: acepta string[] o {id,text}[] */
  opciones: Array<string | OpcionObj>;
  /** onChange seguirá recibiendo string; si hay IDs reales, enviamos ese ID crudo */
  onChange: (value: string | null) => void;
  onValidityChange: (ok: boolean) => void;
  /** ⚠️ NUEVO: id estable por pregunta (p.ej. question.id del backend) */
  questionKey?: string | number;
};

const RIVE_STATE_MACHINE = "State Machine 1";

/* ------------ Componente Rive (sin cambios) ------------- */
const RiveCharacterAnimation = ({ src, stateMachine }: { src: string; stateMachine: string }) => {
  const { RiveComponent } = useRive({
    src,
    stateMachines: stateMachine,
    autoplay: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
  });
  return <RiveComponent className="w-full h-full" />;
};

/* ------------ Normalizador de opciones -------------
   - Genera un id único por pregunta (prefijo con questionKey)
   - Conserva el id original (rawId) si venía del backend
*/
type NormalizedOpt = { id: string; text: string; rawId: string | null };

function useNormalizedOptions(opciones: Array<string | OpcionObj>, questionKey?: string | number) {
  return useMemo<NormalizedOpt[]>(() => {
    const qk = String(questionKey ?? "q");
    return opciones.map((op, i) => {
      if (typeof op === "string") {
        const rawId = null;
        const prefixed = `${qk}-s-${i}`; // id único local
        return { id: prefixed, text: op, rawId };
      }
      const rawId = op.id ?? `i-${i}`;
      const prefixed = `${qk}-${rawId}`; // id único local con prefijo de pregunta
      return { id: prefixed, text: op.text, rawId };
    });
  }, [opciones, questionKey]);
}

/* ------------ Componente Principal ------------- */
export default function CasoEstudio({
  contexto,
  pregunta,
  contextoAmpliado,
  opciones,
  onChange,
  onValidityChange,
  questionKey,
}: Props) {
  const items = useNormalizedOptions(opciones, questionKey);

  const hasBackendIds = useMemo(
    () => opciones.some((op) => typeof op !== "string"),
    [opciones]
  );

  // Guardamos la selección por ID (ID local prefijado para UI)
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Texto visible y rawId (para reportar al padre si aplica)
  const selected = useMemo(
    () => items.find((o) => o.id === selectedId) ?? null,
    [items, selectedId]
  );
  const selectedText = selected?.text ?? null;
  const selectedRawId = selected?.rawId ?? null;

  // Emitir al padre:
  // - Si hay IDs reales: mandamos rawId (el del backend).
  // - Si no: mandamos el texto.
  useEffect(() => {
    const payload = hasBackendIds ? selectedRawId : selectedText;
    onChange(payload ?? null);
    onValidityChange(!!selectedId);
  }, [hasBackendIds, selectedId, selectedRawId, selectedText, onChange, onValidityChange]);

  // Estado del acordeón de contexto
  const [isContextOpen, setIsContextOpen] = useState(false);

  // ✅ RESET al cambiar pregunta/opciones/key
  useEffect(() => {
    setSelectedId(null);
    setIsContextOpen(false);
  }, [questionKey, pregunta, opciones]);

  // ✅ Si la opción seleccionada ya no existe (p.ej. cambiaron items), limpiar
  useEffect(() => {
    if (selectedId && !items.some((o) => o.id === selectedId)) {
      setSelectedId(null);
    }
  }, [items, selectedId]);

  return (
    <div className="w-full max-w-5xl mx-auto py-8 px-4 font-inter">
      {/* CONTEXTO DESPLEGABLE */}
      <motion.div
        layout
        className="
          relative mb-8 overflow-hidden rounded-2xl
          bg-[#080f2c]
          ring-1 ring-blue-500/20
          shadow-[0_8px_30px_-12px_rgba(59,130,246,0.25)]
        "
      >
        <ContextHeader
          contextoVisibleKey={`caso-contexto-${questionKey ?? "q"}`}
          isOpen={isContextOpen}
          onToggle={() => setIsContextOpen((v) => !v)}
        >
          <div className="w-12 h-12 md:w-14 md:h-14 shrink-0 rounded-full p-1 bg-blue-950/30 ring-1 ring-blue-500/15 flex items-center justify-center">
            <RiveCharacterAnimation src={Alejito} stateMachine={RIVE_STATE_MACHINE} />
          </div>
        </ContextHeader>

        <ContextContent isOpen={isContextOpen} contextoVisibleKey={`caso-contexto-${questionKey ?? "q"}`}>
          <div className="px-5 md:px-6 py-5 space-y-4 border-t border-blue-500/10">
            <p className="text-slate-100 leading-relaxed text-pretty">{contexto}</p>

            {!!contextoAmpliado && (
              <div className="pt-4">
                <div className="h-px w-full bg-blue-500/20 mb-3" />
                <h4 className="font-semibold text-blue-200 mb-2">Detalles adicionales</h4>
                <div className="text-blue-300 text-sm space-y-3 leading-relaxed">
                  {contextoAmpliado.split(/\n{2,}/).map((p, idx) => (
                    <p key={`${questionKey ?? "q"}-p-${idx}`}>{p}</p>
                  ))}
                </div>
              </div>
            )}
          </div>
        </ContextContent>
      </motion.div>

      {/* PREGUNTA Y OPCIONES */}
      <motion.div layout>
        <h2 className="text-2xl md:text-md font-bold text-white text-balance text-center mb-8">
          {pregunta}
        </h2>

        <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((op, i) => {
            const active = selectedId === op.id;
            const letra = String.fromCharCode(65 + i); // A, B, C...
            return (
              <motion.button
                key={op.id} // ya viene prefijado con questionKey, es único
                onClick={() => setSelectedId(op.id)}
                className={`relative rounded-xl p-5 text-left transition-all duration-300 border-2 min-h-[80px] flex items-start gap-4 ${
                  active
                    ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white border-transparent shadow-lg shadow-orange-500/30"
                    : "bg-white/5 border-white/10 text-white hover:bg-white/10 hover:border-white/20"
                }`}
                whileHover={{ scale: active ? 1 : 1.03 }}
                whileTap={{ scale: 0.98 }}
              >
                <div
                  className={`shrink-0 w-8 h-8 rounded-md flex items-center justify-center font-bold text-sm transition-colors duration-300 ${
                    active ? "bg-white/30 text-white" : "bg-white/10 text-white/70"
                  }`}
                >
                  {letra}
                </div>
                <span className="text-pretty font-semibold pt-1">{op.text}</span>

                <AnimatePresence>
                  {active && (
                    <motion.div
                      className="absolute -top-3 -right-3 w-7 h-7 bg-white rounded-full flex items-center justify-center shadow-lg border-2 border-amber-500"
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                      transition={{ type: "spring", stiffness: 300, damping: 15 }}
                    >
                      <IconRegistry name="FaCheck" className="text-amber-600 text-base" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.button>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}

/* ====== Subcomponentes del bloque de contexto ====== */
function ContextHeader({
  children,
  contextoVisibleKey,
  isOpen,
  onToggle,
}: {
  children: React.ReactNode;
  contextoVisibleKey: string;
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      onClick={onToggle}
      className="
        w-full p-4 md:p-5 text-left
        flex items-center justify-between gap-4
        hover:bg-blue-950/20 transition-colors
      "
      aria-expanded={isOpen}
      aria-controls={contextoVisibleKey}
    >
      <div className="flex items-center gap-4">
        {children}
        <div className="min-w-0">
          <h3 className="font-semibold text-slate-100 leading-none">Caso de Estudio</h3>
          <p className="mt-1 text-xs md:text-sm text-blue-300">
            {isOpen ? "Ocultar contexto" : "Toca para ver el contexto"}
          </p>
        </div>
      </div>

      <motion.span
        animate={{ rotate: isOpen ? 180 : 0 }}
        transition={{ duration: 0.2 }}
        className="text-blue-300/80 text-xl"
      >
        <IconRegistry name="FaChevronDown" />
      </motion.span>
    </button>
  );
}

function ContextContent({
  children,
  isOpen,
  contextoVisibleKey,
}: {
  children: React.ReactNode;
  isOpen: boolean;
  contextoVisibleKey: string;
}) {
  return (
    <AnimatePresence initial={false}>
      {isOpen && (
        <motion.div
          id={contextoVisibleKey}
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.28, ease: "easeInOut" }}
          className="overflow-hidden"
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
