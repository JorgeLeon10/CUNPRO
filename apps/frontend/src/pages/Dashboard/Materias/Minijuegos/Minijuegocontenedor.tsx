import React from 'react';
import { motion } from 'framer-motion';
import { MINIJUEGO_REGISTRY, type TipoMinijuego } from './minijuego.registry';

type Props = {
  minijuegoId: TipoMinijuego;
  onJuegoTerminado: () => void;
};

const MinijuegoContenedor = ({ minijuegoId, onJuegoTerminado }: Props) => {
  const JuegoComponente = MINIJUEGO_REGISTRY[minijuegoId];
  if (!JuegoComponente) return <div className="text-center text-white">Error: Minijuego no encontrado.</div>;

  // Títul: "juego memoria"
  const titulo = minijuegoId.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

  return (
    <div className="w-full">
      <h1 className="text-center text-3xl sm:text-4xl font-bold text-white mb-6">
        Mini-Juego: {titulo}
      </h1>

      {/* Contenedor del juego: SIN altura fija */}
      <div className="mx-auto max-w-5xl w-full rounded-2xl border border-cyan-400/20 bg-white/5 p-6 backdrop-blur-sm">
        <JuegoComponente />
      </div>

      {/* Fila del botón: separada y alineada */}
      <div className="mx-auto max-w-5xl mt-6 flex justify-center">
        <motion.button
          onClick={onJuegoTerminado}
          className="bg-green-500 hover:bg-green-600 text-white px-8 py-3 rounded-md font-bold text-md shadow-md transition-all focus:outline-none focus:ring-2 focus:ring-green-400/40"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
        >
          Finalizar Juego y Continuar
        </motion.button>
      </div>
    </div>
  );
};

export default MinijuegoContenedor;