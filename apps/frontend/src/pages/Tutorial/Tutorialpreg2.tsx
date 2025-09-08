// src/pages/tu-ruta/Tutorialpreg2.tsx

// Importaciones de React y bibliotecas de terceros
import React, { useState, useEffect} from 'react';
// Importa `Lottie` para reproducir animaciones.
import Lottie from 'lottie-react';
// Importa `motion` y `AnimatePresence` de Framer Motion para animaciones.
import { motion, AnimatePresence } from 'framer-motion';
// Importa el hook `useNavigate` de React Router para la navegación.
import { useNavigate } from 'react-router-dom';

// Importaciones para la nueva UI
import Personaje from '../../assets/images/Personaje2.svg';
// Importa los componentes y hooks de Rive.
import { useRive, Layout, Fit, Alignment } from '@rive-app/react-canvas';
import barraTiempoRiv from '@/assets/Rive/barradetiempo.riv';
// Importa el registro de íconos.
import IconRegistry from '@/components/Ui/IconRegistry';

// Importaciones de Lottie y Audio
import TutorialKiss from '../../assets/Animations/TutorialKiss.json';
import TutorialReloj from '../../assets/Animations/TutorialReloj.json';
import TutorialHablando from '../../assets/Animations/TutorialHablando.json';
import TutorialLista from '../../assets/Animations/TutorialLista.json';
import TutorialJun from '../../assets/Animations/TutorialJun.json';
// Importa el hook de audio personalizado.
import { useAudio } from '../audio/useAudio';

const RIVE_STATE_MACHINE = 'State Machine 1';

