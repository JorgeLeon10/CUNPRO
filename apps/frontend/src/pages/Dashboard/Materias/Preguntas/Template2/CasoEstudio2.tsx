// src/pages/Dashboard/Materias/Preguntas/Plantilla2/CasoEstudioV2.tsx
import { useEffect, useMemo, useState } from "react";
import ReactDOM from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import kunjr from "@/assets/Rive/cunjr_tarjetas.riv";
import { useRive, Layout, Fit, Alignment } from "@rive-app/react-canvas";
import IconRegistry from "@/components/Ui/IconRegistry";

type OpcionObj = { id: string; text: string; letter?: string };

type Props = {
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

// Personaje dentro de la tarjeta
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

// Tarjeta con flip independiente de la selección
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
    // si no viene letter desde el mapper, asignamos A,B,C,D según orden (ya barajado)
    return asObjs.map((o, i) => ({ ...o, letter: o.letter ?? String.fromCharCode(65 + i) }));
  }, [opciones]);
}

export default function CasoEstudioV2({
  contexto,
  pregunta,
  contextoAmpliado,
  opciones,
  onChange,
  onValidityChange,
}: Props) {
  const items = useNormalizedOptions(opciones).slice(0, 4); // UI pensada para 4 tarjetas
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mostrarMas, setMostrarMas] = useState(false);

  const hasBackendIds = useMemo(
  () => opciones.some((op) => typeof op !== "string"),
  [opciones]
);

  // índice de la tarjeta que se está volteando temporalmente
  const [flippedIdx, setFlippedIdx] = useState<number | null>(null);

  // Texto seleccionado (por compat si hiciera falta)
  const selectedText = useMemo(
    () => items.find((o) => o.id === selectedId)?.text ?? null,
    [items, selectedId]
  );

  useEffect(() => {
  // Si las opciones vienen como objetos con id (desde el BE) → manda ID
  // Si solo vienen strings (el normalizador creó opt-… internos) → manda TEXTO
  const payload = hasBackendIds ? selectedId : selectedText;
  onChange(payload ?? null);
  onValidityChange(!!selectedId);
}, [hasBackendIds, selectedId, selectedText, onChange, onValidityChange]);

  useEffect(() => {
    // Enviamos el id si existe; si no, el texto (ExamRunner ya normaliza a id si llega texto)
    onChange(selectedId ?? selectedText);
    onValidityChange(!!selectedId);
  }, [selectedId, selectedText, onChange, onValidityChange]);

  const handleSelect = (id: string, idx: number) => {
    setSelectedId((prev) => (prev === id ? null : id));

    // feedback visual: voltear y volver
    setFlippedIdx(idx);

    // evitar “salto” de scroll en algunos móviles durante el transform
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
      {/* Contexto principal */}
      <motion.div
        className="w-full rounded-2xl border border-white/10 bg-white/5 p-4 md:p-6 text-[13px] md:text-base leading-relaxed text-pretty text-white/90 mb-5 md:mb-6"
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

      {/* Caja de la pregunta */}
      <motion.div
        className="w-full rounded-2xl border border-blue-400/40 bg-blue-900/40 shadow-[0_0_40px_rgba(59,130,246,0.25)] p-4 md:p-6 mb-6 md:mb-8"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <h2 className="text-center text-base md:text-lg font-bold tracking-[0.2px] text-blue-100 text-balance">
          {pregunta}
        </h2>
      </motion.div>

      {/* Grid de opciones */}
      <div className="flex-grow grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-7 pb-6 md:pb-8">
        {items.map((op, idx) => (
          <motion.div
            key={op.id}
            className="h-72 md:h-[26rem]"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 + idx * 0.1 }}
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

      {/* Modal “Leer más” */}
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
                style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}
              >
                <div className="mb-3 md:mb-4 flex items-center justify-between">
                  <h3 className="text-base md:text-xl font-bold">Contexto ampliado</h3>
                  <button
                    onClick={() => setMostrarMas(false)}
                    className="text-white/70 hover:text-white"
                    aria-label="Cerrar"
                  >
                    <IconRegistry name="FaTimes" className="text-xl md:text-2xl" />
                  </button>
                </div>

                <p className="text-sm md:text-base text-white/85 leading-relaxed">{contextoAmpliado}</p>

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
