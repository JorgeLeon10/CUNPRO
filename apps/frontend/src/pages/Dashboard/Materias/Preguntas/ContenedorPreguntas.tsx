// src/pages/Dashboard/Preguntas/ContenedorPreguntas.tsx
import React, { useState } from 'react';
import Interactiva from './interactiva';
import Opcionmultiple from './Opcionmultiple';
import CasoEstudio from './CasoEstudio';

type PreguntaInteractiva = {
  id: string;
  tipo: 'interactiva';
  enunciado: string;
  opciones: { id: string; label: string; icon: string }[];
  respuestaCorrecta: string[];
};

type PreguntaMultiple = {
  id: string;
  tipo: 'multiple';
  enunciado: string;
  opciones: string[];
  respuestaCorrecta: string;
};

type PreguntaCaso = {
  id: string;
  tipo: 'caso';
  enunciado: string;
  texto: string;
  opciones: string[];
  respuestaCorrecta: string;
};

type Pregunta = PreguntaInteractiva | PreguntaMultiple | PreguntaCaso;

const ContenedorPreguntas = ({ preguntas }: { preguntas: Pregunta[] }) => {
  const [indexActual, setIndexActual] = useState(0);

  const preguntaActual = preguntas[indexActual];
  const total = preguntas.length;

  const handleSiguiente = () => {
    if (indexActual < total - 1) {
      setIndexActual(indexActual + 1);
    } else {
      alert('¡Has completado todas las preguntas!');
      // Aquí puedes navegar, guardar resultados, etc.
    }
  };

  const renderPregunta = () => {
    switch (preguntaActual.tipo) {
      case 'interactiva':
        return (
          <Interactiva
            enunciado={preguntaActual.enunciado}
            opciones={preguntaActual.opciones}
            respuestaCorrecta={preguntaActual.respuestaCorrecta}
          />
        );
      case 'multiple':
        return (
          <Opcionmultiple
            enunciado={preguntaActual.enunciado}
            opciones={preguntaActual.opciones}
            respuestaCorrecta={preguntaActual.respuestaCorrecta}
          />
        );
      case 'caso':
        return (
          <CasoEstudio
            enunciado={preguntaActual.enunciado}
            texto={preguntaActual.texto}
            opciones={preguntaActual.opciones}
            respuestaCorrecta={preguntaActual.respuestaCorrecta}
          />
        );
      default:
        return <p>Tipo de pregunta no soportado</p>;
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto">
      {/* Barra de progreso */}
      <div className="w-full h-2 bg-gray-500 rounded-full overflow-hidden mb-8">

      {/* Pregunta actual */}
      <div className="mb-10">{renderPregunta()}</div>

      {/* Botón continuar */}
      <div className="flex justify-center mt-6">
        <button
          onClick={handleSiguiente}
          className="bg-green-500 hover:bg-green-600 text-white font-bold px-6 py-3 rounded-md shadow-md hover:scale-105 transition"
        >
          Continuar
        </button>
      </div>
    </div>
    </div>
  );
};

export default ContenedorPreguntas;