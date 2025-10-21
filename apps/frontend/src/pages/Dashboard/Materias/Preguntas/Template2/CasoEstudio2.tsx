// src/pages/Dashboard/Materias/Preguntas/Plantilla2/CasoEstudioV2.tsx
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import kunjr from "@/assets/Rive/cunjr_tarjetas.riv";
import { useRive, Layout, Fit, Alignment } from "@rive-app/react-canvas";
import IconRegistry from "@/components/Ui/IconRegistry";

type OpcionObj = { id: string; text: string; letter?: string };

type Props = {
  /** ÚNICO texto de contexto: largo o corto, expandible en sitio */
  contexto: string;
  /** Enunciado/pregunta */
  pregunta: string;
  /** Compatible: string[] o { id, text, letter? }[] */
  opciones: Array<string | OpcionObj>;
  /** Enviamos id si existe; si no, texto (compat) */
  onChange: (value: string | null) => void;
  onValidityChange: (ok: boolean) => void;
};

const RIVE_STATE_MACHINE = "State Machine 1";

/* -------------------- Utilidades -------------------- */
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

/* Tarjeta con flip independiente de la selección */
const FlipCard = ({
  texto,
  isSelected,
  isFlipped,
  onClick,
}: {
  texto: string;
  isSelected: boolean;
  isFlipped: boolean;
  onClick: () => void;
}) => {
  const cardVariants = { front: { rotateY: 0 }, back: { rotateY: 180 } };

  return (
    <div className="w-full h-full cursor-pointer" style={{ perspective: 1000 }} onClick={onClick}>
      <motion.div
        className="relative w-full h-full"
        style={{ transformStyle: "preserve-3d" }}
        initial={false}
        animate={isFlipped ? "back" : "front"}
        variants={cardVariants}
        transition={{ duration: 0.6 }}
      >
        {/* Frente */}
        <div
          style={{ backfaceVisibility: "hidden" }}
          className={`absolute w-full h-full rounded-3xl p-6 flex items-center justify-center text-center font-semibold border-2 transition-colors duration-300 text-sm md:text-base leading-relaxed text-pretty ${
            isSelected
              ? "border-orange-500 bg-white/10 text-white"
              : "bg-white/5 border-transparent text-white hover:bg-white/10"
          }`}
        >
          {texto}
        </div>

        {/* Reverso */}
        <div
          style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
          className="absolute w-full h-full bg-gradient-to-br from-orange-500 to-amber-500 rounded-3xl flex flex-col items-center justify-center p-6 border-2 border-orange-400"
        >
          <div className="w-64 h-64 md:w-72 md:h-72">
            <RiveCharacterAnimation src={kunjr} stateMachine={RIVE_STATE_MACHINE} />
          </div>
        </div>
      </motion.div>
    </div>
  );
};

/* Normalizador: siempre a [{id,text,letter?}] */
function useNormalizedOptions(opciones: Array<string | OpcionObj>) {
  return useMemo<OpcionObj[]>(() => {
    const asObjs = opciones.map((op, i) =>
      typeof op === "string" ? { id: `opt-${i}-${op}`, text: op } : op
    );
    return asObjs.map((o, i) => ({ ...o, letter: o.letter ?? String.fromCharCode(65 + i) }));
  }, [opciones]);
}

