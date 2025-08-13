// src/pages/Dashboard/Materias/Preguntas/ContenedorPreguntas.tsx
import { useState } from 'react';
import Interactiva from './Preguntas/interactiva';
import Opcionmultiple from './Preguntas/Opcionmultiple';
import CasoEstudio from './Preguntas/CasoEstudio';
import type { Pregunta, PreguntaMultiple, PreguntaCaso } from '../../../types/preguntas';

type Props = { preguntas: Pregunta[] };
type Respuesta = string[] | string | null;

export default function ContenedorPreguntas({ preguntas }: Props) {
  const [indexActual, setIndexActual] = useState(0);
  const [puedeContinuar, setPuedeContinuar] = useState(false);
  const [respuestaActual, setRespuestaActual] = useState<Respuesta>(null);
  const [respuestas, setRespuestas] = useState<Record<string, Respuesta>>({});

  if (!preguntas || preguntas.length === 0) {
    return <div className="text-center text-white">No hay preguntas para esta materia.</div>;
  }

  const pregunta = preguntas[indexActual];

  const handleSiguiente = () => {
    const nextRespuestas = { ...respuestas, [pregunta.id]: respuestaActual };
    setRespuestas(nextRespuestas);
    setRespuestaActual(null);
    setPuedeContinuar(false);

    if (indexActual < preguntas.length - 1) {
      setIndexActual((i) => i + 1);
    } else {
      console.log('Respuestas del usuario:', nextRespuestas);
      alert('¡Has completado todas las preguntas!');
    }
  };

  const contenido = (() => {
    switch (pregunta.tipo) {
      case 'interactiva':
        return (
          <Interactiva
            key={pregunta.id}
            enunciado={pregunta.enunciado}
            opciones={pregunta.opciones}
            onChange={setRespuestaActual}
            onValidityChange={setPuedeContinuar}
          />
        );
      case 'multiple': {
        const pm = pregunta as PreguntaMultiple;
        return (
          <Opcionmultiple
            key={pm.id}
            enunciado={pm.enunciado}
            contexto={pm.contexto}
            opciones={pm.opciones}
            onChange={setRespuestaActual}
            onValidityChange={setPuedeContinuar}
          />
        );
      }
      case 'caso': {
        const pc = pregunta as PreguntaCaso;
        return (
          <CasoEstudio
            key={pc.id}
            enunciado={pc.enunciado}
            texto={pc.texto}
            contextoAmpliado={pc.contextoAmpliado}
            opciones={pc.opciones}
            onChange={setRespuestaActual}
            onValidityChange={setPuedeContinuar}
          />
        );
      }
      default:
        return <p>Tipo de pregunta no soportado.</p>;
    }
  })();

  return (
    <div>
      <div className="mb-5">{contenido}</div>

      {/* Botón continuar centralizado */}
      <div className="flex justify-center mt-15 mb-8">
        <button
          onClick={handleSiguiente}
          disabled={!puedeContinuar}
          className={`mx-auto block px-6 py-3 rounded-md shadow-md transition font-bold
            ${puedeContinuar
              ? 'bg-green-500 hover:bg-green-600 text-white hover:scale-105'
              : 'bg-gray-400 text-gray-200 cursor-not-allowed'}
          `}
        >
          Continuar
        </button>
      </div>
    </div>
  );
}

