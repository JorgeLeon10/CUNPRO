// src/pages/Dashboard/Materias/Preguntas/ContenedorPreguntas.tsx
import { useState, useMemo } from 'react';
import { PLANTILLAS } from '../../../services/registry';
import type { PreguntaConfig } from '../../../services/semestres.config';
import { AnimatePresence, motion } from 'framer-motion';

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

  const pregunta = preguntas?.[indexActual];

  const Plantilla = useMemo(() => {
    if (!pregunta) return null;
    return PLANTILLAS[pregunta.tipo];
  }, [pregunta]);

  if (!preguntas || preguntas.length === 0) {
    return <div className="text-center text-white">No hay preguntas para esta racha.</div>;
  }

  const handleSiguiente = () => {
    if (!pregunta) return;
    const nextRespuestas = { ...respuestas, [pregunta.id]: respuestaActual };
    setRespuestas(nextRespuestas);
    setRespuestaActual(null);
    setPuedeContinuar(false);

    if (indexActual < preguntas.length - 1) {
      setIndexActual(i => i + 1);
    } else {
      // Al llegar al final, llamamos a la función que nos pasó MateriaView.
      console.log('Respuestas de la racha:', nextRespuestas);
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
              {...pregunta} 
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
              ? 'bg-green-500 hover:bg-green-600 text-white hover:scale-105'
              : 'bg-gray-600 text-gray-400 cursor-not-allowed'
          }`}
        >
          {indexActual < preguntas.length - 1 ? 'Continuar' : 'Finalizar Racha'}
        </button>
      </div>
    </div>
  );
}