/* -------------------- Componente principal -------------------- */
export default function CasoEstudioV2({
  contexto,
  pregunta,
  opciones,
  onChange,
  onValidityChange,
}: Props) {
  const items = useNormalizedOptions(opciones).slice(0, 4); // UI pensada para 4 tarjetas

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [flippedIdx, setFlippedIdx] = useState<number | null>(null);

  // Compatibilidad: si vienen IDs del backend, mandamos ID; si son strings, mandamos texto
  const hasBackendIds = useMemo(() => opciones.some((op) => typeof op !== "string"), [opciones]);
  const selectedText = useMemo(() => items.find((o) => o.id === selectedId)?.text ?? null, [items, selectedId]);

  // ===== Contexto expandible (único) =====
  const [expanded, setExpanded] = useState(false);
  const COLLAPSED_PX = 70; // altura colapsada (ajústala a tu gusto)

  // Reporte de selección (sin duplicados)
  useEffect(() => {
    const payload = hasBackendIds ? selectedId : selectedText;
    onChange(payload ?? null);
    onValidityChange(!!selectedId);
  }, [hasBackendIds, selectedId, selectedText, onChange, onValidityChange]);

  // ✅ Al cambiar de pregunta o contexto, volver a contraer y limpiar selección visual
  useEffect(() => {
    setExpanded(false);
    setFlippedIdx(null);
    // (opcional) también podrías limpiar la selección:
    // setSelectedId(null);
  }, [pregunta, contexto]);

  const handleSelect = (id: string, idx: number) => {
    setSelectedId((prev) => (prev === id ? null : id));

    // feedback visual: voltear y volver
    setFlippedIdx(idx);
    const y = window.scrollY;
    requestAnimationFrame(() =>
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      window.scrollTo({ top: y, left: 0, behavior: "instant" as any })
    );
    setTimeout(() => {
      setFlippedIdx((v) => (v === idx ? null : v));
    }, 1000);
  };

  return (
    <div className="w-full mx-auto max-w-[1500px] px-4 md:px-6 py-3 md:py-4 text-white font-inter flex flex-col">
      {/* ===== Contexto (expandible, sin modal, SOLO un campo) ===== */}
      <div className="w-full rounded-2xl border border-white/10 bg-white/5 mb-5 md:mb-6 overflow-hidden">
        {/* Cabecera + botón */}
        <div className="flex items-center justify-between gap-3 p-3 md:p-4">
          <h3 className="text-sm md:text-base font-bold text-blue-100">Contexto</h3>
          <button
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 px-3 md:px-4 py-1.5 text-xs md:text-sm font-semibold text-blue-200 hover:bg-white/5 focus:outline-none focus:ring-2 focus:ring-blue-400/50"
          >
            <span>{expanded ? "Contraer" : "Expandir contexto"}</span>
            <motion.span
              initial={false}
              animate={{ rotate: expanded ? 180 : 0 }}
              transition={{ duration: 0.25 }}
              className="inline-flex"
            >
              <IconRegistry name="FiChevronDown" className="text-base md:text-lg" />
            </motion.span>
          </button>
        </div>

        {/* Contenido con animación de altura */}
        <motion.div
          initial={false}
          animate={{ height: expanded ? "auto" : COLLAPSED_PX }}
          transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
          className="relative"
        >
          <div className="px-4 md:px-6 pb-4 md:pb-6 text-[13px] md:text-base leading-relaxed text-pretty text-white/90">
            <pre className="whitespace-pre-wrap font-sans">{contexto}</pre>
          </div>

          {/* Fade cuando está colapsado */}
          <AnimatePresence>
            {!expanded && (
              <motion.div
                key="fade"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-b from-transparent to-[#0b1225]"
              />
            )}
          </AnimatePresence>
    </motion.div>
      </div>

      {/* ===== Pregunta ===== */}
      <motion.div
        className="w-full rounded-2xl border border-blue-400/40 bg-blue-900/40 shadow-[0_0_40px_rgba(59,130,246,0.25)] p-4 md:p-6 mb-6 md:mb-8"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <h2 className="text-center text-base md:text-lg font-bold tracking-[0.2px] text-blue-100 text-balance">
          {pregunta}
        </h2>
      </motion.div>

      {/* ===== Opciones ===== */}
      <div className="flex-grow grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-7 pb-6 md:pb-8">
        {items.map((op, idx) => (
          <motion.div
            key={op.id}
            className="h-72 md:h-[26rem]"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 + idx * 0.08 }}
          >
            <FlipCard
              texto={op.text}
              isSelected={selectedId === op.id}
              isFlipped={flippedIdx === idx}
              onClick={() => handleSelect(op.id, idx)}
            />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
