// src/pages/Dashboard/Materias/Preguntas/Plantilla3/CasoEstudioV3.tsx
import { useEffect, useState } from 'react';
import { AnimatePresence, motion, } from 'framer-motion';
import Personaje from '@/assets/images/Personaje2.svg';
import { useRive, Layout, Fit, Alignment } from '@rive-app/react-canvas';
import barraTiempoRiv from '@/assets/Rive/barradetiempo.riv';
import IconRegistry from '@/components/Ui/IconRegistry';

type Props = {
  enunciado: string;
  contexto: string;
  pregunta: string;
  contextoAmpliado?: string;
  opciones: string[];
  onChange: (value: string | null) => void;
  onValidityChange: (ok: boolean) => void;
};

const RIVE_STATE_MACHINE = 'State Machine 1';

export default function CasoEstudioV3({
  contexto,
  pregunta,
  contextoAmpliado,
  opciones,
  onChange,
  onValidityChange,
}: Props) {
  const [seleccion, setSeleccion] = useState<string | null>(null);
  const [mostrarMas, setMostrarMas] = useState(false);

  // --- Lógica de Rive ---
  const { RiveComponent } = useRive({
    src: barraTiempoRiv,
    stateMachines: RIVE_STATE_MACHINE,
    autoplay: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
  });


  

  useEffect(() => {
    onChange(seleccion);
    onValidityChange(!!seleccion);
  }, [seleccion, onChange, onValidityChange]);

  return (
    <div className="w-full max-w-7xl mx-auto p-4 md:p-6 text-white font-inter flex flex-col">
      {/* 1. Header: Enunciado y Barra de Rive */}
      <motion.h1 
        className="text-2xl md:text-3xl font-bold text-center mb-0 text-balance"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
    
      </motion.h1>
      <div className="w-full max-w-2xl mx-auto h-16 mb-6">
        <RiveComponent />
      </div>

      {/* 2. Contenido Principal: Layout asimétrico */}
      <div className="flex-grow grid grid-cols-1 md:grid-cols-[1fr_2.0fr] gap-10 items-start">
        {/* Columna Izquierda: Personaje en su contenedor */}
        <motion.div
          className="w-full h-full flex items-center justify-center rounded-3xl bg-slate-900/30 backdrop-blur-xl border border-[#00b7ff] p-8
             transition-transform duration-300 ease-out hover:scale-[1.01]"
       
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
            <img src={Personaje} alt="Personaje" className="w-64 h-auto drop-shadow-2xl" />
          </motion.div>

        {/* Columna Derecha: Contenido de la Pregunta */}
        <div className="w-full h-full flex flex-col gap-5">
          {/* Contexto */}
          <motion.div
            className="w-full rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm p-5 text-sm text-white/90 text-pretty"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <p>{contexto}</p>
            {contextoAmpliado && (
              <div className="text-center mt-4">
                <button
                  onClick={() => setMostrarMas(true)}
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-1.5 text-xs font-semibold text-blue-200 hover:bg-white/5 transition-colors"
                >
                  Leer más contexto
                </button>
              </div>
            )}
          </motion.div>

          {/* Pregunta */}
          <motion.div
            className="w-full rounded-xl border border-blue-400/40 bg-blue-900/40 shadow-[0_0_40px_rgba(59,130,246,0.25)] p-5"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
          >
            <h2 className="text-center text-base font-bold text-blue-100 text-balance">
              {pregunta}
            </h2>
          </motion.div>

          {/* Opciones */}
          <div className="flex-grow flex flex-col gap-3 justify-center">
            {opciones.map((op, i) => {
              const isSelected = seleccion === op;
              return (
                <motion.button
                  key={i}
                  onClick={() => setSeleccion(op)}
                  className={`relative rounded-lg p-8 text-left font-semibold border-2 transition-all duration-300 w-full text-sm ${
                    isSelected
                      ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white border-transparent shadow-lg shadow-orange-500/30'
                      : 'bg-white/5 border-white/10 text-white hover:bg-white/10'
                  }`}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2, delay: 0.1 + i * 0.1 }}
                  whileHover={{ scale: isSelected ? 1 : 1.03 }}
                  whileTap={{ scale: 0.90 }}
                >
                  <span className="text-pretty">{op}</span>

                  {/* ✅ Check en esquina superior derecha */}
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


      {/* Modal "Leer más" */}
      <AnimatePresence>
        {mostrarMas && contextoAmpliado && (
          <>
            <motion.div
              className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMostrarMas(false)}
            />
            <motion.div
              className="fixed z-50 left-1/2 top-1/2 w-[92%] max-w-2xl -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-white/10 bg-[#0f172a] p-6 text-white shadow-2xl"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg md:text-xl font-bold">Contexto ampliado</h3>
                <button onClick={() => setMostrarMas(false)} className="text-white/60 hover:text-white">
                  <IconRegistry name="FaTimes" className="text-2xl" />
                </button>
              </div>
              <p className="text-sm text-white/85">{contextoAmpliado}</p>
              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => setMostrarMas(false)}
                  className="rounded-lg bg-orange-500 px-5 py-2 text-sm font-semibold text-white hover:bg-orange-600"
                >
                  Entendido
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
      </div>
  </div>
  );
}
