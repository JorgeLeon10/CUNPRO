// src/pages/tutorial/TutorialIntro.tsx
import React, { useCallback, useEffect, useState } from 'react';
import Lottie from 'lottie-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';


// Importaciones para la nueva UI
import { useRive, Layout, Fit, Alignment } from '@rive-app/react-canvas';
import barraTiempoRiv from '@/assets/Rive/barradetiempo.riv';
import IconRegistry from '@/components/Ui/IconRegistry'; // Lo usaremos para los íconos de los botones

// Importaciones de Lottie y Audio
import TutorialCursor from '../../assets/Animations/TutorialCursor.json';
import TutorialLista from '../../assets/Animations/TutorialLista.json';
import TutorialReloj from '../../assets/Animations/TutorialReloj.json';
import { useAudio } from '../audio/useAudio';

// El tipo de opción para el tutorial
type OpcionTutorial = {
  id: string;
  label: string;
  icon: string; // Usaremos el nombre del ícono para el IconRegistry
};

const opcionesTutorial: OpcionTutorial[] = [
  { id: 'produccion', label: 'Producción', icon: 'MdPrecisionManufacturing' },
  { id: 'distribucion', label: 'Distribución', icon: 'FaTruck' },
  { id: 'consumo', label: 'Consumo', icon: 'FaShoppingCart' },
];

