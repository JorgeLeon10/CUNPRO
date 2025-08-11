// src/pages/Dashboard/Materias/Preguntas/CasoEstudio.tsx
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Personaje from '../../../../assets/images/Personaje2.svg';

type Props = {
  enunciado: string;
  texto: string;                    // Burbuja junto al personaje (resumen)
  contextoAmpliado?: string;        // Contenido del modal "Leer más"
  opciones: string[];
  onChange: (value: string | null) => void;
  onValidityChange: (ok: boolean) => void;
};

export default function CasoEstudio({
  enunciado,
  texto,
  contextoAmpliado,
  opciones,
  onChange,
  onValidityChange,
}: Props) {
  const [seleccion, setSeleccion] = useState<string | null>(null);
  const [mostrarMas, setMostrarMas] = useState(false);
  const [timeLeft, setTimeLeft] = useState(100);
  const DURATION = 30;

  useEffect(() => {
    if (timeLeft <= 0) return;
    const id = setInterval(() => {
      setTimeLeft((p) => Math.max(p - 100 / DURATION, 0));
    }, 1000);
    return () => clearInterval(id);
  }, [timeLeft]);

  useEffect(() => {
    onChange(seleccion);
    onValidityChange(!!seleccion);
  }, [seleccion, onChange, onValidityChange]);

  return (
    <div className="w-full  font-inter overflow-hidden relative">
      {/* Barra de progreso */}
      <div className="flex items-center justify-between mt-6 mb-8 px-4">
        <div className="w-full mx-6 md:mx-40 bg-gray-300 h-2 rounded-full overflow-hidden">
          <div
            className="bg-green-500 h-full rounded-full transition-all duration-300"
            style={{ width: `${timeLeft}%` }}
          />
        </div>
      </div>

      {/* Personaje + burbuja */}
      <div
        id="contexto"
        className="flex flex-col items-center md:flex-row md:justify-center gap-6 lg:gap-16 px-6 md:px-10 mb-8"
      >
        <img src={Personaje} alt="Personaje" className="w-28 md:w-32" />
        <div className="max-w-xl bg-white text-slate-950 text-sm font-medium p-4 rounded-xl shadow text-center md:text-left">
          <p>{texto}</p>

          {/* Botón Leer más solo si hay contenido ampliado */}
          {contextoAmpliado && (
            <div className="mt-3 flex justify-center w-full">
              <button
                onClick={() => setMostrarMas(true)}
                className="bg-white text-indigo-900 font-semibold px-4 py-1 rounded-full shadow-md border border-indigo-900 hover:bg-indigo-100 transition text-xs"
              >
                Leer más
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Modal Leer más */}
      <AnimatePresence>
        {mostrarMas && contextoAmpliado && (
          <>
            <motion.div
              className="fixed inset-0 bg-[#000000c5] z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMostrarMas(false)}
            />
            <motion.div
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white text-black max-w-lg w-[90%] p-6 rounded-xl shadow-2xl z-50"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
            >
              <h3 className="text-lg font-bold mb-3">Contexto ampliado</h3>
              <p className="text-sm text-justify mb-4">
                {contextoAmpliado}
              </p>
              <div className="flex justify-end">
                <button
                  onClick={() => setMostrarMas(false)}
                  className="bg-indigo-900 text-white px-4 py-2 rounded-lg hover:bg-indigo-800 transition text-sm"
                >
                  Cerrar
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Enunciado */}
      <div className="w-full bg-gray-400 py-3 px-4 shadow-md">
        <h2 className="text-white text-center text-lg md:text-xl font-bold leading-snug tracking-wide">
          {enunciado}
        </h2>
      </div>

      <div className="w-full h-10 bg-[#0b0046]" />

      {/* Opciones */}
      <div className="bg-white py-15">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-5 px-6 md:px-40">
          {opciones.map((op, i) => {
            const active = seleccion === op;
            return (
              <button
                key={i}
                onClick={() => setSeleccion(op)}
                className={`rounded-xl p-6 text-center font-semibold border transition-all duration-300 ${
                  active
                    ? 'bg-[#FFA500] text-white border-transparent'
                    : 'bg-white text-sky-950 hover:bg-sky-100 border-blue-850'
                }`}
              >
                {op}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
