// src/pages/Dashboard/Materias/Preguntas/ContenedorPreguntas.tsx
// Importa los hooks `useState` y `useMemo` de React para manejar el estado y memorizar valores.
import { useState, useMemo } from "react";
// Importa el registro de plantillas de preguntas y el tipo de dato para las preguntas.
import { PLANTILLAS } from "../../../services/registry";
import type { PreguntaConfig } from "../../../services/semestres.config";
// Importa `AnimatePresence` y `motion` de Framer Motion para animaciones de componentes que entran y salen.
import { AnimatePresence, motion } from "framer-motion";

// Define las propiedades que el componente espera recibir.
type Props = {
  preguntas: PreguntaConfig[]; // El array de preguntas para esta racha.
  onRachaCompleta: () => void; // Una función para llamar cuando la racha ha terminado.
};

// Define un tipo de dato para las posibles respuestas (string o array de strings).
type Respuesta = string[] | string | null;

// Define el componente `ContenedorPreguntas`.
export default function ContenedorPreguntas({
  preguntas,
  onRachaCompleta,
}: Props) {
  // Estado para rastrear el índice de la pregunta actual.
  const [indexActual, setIndexActual] = useState(0);
  // Estado para habilitar o deshabilitar el botón de "Continuar".
  const [puedeContinuar, setPuedeContinuar] = useState(false);
  // Estado para guardar la respuesta del usuario a la pregunta actual.
  const [respuestaActual, setRespuestaActual] = useState<Respuesta>(null);
  // Estado para guardar todas las respuestas de la racha, mapeadas por ID de pregunta.
  const [respuestas, setRespuestas] = useState<Record<string, Respuesta>>({});

  // Obtiene la pregunta actual usando el índice.
  const pregunta = preguntas?.[indexActual];

  // `useMemo` para determinar y memorizar el componente de la plantilla de la pregunta.
  // Solo se recalcula cuando la `pregunta` cambia.
  const Plantilla = useMemo(() => {
    if (!pregunta) return null;
    return PLANTILLAS[pregunta.tipo];
  }, [pregunta]);

  // Si no hay preguntas, muestra un mensaje.
  if (!preguntas || preguntas.length === 0) {
    return (
      <div className="text-center text-white">
        No hay preguntas para esta racha.
      </div>
    );
  }

  // Maneja la lógica para pasar a la siguiente pregunta o finalizar la racha.
  const handleSiguiente = () => {
    if (!pregunta) return;
    // Guarda la respuesta actual en el objeto de respuestas.
    const nextRespuestas = { ...respuestas, [pregunta.id]: respuestaActual };
    setRespuestas(nextRespuestas);
    setRespuestaActual(null);
    setPuedeContinuar(false);

    // Comprueba si hay más preguntas.
    if (indexActual < preguntas.length - 1) {
      // Si las hay, avanza al siguiente índice.
      setIndexActual((i) => i + 1);
    } else {
      // Si no, la racha ha terminado.
      console.log("Respuestas de la racha:", nextRespuestas);
      // Llama a la función del componente padre para notificar la finalización.
      onRachaCompleta();
    }
  };

  return (
    <div className="w-full overflow-hidden">
      {/* `AnimatePresence` permite animar la salida de un componente antes de que sea eliminado del DOM. */}
      <AnimatePresence mode="wait">
        <motion.div
          // `key` es crucial para que Framer Motion detecte el cambio de componente y active la animación.
          key={pregunta.id}
          initial={{ opacity: 0, x: 100 }} // Estado inicial (pregunta entra por la derecha).
          animate={{ opacity: 1, x: 0 }} // Estado animado (pregunta en el centro).
          exit={{ opacity: 0, x: -100 }} // Estado de salida (pregunta se va por la izquierda).
          transition={{ duration: 0.4, ease: "easeInOut" }}
        >
          {Plantilla && pregunta ? (
            // Renderiza la plantilla de pregunta adecuada.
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
          disabled={!puedeContinuar} // Deshabilita el botón si la respuesta no es válida.
          className={`mx-auto block px-8 py-3 rounded-full shadow-lg transition-all transform font-bold text-lg ${
            puedeContinuar
              ? "bg-green-500 hover:bg-green-600 text-white hover:scale-105"
              : "bg-gray-600 text-gray-400 cursor-not-allowed"
          }`}
        >
          {/* Cambia el texto del botón según si es la última pregunta o no. */}
          {indexActual < preguntas.length - 1 ? "Continuar" : "Finalizar Racha"}
        </button>
      </div>
    </div>
  );
}
