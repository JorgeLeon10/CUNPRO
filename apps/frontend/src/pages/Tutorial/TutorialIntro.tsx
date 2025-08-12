// src/pages/tutorial/TutorialIntro.tsx
import React, { useEffect, useMemo, useState } from 'react';
import Lottie from 'lottie-react';
import { FaTruck, FaShoppingCart } from 'react-icons/fa';
import { MdPrecisionManufacturing } from 'react-icons/md';
import clsx from 'clsx';
import TutorialCursor from '../../assets/Animations/TutorialCursor.json';
import TutorialLista from '../../assets/Animations/TutorialLista.json';
import TutorialReloj from '../../assets/Animations/TutorialReloj.json';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import type { JSX } from 'react';
import { useAudio } from '../audio/useAudio';

type IconItem = {
  id: string;
  label: string;
  icon: JSX.Element;
};

type TutorialStep = {
  id: number;
  text: string;
  highlightId: string | null;
  animation: object;
  offset?: {
    desktop?: { top?: number; left?: number };
    mobile?: { top?: number; left?: number };
  };
};

const icons: IconItem[] = [
  { id: 'produccion', label: 'Producción',   icon: <MdPrecisionManufacturing className="text-5xl" /> },
  { id: 'distribucion', label: 'Distribución', icon: <FaTruck className="text-5xl" /> },
  { id: 'consumo', label: 'Consumo',         icon: <FaShoppingCart className="text-5xl" /> },
];

const DURATION = 30; // seg

