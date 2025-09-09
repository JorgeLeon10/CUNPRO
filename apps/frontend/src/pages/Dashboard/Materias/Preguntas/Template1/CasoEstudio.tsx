// src/pages/Dashboard/Materias/Preguntas/CasoEstudio.tsx
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  useRive,
  Layout,
  Fit,
  Alignment,
  useStateMachineInput,
} from "@rive-app/react-canvas";
import Alejito from "@/assets/Rive/RiveTransversal/06_alejito_template1_opcionmultiple.riv";

import barraTiempoRiv from "@/assets/Rive/barradetiempo.riv";
import IconRegistry from "@/components/Ui/IconRegistry";

// CAMBIO: Se actualizan las Props para que coincidan con la configuración estandarizada
type Props = {
  enunciado: string; // Título principal
  contexto: string; // Descripción larga para la burbuja
  pregunta: string; // Pregunta directa
  contextoAmpliado?: string;
  opciones: string[];
  onChange: (value: string | null) => void;
  onValidityChange: (ok: boolean) => void;
};

const RIVE_STATE_MACHINE = "State Machine 1";
const RIVE_PROGRESS_INPUT = "progress";

const RiveCharacterAnimation = ({
  src,
  stateMachine,
}: {
  src: string;
  stateMachine: string;
}) => {
  const { RiveComponent } = useRive({
    src,
    stateMachines: stateMachine,
    autoplay: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
  });
  // Asegúrate de que este div contenedor tenga un tamaño definido en el layout principal.
  // Por ejemplo, className="w-48 h-48" o lo que necesites.
  return <RiveComponent className="w-full h-full" />;
};

// CAMBIO: Se actualiza la firma del componente
export default function CasoEstudio({
  contexto,
  pregunta,
  contextoAmpliado,
  opciones,
  onChange,
  onValidityChange,
}: Props) {
  const [seleccion, setSeleccion] = useState<string | null>(null);
  const [mostrarMas, setMostrarMas] = useState(false);

  // --- Lógica de Rive y Temporizador (sin cambios) ---
  const { RiveComponent, rive } = useRive({
    src: barraTiempoRiv,
    stateMachines: RIVE_STATE_MACHINE,
    autoplay: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
  });
  const progressInput = useStateMachineInput(
    rive,
    RIVE_STATE_MACHINE,
    RIVE_PROGRESS_INPUT,
    100,
  );
  const DURATION_SECONDS = 60;

  useEffect(() => {
    if (!progressInput) return;
    const startTime = Date.now();
    let rafId = 0;
    const updateProgress = () => {
      const elapsedTime = (Date.now() - startTime) / 1000;
      const percentageLeft = Math.max(
        0,
        100 - (elapsedTime / DURATION_SECONDS) * 100,
      );
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (progressInput as any).value = percentageLeft;
      if (percentageLeft > 0) rafId = requestAnimationFrame(updateProgress);
    };
    rafId = requestAnimationFrame(updateProgress);
    return () => cancelAnimationFrame(rafId);
  }, [progressInput]);

  useEffect(() => {
    onChange(seleccion);
    onValidityChange(!!seleccion);
  }, [seleccion, onChange, onValidityChange]);

  return (
    <div className="relative w-full font-inter flex flex-col">
      <div className="flex-grow flex flex-col items-center px-4 md:px-6">
        <div className="w-full max-w-6xl mx-auto">
          {/* 1) Barra de progreso */}
          <div className="w-full max-w-xl mx-auto h-8 mt-2 mb-6 md:mb-6 overflow-hidden">
            <RiveComponent className="w-full h-full" />
          </div>

          {/* 2) Personaje + contexto */}
          <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-8">
            <div className="w-60 h-60 border">
              <RiveCharacterAnimation
                src={Alejito}
                stateMachine={RIVE_STATE_MACHINE}
              />
            </div>
            <motion.div
              className="relative max-w-[720px] w-full bg-white/10 backdrop-blur-sm text-white font-medium p-4 md:p-5 rounded-2xl shadow-lg border border-white/10"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              {/* CAMBIO: Se muestra el 'contexto' en la burbuja */}
              <p className="text-center md:text-left text-pretty">{contexto}</p>
              {contextoAmpliado && (
                <div className="mt-4 flex justify-center w-full">
                  <button
                    onClick={() => setMostrarMas(true)}
                    className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-1.5 text-xs font-semibold text-blue-200 hover:bg-white/5"
                  >
                    Leer más contexto
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        </div>

        {/* 3) Enunciado (Título) y Pregunta */}
        <div className="w-full items-center justify-center text-center py-8 md:py-5">
          {/* CAMBIO: Se muestra la 'pregunta' como la instrucción principal */}
          <h2 className="text-2xl md:text-3xl font-bold text-white text-balance">
            {pregunta}
          </h2>
        </div>
      </div>

      {/* 4) Opciones de Respuesta */}
      <div className="w-full">
        <div className="w-full max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-y-3 md:gap-y-3 gap-x-3 md:gap-x-4 p-6 md:p-10 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10 mb-5 justify-items-center">
          {opciones.map((op, i) => {
            const active = seleccion === op;
            return (
              <motion.button
                key={i}
                onClick={() => setSeleccion(op)}
                className={`relative rounded-xl w-full md:w-[700px] max-w-full min-h-[96px] md:min-h-[104px] h-full px-10 py-4 md:py-5 text-left text-[15px] leading-snug font-semibold border transition-all duration-300 overflow-hidden min-w-0 break-words text-pretty ${
                  active
                    ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white border-transparent shadow-lg shadow-orange-500/30"
                    : "bg-white/5 border-white/10 text-white hover:bg-white/10"
                }`}
                whileHover={{ scale: active ? 1 : 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <span className="relative z-10 block">{op}</span>
                <AnimatePresence>
                  {active && (
                    <motion.div
                      className="absolute top-3 right-3 w-6 h-6 bg-white/20 rounded-full flex items-center justify-center"
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                    >
                      <IconRegistry
                        name="FaCheck"
                        className="text-white text-sm"
                      />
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
              className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMostrarMas(false)}
            />
            <motion.div
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#0f172a] text-white max-w-lg w-[90%] p-6 rounded-2xl shadow-2xl z-50 border border-white/10"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-white">
                  Contexto ampliado
                </h3>
                <button
                  onClick={() => setMostrarMas(false)}
                  className="text-white/50 hover:text-white transition-colors"
                >
                  <IconRegistry name="FaTimes" className="text-2xl" />
                </button>
              </div>
              <p className="text-sm text-white/80 mb-6">{contextoAmpliado}</p>
              <div className="flex justify-end">
                <button
                  onClick={() => setMostrarMas(false)}
                  className="bg-orange-500 text-white px-5 py-2 rounded-lg hover:bg-orange-600 transition-colors font-semibold text-sm"
                >
                  Entendido
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
