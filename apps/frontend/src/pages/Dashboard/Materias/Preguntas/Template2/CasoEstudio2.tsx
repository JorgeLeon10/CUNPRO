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
  /** ⚠️ NUEVO: id estable por pregunta (p.ej., question.id del backend) */
  questionKey?: string | number;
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

/* Normalizador con IDs únicos por pregunta */
function useNormalizedOptions(
  opciones: Array<string | OpcionObj>,
  questionKey?: string | number
) {
  return useMemo<OpcionObj[]>(() => {
    // 1) Pasar todo a objeto
    const objs = opciones.map((op, i) =>
      typeof op === "string" ? { id: `s-${i}`, text: op } : op
    );
    // 2) Forzar IDs únicos por pregunta (prefijo con questionKey)
    return objs.map((o, i) => ({
      id: `${questionKey ?? "q"}-opt-${o.id || i}`,
      text: o.text,
      letter: o.letter ?? String.fromCharCode(65 + i),
    }));
  }, [opciones, questionKey]);
}

/* -------------------- Componente principal -------------------- */
export default function CasoEstudioV2({
  contexto,
  pregunta,
  opciones,
  onChange,
  onValidityChange,
  questionKey,
}: Props) {
  const items = useNormalizedOptions(opciones, questionKey).slice(0, 4); // UI para 4 tarjetas

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [flippedIdx, setFlippedIdx] = useState<number | null>(null);

  // ¿Las opciones traen IDs "reales" del backend?
  const hasBackendIds = useMemo(
    () => opciones.some((op) => typeof op !== "string"),
    [opciones]
  );
  const selectedText = useMemo(
    () => items.find((o) => o.id === selectedId)?.text ?? null,
    [items, selectedId]
  );

  // Reporte de selección
  useEffect(() => {
    const payload = hasBackendIds ? selectedId : selectedText;
    onChange(payload ?? null);
    onValidityChange(!!selectedId);
  }, [hasBackendIds, selectedId, selectedText, onChange, onValidityChange]);

  // ✅ RESET DURO AL CAMBIAR PREGUNTA/OPCIONES/KEY (limpia selección y flip)
  useEffect(() => {
    setSelectedId(null);
    setFlippedIdx(null);
  }, [questionKey, pregunta, opciones]);

  // ✅ Si la opción seleccionada ya no existe (p.ej. nuevas opciones), limpiar
  useEffect(() => {
    if (selectedId && !items.some((o) => o.id === selectedId)) {
      setSelectedId(null);
    }
  }, [items, selectedId]);

  const handleSelect = (id: string, idx: number) => {
    setSelectedId((prev) => (prev === id ? null : id));

    // feedback visual: flip corto
    setFlippedIdx(idx);
    setTimeout(() => setFlippedIdx((v) => (v === idx ? null : v)), 1000);
  };

  const COLLAPSED_PX = 70;

  return (
    <div className="w-full mx-auto max-w-[1500px] px-4 md:px-6 py-3 md:py-4 text-white font-inter flex flex-col">
      {/* ===== Contexto  ===== */}
      <ContextPanel contexto={contexto} collapsedPx={COLLAPSED_PX} />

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
            key={`${questionKey ?? "q"}-${op.id}`}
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

/* ---- Contexto con expand/contraer (extraído para claridad) ---- */
function ContextPanel({ contexto, collapsedPx }: { contexto: string; collapsedPx: number }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="w-full rounded-2xl border border-white/10  mb-5 md:mb-6 overflow-hidden">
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
            <IconRegistry name="FaChevronDown" className="text-base md:text-lg" />
          </motion.span>
        </button>
      </div>

      <motion.div
        initial={false}
        animate={{ height: expanded ? "auto" : collapsedPx }}
        transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
        className="relative"
      >
        <div className="px-4 md:px-6 pb-4 md:pb-6 text-[13px] md:text-base leading-relaxed text-pretty text-white/90">
          <pre className="whitespace-pre-wrap font-sans">{contexto}</pre>
        </div>

        <AnimatePresence>
          {!expanded && (
            <motion.div
              key="fade"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-b from-transparent to-[#0000007a]"
            />
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

/* ---- FlipCard (igual a tu versión) ---- */
function FlipCard({
  texto,
  isSelected,
  isFlipped,
  onClick,
}: {
  texto: string;
  isSelected: boolean;
  isFlipped: boolean;
  onClick: () => void;
}) {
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
}
