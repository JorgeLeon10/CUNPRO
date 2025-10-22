import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useRive, Layout, Fit, Alignment } from "@rive-app/react-canvas";
import IconRegistry from "@/components/Ui/IconRegistry";
import Alejito from "@/assets/Rive/RiveTransversal/05_alejito_animation_casoestudio.riv";

type OpcionObj = { id: string; text: string; letter?: string };

type Props = {
  enunciado: string;
  contexto: string;            // ← único campo de contexto
  pregunta: string;
  opciones: Array<string | OpcionObj>;
  onChange: (value: string | null) => void;
  onValidityChange: (ok: boolean) => void;
  /** SUGERIDO: id único de la pregunta para resetear estado correctamente */
  questionKey?: string | number;
};

const RIVE_STATE_MACHINE = "State Machine 1";
const COLLAPSED_PX = 110;

/* Índice → letras tipo Excel (A, B, ... Z, AA, AB, ...) */
function indexToLetters(index: number) {
  let n = index;
  let s = "";
  while (true) {
    const rem = n % 26;
    s = String.fromCharCode(65 + rem) + s; // 65 = 'A'
    n = Math.floor(n / 26) - 1;
    if (n < 0) break;
  }
  return s;
}

/* ---- Normalizador con ID único por pregunta y rawId para reportar al padre ---- */
type Normalized = { id: string; text: string; letter: string; rawId: string | null };

function useNormalizedOptions(opciones: Array<string | OpcionObj>, questionKey?: string | number) {
  return useMemo<Normalized[]>(() => {
    const qk = String(questionKey ?? "q");
    return opciones.map((op, i) => {
      if (typeof op === "string") {
        return {
          id: `${qk}-s-${i}`,        // id local único
          text: op,
          letter: indexToLetters(i),
          rawId: null,               // no viene id de backend
        };
      }
      const raw = op.id ?? `i-${i}`; // id “real” si existe
      return {
        id: `${qk}-${raw}`,          // id local único prefijado por pregunta
        text: op.text,
        letter: op.letter ?? indexToLetters(i),
        rawId: op.id ?? null,
      };
    });
  }, [opciones, questionKey]);
}

export default function CasoEstudioV3({
  enunciado,
  contexto,
  pregunta,
  opciones,
  onChange,
  onValidityChange,
  questionKey,
}: Props) {
  const items = useNormalizedOptions(opciones, questionKey);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const hasBackendIds = useMemo(
    () => opciones.some((op) => typeof op !== "string"),
    [opciones]
  );

  const selected = useMemo(() => items.find((o) => o.id === selectedId) ?? null, [items, selectedId]);
  const selectedText = selected?.text ?? null;
  const selectedRawId = selected?.rawId ?? null;

  // Rive
  const RiveCharacterAnimation = () => {
    const { RiveComponent } = useRive({
      src: Alejito,
      stateMachines: RIVE_STATE_MACHINE,
      autoplay: true,
      layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
    });
    return <RiveComponent className="w-full h-full" />;
  };

  // 👉 Emitimos: si hay IDs reales, enviamos rawId; si no, el texto
  useEffect(() => {
    const payload = hasBackendIds ? selectedRawId : selectedText;
    onChange(payload ?? null);
    onValidityChange(!!selectedId);
  }, [hasBackendIds, selectedId, selectedRawId, selectedText, onChange, onValidityChange]);

  /* ===== Contexto expandible ===== */
  const [expanded, setExpanded] = useState(false);
  const [canExpand, setCanExpand] = useState(false);
  const ctxInnerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ctxInnerRef.current;
    if (!el) return;
    const check = () => setCanExpand(el.scrollHeight > COLLAPSED_PX + 8);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, [contexto]);

  /* ===== Reset al cambiar de pregunta/opciones/key ===== */
  useEffect(() => {
    setSelectedId(null);
    setExpanded(false);
  }, [questionKey, pregunta, opciones]);

  /* ===== Si la opción seleccionada ya no existe, limpiar ===== */
  useEffect(() => {
    if (selectedId && !items.some((o) => o.id === selectedId)) {
      setSelectedId(null);
    }
  }, [items, selectedId]);

  /* Badge de letra */
  const LetterBadge = ({ letter }: { letter?: string }) => (
    <span
      className="inline-flex items-center justify-center
                 rounded-full border border-white/20 bg-white/10
                 text-[0.75rem] md:text-[0.8rem] font-extrabold w-7 h-7 md:w-8 md:h-8
                 shrink-0 select-none"
      aria-hidden
    >
      {letter}
    </span>
  );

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
          <div className="block md:hidden w-full h-52 xs:h-60 sm:h-72">
            <RiveCharacterAnimation />
          </div>
          <div className="hidden md:block w-full h-full">
            <RiveCharacterAnimation />
          </div>
        </div>

        {/* Columna derecha: contenido */}
        <div className="w-full h-full flex flex-col gap-4 md:gap-5">
          {/* Contexto (expandible si hay overflow) */}
          <motion.div
            className="w-full rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm p-4 md:p-5 text-white/90 text-pretty"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <motion.div
              initial={false}
              animate={{ height: expanded || !canExpand ? "auto" : COLLAPSED_PX }}
              transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
              className="relative overflow-hidden"
            >
              <div ref={ctxInnerRef} className="text-[0.9rem] md:text-sm leading-relaxed whitespace-pre-wrap">
                {contexto}
              </div>

              {/* Fade cuando está colapsado */}
              <AnimatePresence>
                {!expanded && canExpand && (
                  <motion.div
                    key="fade"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-b from-transparent to-[#0b1225]"
                  />
                )}
              </AnimatePresence>
            </motion.div>

            {/* Botón expandir/contraer SOLO si hay overflow */}
            {canExpand && (
              <div className="text-center mt-3 md:mt-4">
                <button
                  onClick={() => setExpanded((v) => !v)}
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-1.5 text-xs font-semibold text-blue-200 hover:bg-white/5 transition-colors"
                >
                  <span>{expanded ? "Contraer contexto" : "Expandir contexto"}</span>
                  <motion.span
                    initial={false}
                    animate={{ rotate: expanded ? 180 : 0 }}
                    transition={{ duration: 0.25 }}
                    className="inline-flex"
                  >
                    <IconRegistry name="FaChevronDown" className="text-sm md:text-base" />
                  </motion.span>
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

          {/* Opciones (con letras A, B, C...) */}
          <div className="flex-grow flex flex-col gap-2.5 md:gap-3 justify-center">
            {items.map((op) => {
              const isSelected = selectedId === op.id;
              return (
                <motion.button
                  key={op.id}  // ya incluye prefijo de questionKey
                  onClick={() => setSelectedId(op.id)}
                  aria-label={`Opción ${op.letter}: ${op.text}`}
                  className={`relative rounded-lg text-left font-semibold border-2 transition-all duration-300 w-full
                              px-4 py-3 md:p-5 text-[0.95rem] md:text-sm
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
                  <div className="flex items-start gap-3">
                    <LetterBadge letter={op.letter} />
                    <span className="text-pretty">{op.text}</span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
