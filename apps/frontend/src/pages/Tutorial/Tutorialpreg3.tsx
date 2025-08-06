// 👇 Importaciones
import React, { useState, useEffect } from 'react';
import Personaje from '../../assets/images/Personaje2.svg';
import { motion, AnimatePresence } from 'framer-motion';
import KUN from '../../assets/images/Feliz.svg';

const Tutorialpreg2 = () => {
  const [opcionSeleccionada, setOpcionSeleccionada] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(100);
  const [tutorialStep, setTutorialStep] = useState(0);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [mostrarMas, setMostrarMas] = useState(false); // 👈 NUEVO ESTADO
  const DURATION = 30;

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (timeLeft <= 0) return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => Math.max(prev - 100 / DURATION, 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [timeLeft]);

  // 👇 Pasos del tutorial
  const tutorialSteps = [
    {
      id: 0,
      text: '¡Hola! Vamos a revisar esta pregunta paso a paso.',
      highlightId: null,
      offset: { desktop: { top: 200, left: 800 }, mobile: { top: 150, left: 50 } },
    },
    {
      id: 1,
      text: 'Esta es la barra de tiempo. Intenta responder antes de que se acabe.',
      highlightId: 'barra-tiempo',
      offset: { desktop: { top: 70, left: 0 }, mobile: { top: 50, left: 0 } },
    },
    {
      id: 2,
      text: 'Aquí tienes el contexto de la situación económica. Oprime el botón Leer más si quieres ampliar la información.',
      highlightId: 'contexto',
      offset: { desktop: { top: 300, left: 0}, mobile: { top: -100, left: 0 } },
    },
    {
      id: 3,
      text: 'Esta es la pregunta que debes analizar.',
      highlightId: 'pregunta',
      offset: { desktop: { top: -310, left: 0 }, mobile: { top: -380, left: 0 } },
    },
    {
      id: 4,
      text: 'Selecciona la opción que consideres correcta.',
      highlightId: 'opciones',
      offset: { desktop: { top: -310, left:0}, mobile: { top: 100, left: 0 } },
    },
  ];

  const currentStep = tutorialSteps[tutorialStep];
  const highlightId = currentStep?.highlightId;

  const getStepPosition = () => {
    const step = tutorialSteps[tutorialStep];
    const highlightEl = document.getElementById(step.highlightId ?? '');
    const offset = isMobile ? step.offset?.mobile : step.offset?.desktop;
    if (!highlightEl) {
      return { top: offset?.top ?? 100, left: offset?.left ?? 100 };
    }
    const rect = highlightEl.getBoundingClientRect();
    return {
      top: rect.top + window.scrollY + (offset?.top ?? -180),
      left: rect.left + window.scrollX + rect.width / 2 - 160 + (offset?.left ?? 0),
    };
  };

  const opciones = [
    'La interpretación crítica de los datos, considerando qué variables se incluyen y cuáles se omiten.',
    'Confiar en cifras oficiales puede ser válido si se reconoce su origen y el método utilizado para su cálculo.',
    'Los datos deben ser analizados como parte de una construcción técnica que puede estar integrada a discursos políticos.',
    'El desempleo puede ser percibido como menos prioritario cuando hay crecimiento sostenido del producto interno bruto.',
  ];

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] font-inter overflow-hidden relative">
      {/* Bloqueo de interacción */}
      <div className={tutorialStep < tutorialSteps.length ? 'pointer-events-none' : ''}>
        {/* Barra de progreso */}
        <div id="barra-tiempo" className="flex items-center justify-between mt-10 mb-16 px-4">
          <div className="w-full mx-6 md:mx-40 bg-gray-300 h-2 rounded-full overflow-hidden">
            <div
              className="bg-green-500 h-full rounded-full transition-all duration-300"
              style={{ width: `${timeLeft}%` }}
            />
          </div>
        </div>

        {/* Personaje y contexto */}
        <div
        id="contexto"
        className="flex flex-col items-center md:flex-row md:justify-center gap-6 lg:gap-16 px-6 md:px-10 mb-4"
        >
        <img src={Personaje} alt="Personaje" className="w-32 md:w-36" />
        <div className="flex flex-col items-center md:items-start max-w-xl bg-white text-slate-950 text-sm font-medium p-4 rounded-xl shadow relative">
            <p className="text-center md:text-left">
            Durante una campaña electoral en una ciudad intermedia, un candidato afirma: “En mi
            gobierno, el desempleo ha bajado al 6%”. Días después, una organización independiente
            publica un informe que muestra un aumento significativo en el empleo informal y el
            subempleo. La población queda confundida frente a las distintas interpretaciones. Un grupo
            de estudiantes analiza cómo deben abordarse estas cifras en economía.
            </p>

            {/* 👇 Botón leer más pegado */}
            <div id="leer-mas" className="mt-3 flex justify-center w-full">
            <button
                onClick={() => setMostrarMas(true)}
                className="bg-white text-indigo-900 font-semibold px-4 py-1 rounded-full shadow-md border border-indigo-900 hover:bg-indigo-100 transition text-xs"
            >
                Leer más
            </button>
            </div>
        </div>
        </div>

        {/* 👇 MODAL flotante para el contexto ampliado */}
        <AnimatePresence>
        {mostrarMas && (
            <>
            <motion.div
                className="fixed inset-0 bg-black bg-opacity-50 z-50"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMostrarMas(false)}
            />
            <motion.div
                className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white text-black max-w-lg w-[90%] p-6 rounded-xl shadow-2xl z-50"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
            >
                <h3 className="text-lg font-bold mb-3">Contexto ampliado</h3>
                <p className="text-sm text-justify mb-4">
                En economía, las cifras pueden ser interpretadas de distintas formas dependiendo de su
                contexto político, técnico y social. Es importante no solo confiar en los números, sino
                también analizar qué variables se están considerando, cómo se han recolectado los datos,
                y qué intereses pueden estar influyendo en la forma en que se comunican. Esta situación
                invita a reflexionar sobre la necesidad de un pensamiento crítico y la capacidad de
                análisis de fuentes diversas.
                </p>
                <div className="flex justify-end">
                <button
                    onClick={() => setMostrarMas(false)}
                    className="bg-indigo-900 text-white px-4 py-2 rounded-lg hover:bg-indigo-800  transition text-sm"
                >
                    Cerrar
                </button>
                </div>
            </motion.div>
            </>
        )}
        </AnimatePresence>

        {/* Pregunta */}
        <div id="pregunta" className="w-full bg-gray-400 py-4 px-4 shadow-md mb-0">
          <h2 className="text-white text-center text-xl md:text-xl font-bold leading-snug tracking-wide">
            ¿Qué debe tener en cuenta un estudiante de economía ante esta situación?
          </h2>
        </div>

        <div className="w-full h-6 bg-[#0b0046]"></div>

        {/* Opciones */}
        <div id="opciones" className="bg-white py-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-20 gap-y-5 px-6 md:px-80">
            {opciones.map((opcion, index) => (
              <button
                key={index}
                onClick={() => setOpcionSeleccionada(index)}
                className={`rounded-xl p-6 text-center font-semibold border border-blue-850 transition-all duration-300 ${
                  opcionSeleccionada === index
                    ? 'bg-[#FFA500] text-white'
                    : 'bg-white text-sky-950 hover:bg-sky-100'
                }`}
              >
                {opcion}
              </button>
            ))}
          </div>
        </div>

        {/* Botón continuar */}
        <div className="flex justify-center py-10 bg-transparent">
          <button className="bg-green-600 text-white text-xl font-bold px-12 py-3 rounded-lg hover:bg-green-700 transition">
            Continuar
          </button>
        </div>
      </div>

      {/* Overlay y personaje tutorial */}
      {tutorialStep < tutorialSteps.length && (
        <>
          <div className="fixed inset-0 bg-[#00000021] z-40" />
          <AnimatePresence>
            {highlightId && (
              <motion.div
                key={highlightId + tutorialStep}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
                className="absolute z-50 pointer-events-none"
                style={{
                  top: (document.getElementById(highlightId)?.offsetTop ?? 0) - 12,
                  left: (document.getElementById(highlightId)?.offsetLeft ?? 0) - 12,
                  width: (document.getElementById(highlightId)?.offsetWidth ?? 0) + 24,
                  height: (document.getElementById(highlightId)?.offsetHeight ?? 0) + 24,
                }}
              >
                <div className="w-full h-full rounded-xl border-[3px] border-[#00ff15] shadow-[0_0_25px_rgba(34,197,94,0.4)] animate-pulse bg-[#ffffff2a]" />
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            <motion.div
              key={tutorialStep}
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ duration: 0.4 }}
              style={{
                position: 'absolute',
                ...getStepPosition(),
                maxWidth: '320px',
                zIndex: 50,
              }}
              className="bg-white text-black p-6 rounded-xl shadow-lg text-center"
            >
              <motion.img
                src={KUN}
                alt="Guía"
                className="w-20 mx-auto mb-4"
              />
              <motion.p
                className="text-lg font-medium mb-4"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                {currentStep.text}
              </motion.p>
              <motion.button
                onClick={() => setTutorialStep(tutorialStep + 1)}
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg text-lg font-semibold transition shadow"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Continuar
              </motion.button>
            </motion.div>
          </AnimatePresence>
        </>
      )}
    </div>
  );
};

export default Tutorialpreg2;