// --- COMPONENTE PRINCIPAL ---
const Tutorialpreg2: React.FC = () => {
  // Estado para la opción seleccionada.
  const [opcionSeleccionada, setOpcionSeleccionada] = useState<string | null>(null);
  // Estado para el paso actual del tutorial.
  const [tutorialStep, setTutorialStep] = useState(0);
  // Estado para detectar si el dispositivo es móvil.
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  // Inicializa el hook de navegación.
  const navigate = useNavigate();
  // Inicializa el hook de audio.
  const { play } = useAudio();

  // --- Lógica de Rive ---
  // Inicializa el componente Rive para la barra de tiempo.
  const { RiveComponent } = useRive({
    src: barraTiempoRiv,
    stateMachines: RIVE_STATE_MACHINE,
    autoplay: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
  });

  // Efecto para manejar el cambio de tamaño de la ventana y actualizar `isMobile`.
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // --- Contenido y Pasos del Tutorial ---
  // Array de opciones para la pregunta.
  const opciones = [
    'La interpretación crítica de los datos, considerando qué variables se incluyen y cuáles se omiten.',
    'Confiar en cifras oficiales puede ser válido si se reconoce su origen y el método utilizado para su cálculo.',
    'Los datos deben ser analizados como parte de una construcción técnica que puede estar integrada a discursos políticos.',
    'El desempleo puede ser percibido como menos prioritario cuando hay crecimiento sostenido del producto interno bruto.',
  ];

  // Definición de los pasos del tutorial.
  const tutorialSteps = [
    { id: 0, text: '¡Hola! Vamos a revisar esta pregunta paso a paso.', highlightId: null, animation: TutorialKiss, offset: { desktop: { top: 200, left: 50 }, mobile: { top: 150, left: 50 } } },
    { id: 1, text: 'Esta es la barra de tiempo. Intenta responder antes de que se acabe.', highlightId: 'barra-tiempo-tutorial', animation: TutorialReloj, offset: { desktop: { top: 80, left: 0 }, mobile: { top: 90, left: 0 } } },
    { id: 2, text: 'Aquí tienes el contexto de la situación económica.', highlightId: 'contexto-tutorial', animation: TutorialHablando, offset: { desktop: { top: 300, left: 0 }, mobile: { top: 380, left: 0 } } },
    { id: 3, text: 'Esta es la pregunta que debes analizar.', highlightId: 'pregunta-tutorial', animation: TutorialJun, offset: { desktop: { top: 180, left: 0 }, mobile: { top: 220, left: 0 } } },
    { id: 4, text: 'Selecciona la opción que consideres correcta de esta lista.', highlightId: 'opciones-tutorial', animation: TutorialLista, offset: { desktop: { top: -350, left: 0 }, mobile: { top: 150, left: 0 } } },
  ] as const;

  const currentStep = tutorialSteps[tutorialStep];
  const highlightId = currentStep?.highlightId ?? null;

  // Función para calcular la posición de la ventana del tutorial.
  const getStepPosition = () => {
    const step = tutorialSteps[tutorialStep];
    const highlightEl = document.getElementById(step.highlightId ?? '');
    const offset = isMobile ? step.offset?.mobile : step.offset?.desktop;
    // Si no hay un elemento a resaltar, se centra la ventana.
    if (!highlightEl && step.highlightId === null) return { top: offset?.top ?? 100, left: window.innerWidth / 2 - 160 };
    // Si hay un elemento, se calcula la posición relativa a este.
    if (highlightEl) {
      const rect = highlightEl.getBoundingClientRect();
      return {
        top: rect.top + window.scrollY + (offset?.top ?? -180),
        left: rect.left + window.scrollX + rect.width / 2 - 160 + (offset?.left ?? 0),
      };
    }
    // Posición por defecto.
    return { top: 100, left: 100 };
  };

  // Handler para el botón "Continuar".
  const handleStart = () => {
    play('ui.continue');
    navigate('/tutorialpreg3'); // Navega a la siguiente pregunta del tutorial.
  };

  // Renderizado del componente.
  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] font-inter overflow-hidden relative">
      {/* Capa que deshabilita la interacción durante el tutorial. */}
      <div className={tutorialStep < tutorialSteps.length ? 'absolute inset-0 z-30' : 'pointer-events-none'} />

      {/* --- NUEVA UI BASADA EN Opcionmultiple.tsx --- */}
      <div className="relative w-full font-inter flex flex-col p-4">
        {/* Barra de Tiempo (Rive) */}
        <div id="barra-tiempo-tutorial" className="w-full max-w-xl mx-auto h-8 mt-2 mb-6 md:mb-6 overflow-hidden">
          <RiveComponent className="w-full h-full" />
        </div>

        {/* Sección de Contexto */}
        <div id="contexto-tutorial" className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-8">
          <motion.img src={Personaje} alt="Personaje" className="w-24 md:w-28 drop-shadow-lg shrink-0" />
          <motion.div className="relative max-w-[720px] w-full bg-white/10 backdrop-blur-sm text-white font-medium p-4 md:p-5 rounded-2xl shadow-lg border border-white/10">
            <p className="text-center md:text-left text-pretty">
              Durante una campaña electoral, un candidato afirma que el desempleo ha bajado al 6%. Días después, un informe independiente muestra un aumento en el empleo informal.
            </p>
          </motion.div>
        </div>

        {/* Sección de Pregunta */}
        <div id="pregunta-tutorial" className="w-full items-center justify-center text-center py-8 md:py-12">
          <h2 className="text-2xl md:text-3xl font-bold text-white text-balance">
            ¿Qué debe tener en cuenta un estudiante de economía ante esta situación?
          </h2>
        </div>

        {/* Sección de Opciones */}
        <div id="opciones-tutorial" className="w-full">
          <div className="w-full max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-y-3 md:gap-y-3 gap-x-3 md:gap-x-4 p-6 md:p-10 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10 mb-5 justify-items-center">
            {opciones.map((op, i) => {
              const active = opcionSeleccionada === op;
              return (
                <motion.button
                  key={i}
                  onClick={() => setOpcionSeleccionada(op)}
                  className={`relative rounded-xl w-full md:w-[700px] max-w-full min-h-[96px] md:min-h-[104px] h-full px-10 py-4 md:py-5 text-left text-[15px] leading-snug font-semibold border transition-all duration-300 overflow-hidden min-w-0 break-words text-pretty ${
                    active
                      ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white border-transparent shadow-lg shadow-orange-500/30'
                      : 'bg-white/5 border-white/10 text-white hover:bg-white/10'
                  }`}
                >
                  <span className="relative z-10 block">{op}</span>
                  <AnimatePresence>
                    {active && (
                      <motion.div className="absolute top-3 right-3 w-6 h-6 bg-white/20 rounded-full flex items-center justify-center">
                        <IconRegistry name="FaCheck" className="text-white text-sm" />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Botón para avanzar del tutorial (se muestra al final) */}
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
                onClick={() => setTutorialStep(tutorialStep + 1)}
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
    </div>
  );
};

export default Tutorialpreg2;