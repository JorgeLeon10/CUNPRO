// apps/frontend/src/Dashboard/Materias/ContenedorPreguntas.tsx
import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { PreguntaConfig } from "@/services/semestres.config";
import type { SubmitItem } from "@/types/attempts";
import PreguntaTimerBar from "./Preguntas/PreguntaTimerBar";
import { TEMPLATE_COMPONENTS, type UiTemplate } from "./Preguntas/templates.registry";

type Props = {
  preguntas: PreguntaConfig[];
  uiTemplate: UiTemplate;                 // 'P1' | 'P2' | 'P3'
  onRachaCompleta: () => void;
  onSubmitRacha?: (items: SubmitItem[]) => void;
  limitSec?: number;                      // opcional (default 180)
};

type Respuesta = string[] | string | null;

export default function ContenedorPreguntas({
  preguntas,
  uiTemplate,
  onRachaCompleta,
  onSubmitRacha,
  limitSec = 180,
}: Props) {
  const [indexActual, setIndexActual] = useState(0);
  const [puedeContinuar, setPuedeContinuar] = useState(false);
  const [respuestaActual, setRespuestaActual] = useState<Respuesta>(null);
  const [items, setItems] = useState<SubmitItem[]>([]);
  const [questionStart, setQuestionStart] = useState<number>(Date.now());
  const [remaining, setRemaining] = useState<number>(limitSec);
  const advancingRef = useRef(false);

  const lista = preguntas ?? [];
  const pregunta = lista[indexActual];

  // Selecciona la plantilla correcta según uiTemplate + tipo de pregunta
  const Plantilla = useMemo(() => {
    if (!pregunta) return null;
    const tipo = pregunta.tipo; // 'multiple' | 'caso' | 'interactiva'
    const pack = TEMPLATE_COMPONENTS[uiTemplate];
    return pack?.[tipo] ?? null;
  }, [pregunta, uiTemplate]);

  useEffect(() => {
    setQuestionStart(Date.now());
    setRemaining(limitSec);
    advancingRef.current = false;
  }, [indexActual, limitSec]);

  useEffect(() => {
    if (!pregunta) return;
    const id = setInterval(() => {
      setRemaining((s) => (s <= 1 ? 0 : s - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [pregunta]);

  useEffect(() => {
    if (remaining === 0) {
      void avanzar(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining]);

  const avanzar = useCallback(
    async (forced = false) => {
      if (advancingRef.current) return;
      advancingRef.current = true;
      if (!pregunta) return;

      const elapsed = Math.max(0, Date.now() - questionStart);
      const currentItem: SubmitItem = {
        questionId: Number(pregunta.id),
        answerGiven: forced ? "" : (respuestaActual ?? ""),
        timeMs: elapsed,
      };
      const nextItems = [...items, currentItem];
      setItems(nextItems);
      setRespuestaActual(null);
      setPuedeContinuar(false);

      if (indexActual < lista.length - 1) {
        setIndexActual((i) => i + 1);
      } else {
        try {
          await onSubmitRacha?.(nextItems);
        } finally {
          onRachaCompleta();
        }
      }
    },
    [pregunta, questionStart, respuestaActual, items, indexActual, lista.length, onSubmitRacha, onRachaCompleta]
  );

  if (lista.length === 0) {
    return <div className="text-center text-white">No hay preguntas para esta racha.</div>;
  }

  const mm = String(Math.floor(remaining / 60)).padStart(2, "0");
  const ss = String(remaining % 60).padStart(2, "0");

  return (
    <div className="w-full overflow-hidden">
      <div className="max-w-5xl mx-auto mt-2 mb-4 px-4">
        <div className="flex items-center gap-3">
          <div className="flex-1 h-8">
            <PreguntaTimerBar totalSec={limitSec} remainingSec={remaining} className="w-full h-full" questionKey={indexActual} />
          </div>
          <div className="w-[64px] text-right font-mono text-white/90">{mm}:{ss}</div>
        </div>

        <div className="mt-1 text-center text-white/80 text-sm">
          Pregunta <span className="font-semibold">{indexActual + 1}</span> / {lista.length}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={pregunta?.id ?? `p-${indexActual}`}
          initial={{ opacity: 0, x: 100 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -100 }}
          transition={{ duration: 0.4, ease: "easeInOut" }}
        >
          {Plantilla && pregunta ? (
            <Plantilla
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              {...(pregunta as any)}                 // enunciado, contexto, items/opciones, etc.
              onChange={setRespuestaActual}
              onValidityChange={setPuedeContinuar}
            />
          ) : (
            <p className="text-white text-center">Cargando pregunta…</p>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="flex justify-center mt-8 mb-8">
        <button
          onClick={() => avanzar(false)}
          disabled={!puedeContinuar}
          className={`mx-auto block px-8 py-3 rounded-full shadow-lg transition-all transform font-bold text-lg ${
            puedeContinuar
              ? "bg-green-500 hover:bg-green-600 text-white hover:scale-105"
              : "bg-gray-600 text-gray-400 cursor-not-allowed"
          }`}
        >
          {indexActual < lista.length - 1 ? "Continuar" : "Finalizar Racha"}
        </button>
      </div>
    </div>
  );
}
