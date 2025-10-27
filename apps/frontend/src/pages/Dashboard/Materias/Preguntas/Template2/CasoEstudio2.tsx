import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import kunjr from "@/assets/Rive/cunjr_tarjetas.riv";
import { useRive, Layout, Fit, Alignment } from "@rive-app/react-canvas";
import IconRegistry from "@/components/Ui/IconRegistry";

type OpcionObj = { id: string; text: string; letter?: string };

type Props = {
  /** Texto de contexto (largo o corto), expandible */
  contexto: string;
  /** Enunciado / pregunta principal */
  pregunta: string;
  /** Puede ser string[] o { id, text, letter? }[] */
  opciones: Array<string | OpcionObj>;
  /** Emitimos id si existe, si no texto (compatibilidad FE/BE) */
  onChange: (value: string | null) => void;
  onValidityChange: (ok: boolean) => void;
  /** id estable por pregunta (por ej. question.id del backend) */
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

/**
 * Normaliza las opciones para que SIEMPRE tengamos:
 * - id único estable (prefijo con questionKey)
 * - text
 * - letter ("A", "B", "C", "D")
 */
function useNormalizedOptions(
  opciones: Array<string | OpcionObj>,
  questionKey?: string | number
) {
  return useMemo<OpcionObj[]>(() => {
    // Paso 1: todo a objeto común
    const objs = opciones.map((op, i) =>
      typeof op === "string" ? { id: `s-${i}`, text: op } : op
    );

    // Paso 2: forzar IDs únicos por pregunta y asignar letra
    return objs.map((o, i) => ({
      id: `${questionKey ?? "q"}-opt-${o.id || i}`,
      text: o.text,
      letter: o.letter ?? String.fromCharCode(65 + i), // 65 = "A"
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
  const items = useNormalizedOptions(opciones, questionKey).slice(0, 4); // restringimos a 4 opciones A-D

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [flippedIdx, setFlippedIdx] = useState<number | null>(null);

  // ¿Las opciones venían como objetos (con id real)? -> entonces mandamos ese id. Si eran strings, mandamos texto.
  const hasBackendIds = useMemo(
    () => opciones.some((op) => typeof op !== "string"),
    [opciones]
  );

  const selectedText = useMemo(
    () => items.find((o) => o.id === selectedId)?.text ?? null,
    [items, selectedId]
  );

  // Reportar cambio hacia el padre
  useEffect(() => {
    const payload = hasBackendIds ? selectedId : selectedText;
    onChange(payload ?? null);
    onValidityChange(!!selectedId);
  }, [hasBackendIds, selectedId, selectedText, onChange, onValidityChange]);

  // Reset cuando cambia de pregunta
  useEffect(() => {
    setSelectedId(null);
    setFlippedIdx(null);
  }, [questionKey, pregunta, opciones]);

  // Limpieza si la opción seleccionada ya no existe
  useEffect(() => {
    if (selectedId && !items.some((o) => o.id === selectedId)) {
      setSelectedId(null);
    }
  }, [items, selectedId]);

  function handleSelect(id: string, idx: number) {
    setSelectedId((prev) => (prev === id ? null : id));

    // feedback visual corto con flip
    setFlippedIdx(idx);
    setTimeout(
      () => setFlippedIdx((v) => (v === idx ? null : v)),
      1000
    );
  }

  const COLLAPSED_PX = 50;

  return (
    <div className="w-full mx-auto max-w-full px-4 md:px-6 py-3 md:py-4 text-white font-inter flex flex-col">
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

      {/* ===== Opciones A / B / C / D ===== */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-7 pb-6 md:pb-8">
        {items.map((op, idx) => (
          <motion.div
            key={`${questionKey ?? "q"}-${op.id}`}
            className="h-72 md:h-[26rem]"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 + idx * 0.08 }}
          >
            <FlipCard
              letra={op.letter ?? String.fromCharCode(65 + idx)}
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

/* ---- Contexto expandible ---- */
function ContextPanel({ contexto, collapsedPx }: { contexto: string; collapsedPx: number }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <section
      className={[
        "w-full mb-6 md:mb-8 overflow-hidden rounded-2xl",
        // Fondo claro con tinte azul + leve blur
        "bg-[linear-gradient(180deg,rgba(56,189,248,.10),rgba(99,102,241,.10))] backdrop-blur-md",
        // Borde/ring azulados (no tan oscuros)
        "border border-blue-200/30 ring-1 ring-inset ring-blue-300/20",
        // Sombra suave
        "shadow-[0_12px_30px_-12px_rgba(2,6,23,0.25)]",
      ].join(" ")}
    >
      {/* Header sticky claro */}
      <div className="sticky top-0 z-10 bg-white/20 backdrop-blur-md supports-[backdrop-filter]:backdrop-blur-md">
        <div className="flex items-center justify-between p-3 md:p-4 border-b border-blue-200/30">
          <h3 className="text-[13px] md:text-sm font-semibold tracking-wide text-slate-50/90 uppercase drop-shadow-sm">
            Contexto
          </h3>

          <button
            onClick={() => setExpanded(v => !v)}
            aria-expanded={expanded}
            className={[
              "inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs md:text-sm font-medium",
              "text-slate-50/95 border border-blue-200/30",
              "bg-white/10 hover:bg-white/20",
              "focus:outline-none focus:ring-2 focus:ring-sky-300/40",
              "transition-colors",
            ].join(" ")}
          >
            <span>{expanded ? "Ocultar Contexto" : "Mostrar Contexto"}</span>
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
      </div>

      {/* Contenido con borde lateral en gradiente (cian → índigo) */}
      <motion.div
        initial={false}
        animate={{ height: expanded ? "auto" : collapsedPx }}
        transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
        className="relative"
      >
        <div
          className="px-4 md:px-6 py-4 md:py-6 text-[13px] md:text-base leading-relaxed text-slate-50/95"
          style={{
            borderLeft: "2px solid",
            borderImage:
              "linear-gradient(to bottom, rgba(30,64,175,.85), rgba(55,48,163,.85)) 1",
          }}
        >
          <pre className="whitespace-pre-wrap font-sans">{contexto}</pre>
        </div>

        {/* Desvanecido inferior más claro (sin oscurecer tanto) */}
        <AnimatePresence>
          {!expanded && (
            <motion.div
              key="mask"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-[linear-gradient(180deg,rgba(0,0,0,0),rgba(30,58,138,0.25))]"
            />
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}

/* ---- Tarjeta seleccionable flip + letra ---- */
function FlipCard({
  letra,
  texto,
  isSelected,
  isFlipped,
  onClick,
}: {
  letra: string;
  texto: string;
  isSelected: boolean;
  isFlipped: boolean;
  onClick: () => void;
}) {
  const cardVariants = {
    front: { rotateY: 0 },
    back: { rotateY: 180 },
  };

  const baseFrontStyles = `
    absolute w-full h-full rounded-3xl p-6 flex flex-col
    text-white transition-colors duration-300
    border-2
  `;

  const stateFrontStyles = isSelected
    ? "border-orange-500 bg-white/10 shadow-[0_0_20px_rgba(251,146,60,0.5)]"
    : "border-transparent bg-white/5 hover:bg-white/10 shadow-[0_0_20px_rgba(0,0,0,0.4)]";

  return (
    <div
      className="w-72 h-96 cursor-pointer"
      style={{ perspective: 1000 }}
      onClick={onClick}
    >
      <motion.div
        className="relative w-full h-full"
        style={{ transformStyle: "preserve-3d" }}
        initial={false}
        animate={isFlipped ? "back" : "front"}
        variants={cardVariants}
        transition={{ duration: 0.6 }}
      >
        {/* FRONT: letra + texto */}
        <div
          style={{ backfaceVisibility: "hidden" }}
          className={`${baseFrontStyles} ${stateFrontStyles}`}
        >
          {/* letra (A/B/C/D) en la esquina */}
          <div className="flex items-start justify-between mb-4">
            <span
              className={`
                inline-flex items-center justify-center
                rounded-full px-3 py-1
                text-xs font-bold font-mono leading-none
                ${isSelected
                  ? "bg-orange-500 text-black shadow-[0_0_12px_rgba(251,146,60,0.8)]"
                  : "bg-white/10 text-white/90 border border-white/20"}
              `}
            >
              {letra}
            </span>
          </div>

          {/* texto de la opción */}
          <div className="flex-1 flex items-center justify-center text-center font-semibold text-sm md:text-base leading-relaxed text-pretty">
            {texto}
          </div>
        </div>

        {/* BACK: animación Rive */}
        <div
          style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
          className="
            absolute w-full h-full
            bg-gradient-to-br from-orange-500 to-amber-500
            rounded-3xl flex flex-col items-center justify-center
            p-6 border-2 border-orange-400
            shadow-[0_30px_60px_rgba(251,146,60,0.5)]
          "
        >
          <div className="w-24 h-24 md:w-32 md:h-32 lg:w-64 lg:h-64">
            <RiveCharacterAnimation src={kunjr} stateMachine={RIVE_STATE_MACHINE} />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
