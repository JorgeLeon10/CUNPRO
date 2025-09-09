// src/pages/Dashboard/Materias/Preguntas/Opcionmultiple.tsx
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  useRive,
  Layout,
  Fit,
  Alignment,
  useStateMachineInput,
} from "@rive-app/react-canvas";
import barraTiempoRiv from "@/assets/Rive/barradetiempo.riv";
import IconRegistry from "@/components/Ui/IconRegistry";
import Alejito from "@/assets/Rive/RiveTransversal/01_alejito_racha_uno_jorge.riv";

type Props = {
  enunciado: string;
  contexto?: string;
  opciones: string[];
  onChange: (value: string | null) => void;
  onValidityChange: (ok: boolean) => void;
};

const RIVE_STATE_MACHINE = "State Machine 1";
const RIVE_PROGRESS_INPUT = "progress";
const DURATION_SECONDS = 60;

// ✅ PASO 1: Mover el componente de Rive FUERA del componente principal.
// Ahora tiene una identidad estable y no se recreará en cada render.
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

export default function Opcionmultiple({
  enunciado,
  contexto,
  opciones,
  onChange,
  onValidityChange,
}: Props) {
  const [seleccion, setSeleccion] = useState<string | null>(null);

  // Barra de tiempo con Rive (igual a CasoEstudio)
  const { RiveComponent: ProgressBarComponent, rive } = useRive({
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

  useEffect(() => {
    if (!progressInput) return;
    const start = Date.now();
    let raf = 0;
    const loop = () => {
      const elapsed = (Date.now() - start) / 1000;
      const left = Math.max(0, 100 - (elapsed / DURATION_SECONDS) * 100);
      (progressInput as any).value = left; // eslint-disable-line @typescript-eslint/no-explicit-any
      if (left > 0) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [progressInput]);

  // Reportar selección
  useEffect(() => {
    onChange(seleccion);
    onValidityChange(!!seleccion);
  }, [seleccion, onChange, onValidityChange]);

  return (
    <div className="w-full min-h-[50dvh] font-inter overflow-x-hidden relative flex flex-col">
      {/* 1) Barra de progreso */}
      <div className="w-full max-w-6xl mx-auto h-8 mt-4 mb-2 px-4 md:px-0">
        <div className="w-full max-w-xl mx-auto h-full overflow-hidden">
          <ProgressBarComponent className="w-full h-full" />
        </div>
      </div>

      {/* 2) Personaje + burbuja de contexto*/}
      <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-8 px-4 md:px-0">
        <div className="w-48 h-48">
          <RiveCharacterAnimation
            src={Alejito}
            stateMachine={RIVE_STATE_MACHINE}
          />
        </div>
        {contexto && (
          <motion.div
            className="relative max-w-[720px] w-full bg-white/10 backdrop-blur-sm text-white font-medium p-4 md:p-5 rounded-2xl shadow-lg border border-white/10"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            {/* Flecha del globo sin desbordar */}
            <p className="text-center md:text-left text-pretty">{contexto}</p>
          </motion.div>
        )}
      </div>

      {/* 3) Enunciado */}
      <div className="flex items-center justify-center text-center px-4 py-4">
        <h2 className="text-2xl md:text-4xl font-bold leading-snug tracking-tight text-white max-w-4xl text-balance">
          {enunciado}
        </h2>
      </div>

      {/* 4) Opciones (tarjetas iguales) */}
      <div className="w-full px-4 md:px-6 pb-8 mt-5">
        <div
          className="
            w-full max-w-7xl mx-auto
            grid grid-cols-1 md:grid-cols-2
            gap-y-3 md:gap-y-3 gap-x-3 md:gap-x-4
            p-6 md:p-10
            rounded-2xl
            bg-white/5 backdrop-blur-sm
            border border-white/10
            justify-items-center
          "
        >
          {opciones.map((op, i) => {
            const active = seleccion === op;
            return (
              <motion.button
                key={i}
                onClick={() => setSeleccion(op)}
                className={`
                  relative rounded-xl
                  w-full md:w-[700px] max-w-full
                  min-h-[96px] md:min-h-[104px] h-full
                  px-8 md:px-10 py-4 md:py-5
                  text-left text-[15px] leading-snug font-semibold
                  border transition-all duration-300
                  overflow-hidden min-w-0 break-words text-pretty
                  ${
                    active
                      ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white border-transparent shadow-lg shadow-orange-500/30"
                      : "bg-white/5 border-white/10 text-white hover:bg-white/10"
                  }
                `}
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
    </div>
  );
}
