import { useState, useMemo } from "react";
import { PLANTILLAS, type TipoPlantilla } from "../../../services/registry";
import type { PreguntaConfig } from "../../../services/semestres.config";
import { AnimatePresence, motion } from "framer-motion";

type Props = {
  preguntas: PreguntaConfig[];
  onRachaCompleta: () => void;
};

type Respuesta = string[] | string | null;

export default function ContenedorPreguntas({ preguntas, onRachaCompleta }: Props) {
  const [indexActual, setIndexActual] = useState(0);
  const [puedeContinuar, setPuedeContinuar] = useState(false);
  const [respuestaActual, setRespuestaActual] = useState<Respuesta>(null);
  const [respuestas, setRespuestas] = useState<Record<string, Respuesta>>({});

  const lista = preguntas ?? [];
  const pregunta = lista[indexActual];

  const Plantilla = useMemo(() => {
    if (!pregunta) return null;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const key = (pregunta as any).tipo as TipoPlantilla;
    return key && PLANTILLAS[key] ? PLANTILLAS[key] : null;
  }, [pregunta]);

  if (lista.length === 0) {
    return <div className="text-center text-white">No hay preguntas para esta racha.</div>;
  }

  const handleSiguiente = () => {
    if (!pregunta) return;
    const next = { ...respuestas, [pregunta.id]: respuestaActual };
    setRespuestas(next);
    setRespuestaActual(null);
    setPuedeContinuar(false);

    if (indexActual < lista.length - 1) {
      setIndexActual((i) => i + 1);
    } else {
      // En este punto podrías enviar `next` al backend si lo necesitas.
      onRachaCompleta();
    }
  };

  return (
    <div className="w-full overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.div
          key={pregunta.id}
          initial={{ opacity: 0, x: 100 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -100 }}
          transition={{ duration: 0.4, ease: "easeInOut" }}
        >
          {Plantilla && pregunta ? (
            <Plantilla
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              {...(pregunta as any)}
              onChange={setRespuestaActual}
              onValidityChange={setPuedeContinuar}
            />
          ) : (
            <p className="text-white text-center">Cargando pregunta...</p>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="flex justify-center mt-8 mb-8">
        <button
          onClick={handleSiguiente}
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
