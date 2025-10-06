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
{/* ==================== CONTEXTO DESPLEGABLE v3 ====================== */}
{/* =================================================================== */}
<motion.div
  layout
  className="
    relative mb-8 overflow-hidden rounded-2xl
    bg-[#080f2c] {/* Cambiado: Color base azul oscuro sólido y profundo */}
    ring-1 ring-blue-500/20 {/* Cambiado: Anillo de acento azul claro */}
    shadow-[0_8px_30px_-12px_rgba(59,130,246,0.25)] {/* Cambiado: Sombra de color azul para un efecto 'glow' sutil */}
  "
>
  {/* Header */}
  <button
    onClick={() => setIsContextoVisible(!isContextoVisible)}
    className="
      w-full p-4 md:p-5 text-left
      flex items-center justify-between gap-4
      hover:bg-blue-950/20 transition-colors {/* Cambiado: Efecto hover sutil */}
    "
  >
    <div className="flex items-center gap-4">
      <div className="w-12 h-12 md:w-14 md:h-14 shrink-0 rounded-full p-1
                       bg-blue-950/30 ring-1 ring-blue-500/15 flex items-center justify-center"> {/* Cambiado: Estilo del avatar */}
        <RiveCharacterAnimation src={Alejito} stateMachine={RIVE_STATE_MACHINE} />
      </div>

      <div className="min-w-0">
        <h3 className="font-semibold text-slate-100 leading-none">Caso de Estudio</h3>
        <p className="mt-1 text-xs md:text-sm text-blue-300"> {/* Cambiado: Color de texto secundario */}
          {isContextoVisible ? "Ocultar contexto" : "Toca para ver el contexto"}
        </p>
      </div>
    </div>

    <motion.span
      animate={{ rotate: isContextoVisible ? 180 : 0 }}
      transition={{ duration: 0.2 }}
      className="text-blue-300/80 text-xl" 
    >
      <IconRegistry name="FaChevronDown" />
    </motion.span>
  </button>

  {/* Contenido */}
  <AnimatePresence initial={false}>
    {isContextoVisible && (
      <motion.div
        initial={{ height: 0, opacity: 0 }}
        animate={{ height: "auto", opacity: 1 }}
        exit={{ height: 0, opacity: 0 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="overflow-hidden"
      >
        {/* Usamos un borde superior en lugar de un anillo para el contenido interno */}
        <div className="px-5 md:px-6 py-5 space-y-4 border-t border-blue-500/10"> {/* Cambiado: Fondo y separador */}
          <p className="text-slate-100 leading-relaxed text-pretty">
            {contexto}
          </p>

          {contextoAmpliado && (
            <div className="pt-4">
              {/* Separador de línea */}
              <div className="h-px w-full bg-blue-500/20 mb-3" /> {/* Cambiado: Color del separador */}
              <h4 className="font-semibold text-blue-200 mb-2">Detalles adicionales</h4> {/* Cambiado: Color del subtítulo */}
              <div className="text-blue-300 text-sm space-y-3 leading-relaxed"> {/* Cambiado: Color del texto */}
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
        <h2 className="text-2xl md:text-md font-bold text-white text-balance text-center mb-8">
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