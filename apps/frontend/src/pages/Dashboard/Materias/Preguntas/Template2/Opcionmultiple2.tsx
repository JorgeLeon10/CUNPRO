import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Personaje from '@/assets/images/Personaje2.svg';
import { useRive, Layout, Fit, Alignment } from '@rive-app/react-canvas';
import barraTiempoRiv from '@/assets/Rive/barradetiempo.riv';
import IconRegistry from '@/components/Ui/IconRegistry'; // 👈 Importa tu IconRegistry

type Props = {
  enunciado: string;
  contexto: string;
  pregunta: string;
  opciones: string[];
  onChange: (value: string | null) => void;
  onValidityChange: (ok: boolean) => void;
};

export default function OpcionMultipleV2({
  enunciado,
  contexto,
  pregunta,
  opciones,
  onChange,
  onValidityChange,
}: Props) {
  const [seleccion, setSeleccion] = useState<string | null>(null);

  const { RiveComponent } = useRive({
    src: barraTiempoRiv,
    stateMachines: 'State Machine 1',
    autoplay: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
  });

  useEffect(() => {
    onChange(seleccion);
    onValidityChange(!!seleccion);
  }, [seleccion, onChange, onValidityChange]);

  const opcionesIzquierda = opciones.slice(0, 2);
  const opcionesDerecha = opciones.slice(2, 4);

  return (
    <div className="w-full max-w-7xl mx-auto p-4 md:p-6 text-white font-inter flex flex-col">
      {/* 1. Barra de Progreso Rive */}
      <div className="w-full max-w-2xl mx-auto h-6 mb-6">
        <RiveComponent />
      </div>

      {/* Enunciado */}
      <motion.h1 
        className="text-2xl md:text-4xl font-bold text-center mb-6 text-balance"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {enunciado}
      </motion.h1>

      {/* Contexto */}
      <motion.div
        className="w-full bg-white/10 border border-white/10 rounded-xl p-4 md:p-5 text-sm md:text-base text-white/90 text-pretty mb-4"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <p>{contexto}</p>
      </motion.div>

      {/* Pregunta */}
      <motion.div
        className="w-full rounded-xl border border-blue-400/40 bg-blue-900/40 shadow-[0_0_40px_rgba(59,130,246,0.25)] p-4 md:p-6 mb-6"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <h2 className="text-center text-base md:text-xl font-bold text-blue-100 text-balance">
          {pregunta}
        </h2>
      </motion.div>

      {/* Área de Interacción */}
      <div className="w-full grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-stretch gap-5 md:gap-8">
        {/* Columna Izquierda */}
        <div className="flex flex-col gap-5 w-full">
          {opcionesIzquierda.map((op, i) => {
            const isSelected = seleccion === op;
            return (
              <motion.button
                key={`op-izq-${i}`}
                onClick={() => setSeleccion(op)}
                className={`relative flex-1 flex items-center justify-center rounded-xl p-4 text-center font-semibold border-2 transition-all duration-300 w-full text-sm ${
                  isSelected
                    ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white border-transparent shadow-lg shadow-orange-500/30'
                    : 'bg-white/5 border-white/10 text-white hover:bg-white/10'
                }`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.4 + i * 0.1 }}
                whileHover={{ scale: isSelected ? 1 : 1.03 }}
                whileTap={{ scale: 0.98 }}
              >
                <span className="text-pretty">{op}</span>
                <AnimatePresence>
                  {isSelected && (
                    <motion.div
                      className="absolute top-3 right-3 w-6 h-6 bg-white/20 rounded-full flex items-center justify-center"
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                    >
                      <IconRegistry name="FaCheck" className="text-white text-sm" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.button>
            );
          })}
        </div>

        {/* Personaje */}
        <motion.div
          className="hidden md:flex items-center justify-center"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.6 }}
        >
          <img src={Personaje} alt="Personaje" className="w-40 h-auto" />
        </motion.div>

        {/* Columna Derecha */}
        <div className="flex flex-col gap-5 w-full">
          {opcionesDerecha.map((op, i) => {
            const isSelected = seleccion === op;
            return (
              <motion.button
                key={`op-der-${i}`}
                onClick={() => setSeleccion(op)}
                className={`relative flex-1 flex items-center justify-center rounded-xl p-4 text-center font-semibold border-2 transition-all duration-300 w-full text-sm ${
                  isSelected
                    ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white border-transparent shadow-lg shadow-orange-500/30'
                    : 'bg-white/5 border-white/10 text-white hover:bg-white/10'
                }`}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.5 + i * 0.1 }}
                whileHover={{ scale: isSelected ? 1 : 1.03 }}
                whileTap={{ scale: 0.98 }}
              >
                <span className="text-pretty">{op}</span>
                <AnimatePresence>
                  {isSelected && (
                    <motion.div
                      className="absolute top-3 right-3 w-6 h-6 bg-white/20 rounded-full flex items-center justify-center"
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                    >
                      <IconRegistry name="FaCheck" className="text-white text-sm" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
