// src/pages/tutorial/Tutorialpreg3.tsx
import React, { useState, useEffect, useRef } from 'react';
import Lottie from 'lottie-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

// Importaciones para la nueva UI
import Personaje from '../../assets/images/Personaje2.svg';
import { useRive, Layout, Fit, Alignment } from '@rive-app/react-canvas';
import barraTiempoRiv from '@/assets/Rive/barradetiempo.riv';
import IconRegistry from '@/components/Ui/IconRegistry';

// Importaciones de Lottie y Audio
import Animation_Loco from '../../assets/Animations/13_KUN_Animation_Loco.json';
import Animation_RelojUno from '../../assets/Animations/02_KUN_Animacion_RelojUno.json';
import Animation_Gafas from '../../assets/Animations/10_KUN_Animation_Gafas.json';
import Animation_Meh from '../../assets/Animations/18_KUN_Animation_Meh.json';
import Animation_Guino from '../../assets/Animations/08_KUN_Animation_Guino.json';
import { useAudio } from '../audio/useAudio';

// Tipos (sin cambios)
type StepOffset = { top?: number; left?: number };
type StepOffsets = { desktop?: StepOffset; mobile?: StepOffset };
type Step = {
  id: number;
  text: string;
  highlightId: string | null;
  animation: unknown; 
  offset?: StepOffsets;
};

const RIVE_STATE_MACHINE = 'State Machine 1';

