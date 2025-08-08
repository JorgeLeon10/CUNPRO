import React from 'react';

type Props = {
  enunciado: string;
  texto: string;
  opciones: string[];
  respuestaCorrecta: string;
};

const CasoEstudio = ({ enunciado, texto, opciones }: Props) => {
  return (
    <div className="text-white space-y-6">
      <div className="bg-white/10 p-6 rounded-xl">
        <p className="text-sm">{texto}</p>
      </div>
      <h2 className="text-xl font-bold">{enunciado}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {opciones.map((op, i) => (
          <button
            key={i}
            className="bg-white text-black font-medium py-3 px-4 rounded-lg shadow hover:bg-gray-200 transition"
          >
            {op}
          </button>
        ))}
      </div>
    </div>
  );
};

export default CasoEstudio;
