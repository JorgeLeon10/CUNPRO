import React from 'react';

type Props = {
  enunciado: string;
  opciones: string[];
  respuestaCorrecta: string;
};

const Opcionmultiple = ({ enunciado, opciones }: Props) => {
  return (
    <div className="text-white space-y-4">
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

export default Opcionmultiple;
