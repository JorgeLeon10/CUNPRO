// src/pages/Dashboard/Materias/Preguntas/CasoEstudio.tsx
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useRive, Layout, Fit, Alignment } from "@rive-app/react-canvas";
import Alejito from "@/assets/Rive/RiveTransversal/06_alejito_template1_opcionmultiple.riv";
import IconRegistry from "@/components/Ui/IconRegistry";

type Props = {
  contexto: string;
  pregunta: string;
  contextoAmpliado?: string;
  opciones: string[];
  onChange: (value: string | null) => void;
  onValidityChange: (ok: boolean) => void;
};

const RIVE_STATE_MACHINE = "State Machine 1";

/* ------------ Componente Rive (sin cambios) ------------- */
const RiveCharacterAnimation = ({ src, stateMachine }: { src: string; stateMachine: string; }) => {
  const { RiveComponent } = useRive({
    src, stateMachines: stateMachine, autoplay: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
  });
  return <RiveComponent className="w-full h-full" />;
};

/* ------------ Componente Principal Refactorizado ------------- */
export default function CasoEstudio({
  contexto,
  pregunta,
  contextoAmpliado,
  opciones,
  onChange,
  onValidityChange,
}: Props) {
  const [seleccion, setSeleccion] = useState<string | null>(null);
  const [isContextoVisible, setIsContextoVisible] = useState(false);

  useEffect(() => {
    onChange(seleccion);
    onValidityChange(!!seleccion);
  }, [seleccion, onChange, onValidityChange]);

  return (
    <div className="w-full max-w-5xl mx-auto py-8 px-4 font-inter">
      
      {/* =================================================================== */}
      {/* ==================== CONTEXTO DESPLEGABLE ======================= */}
      {/* =================================================================== */}
      <motion.div layout className="bg-slate-800/50 border border-white/10 rounded-2xl mb-8">
        {/* --- Botón para mostrar/ocultar --- */}
        <button
          onClick={() => setIsContextoVisible(!isContextoVisible)}
          className="w-full flex items-center justify-between p-4 text-left"
        >
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-white/5 rounded-full p-1">
              <RiveCharacterAnimation src={Alejito} stateMachine={RIVE_STATE_MACHINE} />
            </div>
            <div>
              <h3 className="font-bold text-amber-300">Caso de Estudio</h3>
              <p className="text-sm text-white/60">
                {isContextoVisible ? "Ocultar contexto" : "Toca para ver el contexto"}
              </p>
            </div>
          </div>
          <motion.span
            animate={{ rotate: isContextoVisible ? 180 : 0 }}
            transition={{ duration: 0.3 }}
            className="text-white/50"
          >
            <IconRegistry name="FaChevronDown" />
          </motion.span>
        </button>

        {/* --- Contenido que se despliega --- */}
        <AnimatePresence>
          {isContextoVisible && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.4, ease: "easeInOut" }}
              className="overflow-hidden"
            >
              <div className="border-t border-white/10 p-5 space-y-4">
                <p className="text-white/90 text-pretty leading-relaxed">
                  {contexto}
                </p>
                {contextoAmpliado && (
                  <div className="border-t border-dashed border-white/10 pt-4">
                    <h4 className="font-semibold text-white mb-2">Detalles Adicionales</h4>
                    <div className="text-white/70 text-sm space-y-3 leading-relaxed">
                      {contextoAmpliado.split(/\n{2,}/).map((p, idx) => (
                        <p key={idx}>{p}</p>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* =================================================================== */}
      {/* =================== PREGUNTA Y OPCIONES (FIJAS) =================== */}
      {/* =================================================================== */}
      <motion.div layout>
        {/* --- Enunciado/Pregunta --- */}
        <h2 className="text-2xl md:text-3xl font-bold text-white text-balance text-center mb-8">
          {pregunta}
        </h2>

        {/* --- Opciones --- */}
        <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4">
          {opciones.map((op, i) => {
            const active = seleccion === op;
            const letra = String.fromCharCode(65 + i); // A, B, C...
            return (
              <motion.button
                key={i}
                onClick={() => setSeleccion(op)}
                className={`relative rounded-xl p-5 text-left transition-all duration-300 border-2 min-h-[80px] flex items-start gap-4 ${
                  active
                    ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white border-transparent shadow-lg shadow-orange-500/30"
                    : "bg-white/5 border-white/10 text-white hover:bg-white/10 hover:border-white/20"
                }`}
                whileHover={{ scale: active ? 1 : 1.03 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className={`shrink-0 w-8 h-8 rounded-md flex items-center justify-center font-bold text-sm transition-colors duration-300 ${
                    active ? 'bg-white/30 text-white' : 'bg-white/10 text-white/70'
                }`}>{letra}</div>
                <span className="text-pretty font-semibold pt-1">{op}</span>

                <AnimatePresence>
                  {active && (
                    <motion.div
                      className="absolute -top-3 -right-3 w-7 h-7 bg-white rounded-full flex items-center justify-center shadow-lg border-2 border-amber-500"
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                      transition={{ type: "spring", stiffness: 300, damping: 15 }}
                    >
                      <IconRegistry name="FaCheck" className="text-amber-600 text-base" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.button>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}