const TutorialIntro: React.FC = () => {
  const navigate = useNavigate();
  const { play } = useAudio();

  // --- Estados de la Lógica de la Pregunta ---
  const [droppedItems, setDroppedItems] = useState<(OpcionTutorial | null)[]>(() => Array(opcionesTutorial.length).fill(null));
  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);

  // --- Estados de la Lógica del Tutorial ---
  const [tutorialStep, setTutorialStep] = useState<number>(0);
  const [isMobile, setIsMobile] = useState<boolean>(window.innerWidth < 768);

  // --- Lógica de Rive ---
  const { RiveComponent } = useRive({
    src: barraTiempoRiv,
    stateMachines: 'State Machine 1',
    autoplay: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
  });

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // --- Pasos del Tutorial Actualizados ---
  const tutorialSteps = [
    { id: 0, text: '¡Hola! Soy tu guía. Vamos a entender cómo funciona esta pregunta interactiva.', highlightId: null, animation: TutorialCursor, offset: { desktop: { top: 200, left: 800 }, mobile: { top: 200, left: 50 } } },
    { id: 1, text: 'Aquí está la barra de progreso. ¡Intenta responder antes de que se acabe el tiempo!', highlightId: 'barra-tiempo-tutorial', animation: TutorialReloj, offset: { desktop: { top: 200, left: 0 }, mobile: { top: 180 } } },
    { id: 2, text: 'Estos son los espacios donde debes colocar las etapas en el orden correcto.', highlightId: 'zona-slots-tutorial', animation: TutorialLista, offset: { desktop: { top: 220, left: 0 }, mobile: { top: 500} } },
    { id: 3, text: 'Y desde aquí puedes arrastrar las etapas del circuito económico.', highlightId: 'paleta-opciones-tutorial', animation: TutorialCursor, offset: { desktop: { top: 265, left: 0 }, mobile: { top: -300 } } },
  ];

  const currentStep = tutorialSteps[tutorialStep];
  const highlightId = currentStep?.highlightId ?? undefined;

  // --- Lógica de Drag & Drop (adaptada de Interactiva.tsx) ---
  const isInDropzone = useCallback((id: string) => droppedItems.some((i) => i?.id === id), [droppedItems]);

  const handleDragStart = (e: React.DragEvent<HTMLElement>, itemId: string) => {
    e.dataTransfer.setData("item", itemId);
    setDraggedItemId(itemId);
    play('feedback.select');
  };

  const handleDragEnd = () => setDraggedItemId(null);
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => e.preventDefault();

  const handleDrop = (slotIndex: number, e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const itemId = e.dataTransfer.getData("item");
    if (!itemId) return;
    const itemData = opcionesTutorial.find((i) => i.id === itemId);
    if (!itemData) return;
    const newDroppedItems = [...droppedItems];
    const oldIndex = newDroppedItems.findIndex((d) => d?.id === itemId);
    if (oldIndex > -1) {
      [newDroppedItems[oldIndex], newDroppedItems[slotIndex]] = [newDroppedItems[slotIndex], newDroppedItems[oldIndex]];
    } else {
      newDroppedItems[slotIndex] = itemData;
    }
    setDroppedItems(newDroppedItems);
    setDraggedItemId(null);
    play('feedback.drop');
  };

  const handleRemove = (itemIdToRemove: string) => {
    setDroppedItems((prev) => prev.map((item) => (item?.id === itemIdToRemove ? null : item)));
    play('ui.popup');
  };
  
  const getStepPosition = () => {
    const step = tutorialSteps[tutorialStep];
    const el = step.highlightId ? document.getElementById(step.highlightId) : null;
    const offset = isMobile ? step.offset?.mobile : step.offset?.desktop;

    if (!el) return { top: offset?.top ?? 100, left: offset?.left ?? 100 };
    
    const rect = el.getBoundingClientRect();
    return {
      top: rect.top + window.scrollY + (offset?.top ?? -180),
      left: rect.left + window.scrollX + rect.width / 2 - 160 + (offset?.left ?? 0),
    };
  };

  const handleStart = () => {
    play('ui.continue');
    navigate('/tutorialpreg2'); // O a la ruta que corresponda
  };

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f]">
      {/* Capa que deshabilita la interacción durante el tutorial */}
      <div className={tutorialStep < tutorialSteps.length ? 'absolute inset-0 z-30' : 'pointer-events-none'} />

      {/* UI de la Pregunta Interactiva (el nuevo diseño) */}
      <div className="w-full max-w-5xl mx-auto flex flex-col items-center justify-start py-6 px-4 text-white">
        <div id="barra-tiempo-tutorial" className="w-full text-center mb-8">
          <h1 className="text-2xl md:text-3xl font-bold leading-tight">Tutorial Interactivo</h1>
          <p className="text-base md:text-lg font-medium text-white/90 mt-2 leading-snug">Aprende a resolver esta pregunta</p>
          <div className="w-full max-w-2xl mx-auto mt-6 h-8">
            <RiveComponent />
          </div>
        </div>

        <div id="zona-slots-tutorial" className="flex flex-col md:flex-row items-center justify-center gap-0 mb-12">
          {Array.from({ length: opcionesTutorial.length }).map((_, idx) => {
            const item = droppedItems[idx];
            const isDraggingOver = draggedItemId && !item;
            return (
              <React.Fragment key={`slot-wrapper-${idx}`}>
                <div
                  onDrop={(e) => handleDrop(idx, e)}
                  onDragOver={handleDragOver}
                  className={`w-32 h-32 md:w-36 md:h-36 lg:w-40 lg:h-40 bg-white/5 rounded-full flex items-center justify-center border-2 border-dashed transition-all duration-300 ${
                    isDraggingOver ? 'border-blue-500 bg-blue-500/10 scale-105' : 'border-white/20'
                  }`}
                >
                  {item && (
                    <div
                      draggable
                      onDragStart={(e) => handleDragStart(e, item.id)}
                      onDragEnd={handleDragEnd}
                      onClick={() => handleRemove(item.id)}
                      title="Clic para quitar"
                      className="w-28 h-28 md:w-32 md:h-32 lg:w-36 lg:h-36 bg-white rounded-full flex flex-col items-center justify-center text-center p-2 shadow-lg cursor-pointer transition-transform hover:scale-105"
                    >
                      <IconRegistry name={item.icon} className="text-4xl lg:text-5xl text-indigo-900" />
                      <span className="text-xs md:text-sm font-bold text-indigo-900 mt-2 px-1">{item.label}</span>
                    </div>
                  )}
                </div>
                {idx < opcionesTutorial.length - 1 && <div className="w-1 h-8 md:w-8 md:h-1 lg:w-16 bg-white/20" />}
              </React.Fragment>
            );
          })}
        </div>

        <div id="paleta-opciones-tutorial" className="w-full max-w-3xl bg-black/20 p-4 md:p-6 rounded-2xl">
          <p className="text-center text-white/80 mb-4 font-semibold">Arrastra los conceptos a la secuencia</p>
          <div className="flex flex-wrap justify-center items-center gap-4 md:gap-6">
            {opcionesTutorial
              .filter((op) => !isInDropzone(op.id))
              .map((op) => (
                <div
                  key={op.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, op.id)}
                  onDragEnd={handleDragEnd}
                  className="flex flex-col items-center justify-center text-center p-2 w-28 h-28 md:w-32 md:h-32 bg-indigo-900 rounded-xl cursor-grab active:cursor-grabbing transition-all hover:scale-105 hover:bg-indigo-800"
                >
                  <IconRegistry name={op.icon} className="text-3xl md:text-4xl text-white" />
                  <span className="text-xs md:text-sm font-semibold text-white mt-2">{op.label}</span>
                </div>
              ))}
          </div>
        </div>
        
        {/* Botón para avanzar del tutorial (se muestra al final) */}
        {tutorialStep >= tutorialSteps.length && (
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={handleStart}
            className="mt-10 bg-green-600 hover:bg-green-700 text-white text-lg font-medium px-10 py-3 rounded-lg shadow-md transition"
          >
            ¡Entendido, continuar!
          </motion.button>
        )}
      </div>

      {/* Lógica del Overlay y Pop-up del Tutorial */}
      {tutorialStep < tutorialSteps.length && (
        <>
          <div className="fixed inset-0 bg-black/50 z-40" />
          <AnimatePresence>
            {highlightId && (
              <motion.div
                key={`${highlightId}-${tutorialStep}`}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="absolute z-50 pointer-events-none"
                style={{
                  top: (document.getElementById(highlightId)?.offsetTop ?? 0) - 12,
                  left: (document.getElementById(highlightId)?.offsetLeft ?? 0) - 12,
                  width: (document.getElementById(highlightId)?.offsetWidth ?? 0) + 24,
                  height: (document.getElementById(highlightId)?.offsetHeight ?? 0) + 24,
                }}
              >
                <div className="w-full h-full rounded-2xl border-4 border-green-500 shadow-[0_0_35px_rgba(34,197,94,0.5)] bg-green-500/10 animate-pulse" />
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
                  play('misc.transition1');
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
    </div>
  );
};

export default TutorialIntro;