const TutorialIntro: React.FC = () => {
  const navigate = useNavigate();

  const [droppedItems, setDroppedItems] = useState<(IconItem | null)[]>([null, null, null]);
  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);
  const [tutorialStep, setTutorialStep] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(100);
  const [isMobile, setIsMobile] = useState<boolean>(window.innerWidth < 768);

  // 🔊 hook de audio (con fallback seguro para evitar errores si el contexto no existe)
  const audio = useAudio();
  const play = useMemo(() => audio?.play ?? (() => {}), [audio]);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const tutorialSteps: TutorialStep[] = [
    {
      id: 0,
      text: '¡Hola! Soy tu guía. Vamos a entender cómo funciona esta pregunta interactiva.',
      highlightId: null,
      animation: TutorialCursor,
      offset: { desktop: { top: 200, left: 800 }, mobile: { top: 200, left: 50 } },
    },
    {
      id: 1,
      text: 'Aquí está la barra de tiempo. Trata de responder antes de que se acabe.',
      highlightId: 'barra-tiempo',
      animation: TutorialReloj,
      offset: { desktop: { top: 100, left: 200 }, mobile: { top: 50, left: 50 } },
    },
    {
      id: 2,
      text: 'Aquí debes colocar las etapas en el orden correcto.',
      highlightId: 'cuadros-destino',
      animation: TutorialLista,
      offset: { desktop: { top: 100, left: 200 }, mobile: { top: 50, left: 50 } },
    },
    {
      id: 3,
      text: 'Y aquí puedes arrastrar las etapas del circuito económico.',
      highlightId: 'zona-arrastrables',
      animation: TutorialCursor,
      offset: { desktop: { top: 100, left: 200 }, mobile: { top: 50, left: 50 } },
    },
  ];

  const currentStep = tutorialSteps[tutorialStep];
  const highlightId = currentStep?.highlightId ?? undefined;

  // ⏳ barra de tiempo (sin sonidos por segundo)
  useEffect(() => {
    if (timeLeft <= 0) return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => Math.max(prev - 100 / DURATION, 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [timeLeft]);

  // Drag & Drop + sonidos
  const handleDrop = (index: number, e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const itemId = e.dataTransfer.getData('item');
    const item =
      icons.find((i) => i.id === itemId) || droppedItems.find((i) => i?.id === itemId);
    if (!item) return;

    const newItems = droppedItems.map((d) => (d?.id === itemId ? null : d));
    newItems[index] = item;
    setDroppedItems(newItems);

    play('feedback.drop', { volume: 0.9 });
  };

  const handleDragStart = (e: React.DragEvent, itemId: string) => {
    e.dataTransfer.setData('item', itemId);
    setDraggedItemId(itemId);
    play('feedback.select', { volume: 0.9 });
  };

  const handleRemove = (index: number) => {
    const next = [...droppedItems];
    next[index] = null;
    setDroppedItems(next);
    play('ui.popup', { volume: 0.7 });
  };

  const isInDropzone = (id: string) => droppedItems.some((item) => item?.id === id);

  const getStepPosition = () => {
    const step = tutorialSteps[tutorialStep];
    const el = step.highlightId ? document.getElementById(step.highlightId) : null;
    const offset = isMobile ? step.offset?.mobile : step.offset?.desktop;

    if (!el) {
      return { top: offset?.top ?? 100, left: offset?.left ?? 100 };
    }
    const rect = el.getBoundingClientRect();
    return {
      top: rect.top + window.scrollY + (offset?.top ?? -180),
      left: rect.left + window.scrollX + rect.width / 2 - 160 + (offset?.left ?? 0),
    };
  };

  const handleStart = () => {
    play('ui.continue', { volume: 1 });
    navigate('/tutorialpreg2');
  };

  return (
    <div className="relative">
      <div className={tutorialStep < tutorialSteps.length ? 'pointer-events-none' : ''}>
        <div className="min-h-screen w-full bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] flex flex-col items-center justify-start py-10 px-4 text-white relative">
          <div className="max-w-6xl w-full mb-8 relative" id="barra-tiempo">
            <div className="flex items-center justify-between mb-20">
              <div className="w-full mx-4 bg-gray-300 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-green-500 h-full rounded-full transition-all duration-300"
                  style={{ width: `${timeLeft}%` }}
                />
              </div>
            </div>

            <p className="text-center text-sm sm:text-base md:text-lg font-medium leading-snug">
              Durante una feria agrícola, los pasos del circuito económico fueron discutidos entre productores y comerciantes.
            </p>
            <p className="text-center text-4xl sm:text-xl md:text-2xl font-bold mt-2 leading-tight">
              ¿Cuál es la secuencia correcta del circuito económico?
            </p>
            <div className="bg-white text-black text-center text-sm sm:text-base font-medium rounded-xl py-3 px-4 shadow mt-4">
              ¿Qué tipo de mercado se evidencia y qué problema enfrentan?
            </div>
          </div>

          {/* Cuadros de posición */}
          <div className="flex flex-col lg:flex-row gap-10 w-full max-w-6xl items-start justify-center">
            <div className="flex flex-col items-center gap-8 mx-auto w-fit" id="cuadros-destino">
              {droppedItems.map((item, index) => (
                <div
                  key={index}
                  onDrop={(e) => handleDrop(index, e)}
                  onDragOver={(e) => e.preventDefault()}
                  className={clsx(
                    'w-40 h-24 sm:w-44 sm:h-28 md:w-52 md:h-32 bg-white rounded-2xl shadow-lg flex items-center justify-center transition-all duration-300',
                    draggedItemId && 'outline-2 outline-blue-600'
                  )}
                >
                  {item ? (
                    <div
                      className="flex flex-col items-center text-indigo-900 cursor-pointer"
                      draggable
                      onDragStart={(e) => handleDragStart(e, item.id)}
                      onDoubleClick={() => handleRemove(index)}
                    >
                      {item.icon}
                      <span className="text-sm font-medium mt-1">{item.label}</span>
                    </div>
                  ) : (
                    <span className="text-4xl text-gray-400">{index + 1}</span>
                  )}
                </div>
              ))}
            </div>

            {/* Zona arrastrables */}
            <div
              className="flex flex-col bg-indigo-900 rounded-3xl w-full max-w-[700px] h-[450px] shadow-lg overflow-hidden"
              id="zona-arrastrables"
            >
              <div className="bg-indigo-950 text-white text-center p-6 text-sm font-medium rounded-t-3xl">
                Arrastra cada etapa del circuito económico al orden correcto según su secuencia:
                producción, distribución y consumo.
              </div>
              <div className="flex flex-wrap justify-center items-center gap-16 p-10">
                {icons.map(
                  (item) =>
                    !isInDropzone(item.id) && (
                      <div
                        key={item.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, item.id)}
                        className="flex flex-col items-center text-white cursor-grab hover:scale-105 transition-transform"
                      >
                        {item.icon}
                        <span className="text-base font-medium mt-1">{item.label}</span>
                      </div>
                    )
                )}
              </div>
            </div>
          </div>

          {/* Botón continuar */}
          <div className="w-full flex justify-center mt-10 md:mt-20">
            <button
              onMouseDown={() => play('ui.click', { volume: 1 })} // click inmediato
              onClick={handleStart}
              className="bg-green-600 hover:bg-green-700 text-white text-lg font-medium px-10 py-3 rounded-lg shadow-md transition"
            >
              Continuar
            </button>
          </div>
        </div>
      </div>

      {/* Overlay/tutorial */}
      {tutorialStep < tutorialSteps.length && (
        <>
          <div className="fixed inset-0 bg-[#00000021] z-40" />

          <AnimatePresence>
            {highlightId && (
              <motion.div
                key={`${highlightId}-${tutorialStep}`}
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
              style={{ position: 'absolute', ...getStepPosition(), maxWidth: '320px', zIndex: 50 }}
              className="bg-white text-black p-6 rounded-xl shadow-lg text-center"
            >
              <div className="flex items-center justify-center">
                <Lottie
                  animationData={currentStep.animation}
                  loop
                  autoplay
                  style={{ width: 200, height: 200, filter: 'drop-shadow(0px 5px 5px rgba(92, 100, 167, 0.58))' }}
                />
              </div>

              <motion.p
                className="text-lg font-medium mb-4"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                {currentStep.text}
              </motion.p>

              <motion.button
          // sonido inmediato al presionar (mouse y touch)
          onMouseDown={() => play('ui.click', { volume: 1 })}
          onPointerDown={(e) => {
            if (e.pointerType !== 'mouse') play('ui.click', { volume: 1 });
          }}
          // sonido de transición y avanzar paso al soltar/click
          onClick={() => {
            play('misc.transition1', { volume: 0.1 });
            setTutorialStep(tutorialStep + 1);
          }}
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

export default TutorialIntro;