const Tutorialpreg3: React.FC = () => {
  const [opcionSeleccionada, setOpcionSeleccionada] = useState<number | null>(null);
  const [tutorialStep, setTutorialStep] = useState(0);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [mostrarMas, setMostrarMas] = useState(false);
  const navigate = useNavigate();
  const { play } = useAudio();

  // --- Lógica de Rive ---
  const { RiveComponent } = useRive({
    src: barraTiempoRiv,
    stateMachines: RIVE_STATE_MACHINE,
    autoplay: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
  });

  // --- Lógica del Tutorial (sin cambios) ---
  const openedOnceRef = useRef(false);
  useEffect(() => {
    if (!openedOnceRef.current) {
      openedOnceRef.current = true;
      play('ui.modalOpen', { volume: 0.9 });
    }
  }, [play]);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const tutorialSteps: Step[] = [
    { id: 0, text: '¡Hola! Vamos a revisar esta pregunta paso a paso.', highlightId: null, animation: Animation_Loco, offset: { desktop: { top: 200, left: 800 }, mobile: { top: 150 } } },
    { id: 1, text: 'Esta es la barra de tiempo. Intenta responder antes de que se acabe.', highlightId: 'barra-tiempo', animation: Animation_RelojUno, offset: { desktop: { top: 70, left: 0 }, mobile: { top: 90, left: 0 } } },
    { id: 2, text: 'Aquí tienes el contexto de la situación económica.', highlightId: 'contexto', animation: Animation_Gafas, offset: { desktop: { top: 300, left: 0 }, mobile: { top: 480, left: 0 } } },
    { id: 3, text: 'Esta es la pregunta que debes analizar.', highlightId: 'pregunta', animation: Animation_Meh, offset: { desktop: { top: 210, left: 0 }, mobile: { top: 250, left: 0 } } },
    { id: 4, text: 'Selecciona la opción que consideres correcta.', highlightId: 'opciones', animation: Animation_Guino, offset: { desktop: { top: -310, left: 0 }, mobile: { top: 100, left: 0 } } },
  ];

  const currentStep = tutorialSteps[tutorialStep];
  const highlightId = currentStep?.highlightId;

  const getStepPosition = () => {
    const step = tutorialSteps[tutorialStep];
    const highlightEl = document.getElementById(step.highlightId ?? '');
    const offset = isMobile ? step.offset?.mobile : step.offset?.desktop;
    if (!highlightEl && step.highlightId === null) return { top: offset?.top ?? 100, left: window.innerWidth / 2 - 160 };
    if (highlightEl) {
      const rect = highlightEl.getBoundingClientRect();
      return {
        top: rect.top + window.scrollY + (offset?.top ?? -180),
        left: rect.left + window.scrollX + rect.width / 2 - 160 + (offset?.left ?? 0),
      };
    }
    return { top: 100, left: 100 };
  };

  const opciones = [
    'Verificar si el informe considera tanto cobertura como calidad educativa.',
    'Aceptar los datos del concejo como válidos, ya que provienen de una fuente oficial.',
    'Considerar que más estudiantes matriculados siempre significa mejor educación.',
    'Confiar en la prensa como única fuente de información objetiva sobre educación.',
  ];

  const handleStart = () => {
    play('ui.continue', { volume: 1 });
    navigate('/perfilusuario');
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] font-inter overflow-hidden relative">
      <div className={tutorialStep < tutorialSteps.length ? 'pointer-events-none' : ''}>
        
        {/* --- NUEVA UI BASADA EN CasoEstudio.tsx --- */}
        <div className="relative w-full font-inter flex flex-col p-4">
          <div id="barra-tiempo" className="w-full max-w-xl mx-auto h-8 mt-2 mb-6 md:mb-6 overflow-hidden">
            <RiveComponent className="w-full h-full" />
          </div>

          <div id="contexto" className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-8">
            <motion.img src={Personaje} alt="Personaje" className="w-24 md:w-28 drop-shadow-lg shrink-0" />
            <motion.div className="relative max-w-[720px] w-full bg-white/10 backdrop-blur-sm text-white font-medium p-4 md:p-5 rounded-2xl shadow-lg border border-white/10">
              <p className="text-center md:text-left text-pretty">
                Durante una sesión del concejo municipal, se presenta un informe que afirma que el nivel educativo ha mejorado. Sin embargo, un análisis independiente revela que aunque ha aumentado la cobertura, la calidad sigue siendo baja.
              </p>
              <div id="leer-mas" className="mt-4 flex justify-center md:justify-start w-full">
                <button
                  onClick={() => setMostrarMas(true)}
                  className="bg-[#2234d6] text-white font-semibold px-5 py-2 rounded-full shadow-md hover:bg-[#4657f3] transition-colors text-sm"
                >
                  Leer más contexto
                </button>
              </div>
            </motion.div>
          </div>

          <div id="pregunta" className="w-full items-center justify-center text-center py-8 md:py-12">
            <h2 className="text-2xl md:text-3xl font-bold text-white text-balance">
              ¿Qué debe analizar un estudiante para evaluar correctamente el impacto de estas políticas educativas?
            </h2>
          </div>

          <div id="opciones" className="w-full">
            <div className="w-full max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-y-3 gap-x-4 p-6 md:p-10 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10 mb-5 justify-items-center">
              {opciones.map((opcion, index) => {
                const active = opcionSeleccionada === index;
                return (
                  <motion.button
                    key={index}
                    onClick={() => setOpcionSeleccionada(index)}
                    className={`relative rounded-xl w-full md:w-[700px] max-w-full min-h-[96px] h-full px-10 py-4 text-left text-[15px] font-semibold border transition-all ${
                      active
                        ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white border-transparent'
                        : 'bg-white/5 border-white/10 text-white hover:bg-white/10'
                    }`}
                  >
                    <span className="relative z-10 block">{opcion}</span>
                    {active && (
                      <motion.div className="absolute top-3 right-3 w-6 h-6 bg-white/20 rounded-full flex items-center justify-center">
                        <IconRegistry name="FaCheck" className="text-white text-sm" />
                      </motion.div>
                    )}
                  </motion.button>
                );
              })}
            </div>
          </div>

          {tutorialStep >= tutorialSteps.length && (
            <div className="flex justify-center py-4">
              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={handleStart}
                className="bg-green-600 text-white text-xl font-bold px-12 py-3 rounded-lg hover:bg-green-700 transition"
              >
                ¡Entendido, continuar!
              </motion.button>
            </div>
          )}
        </div>
      </div>

      {/* --- Lógica del Overlay y Pop-up del Tutorial (sin cambios) --- */}
      {tutorialStep < tutorialSteps.length && (
        <>
          <div className="fixed inset-0 bg-black/50 z-40" />
          <AnimatePresence>
            {highlightId && (
              <motion.div
                key={highlightId + tutorialStep}
                className="absolute z-50 pointer-events-none"
                style={{
                  top: (document.getElementById(highlightId)?.offsetTop ?? 0) - 12,
                  left: (document.getElementById(highlightId)?.offsetLeft ?? 0) - 12,
                  width: (document.getElementById(highlightId)?.offsetWidth ?? 0) + 24,
                  height: (document.getElementById(highlightId)?.offsetHeight ?? 0) + 24,
                }}
              >
                <div className="w-full h-full rounded-xl border-4 border-green-500 shadow-[0_0_35px_rgba(34,197,94,0.5)] bg-green-500/10 animate-pulse" />
              </motion.div>
            )}
          </AnimatePresence>
          <AnimatePresence mode="wait">
            <motion.div
              key={tutorialStep}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              style={{ position: 'absolute', ...getStepPosition(), maxWidth: '320px', zIndex: 50 }}
              className="bg-white text-black p-6 rounded-xl shadow-lg text-center"
            >
              <div className="flex items-center justify-center -mt-16 mb-2">
                <Lottie animationData={currentStep.animation} loop autoplay style={{ width: 180, height: 180 }} />
              </div>
              <p className="text-base font-medium mb-4">{currentStep.text}</p>
              <motion.button
                onClick={() => {
                  play('ui.click');
                  setTutorialStep(tutorialStep + 1);
                }}
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg text-base font-semibold transition shadow"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Siguiente
              </motion.button>
            </motion.div>
          </AnimatePresence>
        </>
      )}
      
      {/* Modal "Leer más" */}
      <AnimatePresence>
        {mostrarMas && (
          <>
            <motion.div
              className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50"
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
              <h3 className="text-lg md:text-xl font-bold mb-4">Contexto Ampliado (Ejemplo)</h3>
              <p className="text-sm text-white/85">
                En economía, las cifras pueden ser interpretadas de distintas formas dependiendo de su contexto político, técnico y social...
              </p>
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
  );
};

export default Tutorialpreg3;
