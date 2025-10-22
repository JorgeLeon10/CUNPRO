import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Lottie from "lottie-react";
import { motion, AnimatePresence } from "framer-motion";
import { useRive, Layout, Fit, Alignment } from "@rive-app/react-canvas";
import barraTiempoRiv from "@/assets/Rive/barradetiempo.riv";
import cunjrRiv from "@/assets/Rive/cunjr.riv";

// Importaciones para el flujo del tutorial
import tutorialVideo from "@/assets/Videos/Tutorial/interactivatres.mp4"; // Video para esta pregunta
import TutorialCursor from "@/assets/Animations/TutorialCursor.json";

// Tipo para las palabras clave, ahora local al archivo
type PalabraClave = {
  id: string;
  texto: string;
};

const RIVE_STATE_MACHINE = "State Machine 1";
const BLANK_PLACEHOLDER = "__BLANK__";

const Tutorialpreg5: React.FC = () => {
  const navigate = useNavigate();

  // --- Estados de la Lógica de la Pregunta (de InteractivaV3) ---
  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);
  const [isComplete, setIsComplete] = useState(false);

  // --- Estado del Flujo del Tutorial ---
  const [tutorialPhase, setTutorialPhase] = useState<
    "video" | "prompt" | "interactive"
  >("video");

  // --- Contenido Hardcodeado para esta Página de Tutorial ---
  const enunciado =
    "Completa el párrafo con las palabras clave correctas para describir el ciclo económico.";
  const textoPrincipal = `El ciclo económico se compone de varias fases. La fase de ${BLANK_PLACEHOLDER} se caracteriza por un aumento en la producción y el empleo. Le sigue la fase de auge, que puede llevar a una ${BLANK_PLACEHOLDER} si la demanda supera la oferta. Eventualmente, esto puede conducir a una ${BLANK_PLACEHOLDER}, donde la actividad económica disminuye, y finalmente a una fase de recuperación.`;
  const palabrasClave: PalabraClave[] = [
    { id: "1", texto: "expansión" },
    { id: "2", texto: "inflación" },
    { id: "3", texto: "recesión" },
  ];

  // --- Lógica de la Pregunta (adaptada de InteractivaV3) ---
  const { segmentos, numSlots } = useMemo(() => {
    const parts = textoPrincipal.split(BLANK_PLACEHOLDER);
    return { segmentos: parts, numSlots: parts.length - 1 };
  }, [textoPrincipal]);

  const [droppedItems, setDroppedItems] = useState<(PalabraClave | null)[]>(
    () => Array(numSlots).fill(null),
  );

  const { RiveComponent } = useRive({
    src: barraTiempoRiv,
    stateMachines: RIVE_STATE_MACHINE,
    autoplay: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
  });

  const { RiveComponent: RiveCunjrComponent } = useRive({
    src: cunjrRiv,
    stateMachines: RIVE_STATE_MACHINE,
    autoplay: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
  });

  // Efecto que revisa si la pregunta está completa
  useEffect(() => {
    const isQuestionComplete = droppedItems.every((item) => item !== null);
    setIsComplete(isQuestionComplete);
  }, [droppedItems]);

  const isInDropzone = useCallback(
    (id: string) => droppedItems.some((item) => item?.id === id),
    [droppedItems],
  );

  // Handlers de Drag & Drop
  const handleDragStart = (e: React.DragEvent, item: PalabraClave) => {
    e.dataTransfer.setData("application/json", JSON.stringify(item));
    setDraggedItemId(item.id);
  };
  const handleDragEnd = () => setDraggedItemId(null);
  const handleDragOver = (e: React.DragEvent) => e.preventDefault();
  const handleDrop = (e: React.DragEvent, slotIndex: number) => {
    e.preventDefault();
    try {
      const item = JSON.parse(
        e.dataTransfer.getData("application/json"),
      ) as PalabraClave;
      const newDroppedItems = [...droppedItems];
      const oldIndex = newDroppedItems.findIndex((d) => d?.id === item.id);
      if (oldIndex > -1) newDroppedItems[oldIndex] = null;
      const itemEnDestino = newDroppedItems[slotIndex];
      if (itemEnDestino && oldIndex > -1)
        newDroppedItems[oldIndex] = itemEnDestino;
      newDroppedItems[slotIndex] = item;
      setDroppedItems(newDroppedItems);
    } catch (error) {
      console.error("Error al soltar el elemento:", error);
    }
    setDraggedItemId(null);
  };
  const handleRemove = (id: string) => {
    setDroppedItems((prev) =>
      prev.map((item) => (item?.id === id ? null : item)),
    );
  };

  // Handlers para el flujo del tutorial y navegación
  const handleShowPrompt = () => setTutorialPhase("prompt");
  const handleStartInteraction = () => setTutorialPhase("interactive");
  const handleContinue = () => navigate("/Tutorialpreg6"); // Navega al dashboard al finalizar

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] flex items-center justify-center p-4">
      {/* --- Lógica del Overlay y Pop-up del Tutorial --- */}
      <div
        className={
          tutorialPhase !== "interactive"
            ? "absolute inset-0 z-40"
            : "pointer-events-none"
        }
      />
      <AnimatePresence>
        {tutorialPhase === "video" && (
          <motion.div
            key="video-view"
            className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          >
            <motion.div
              className="relative bg-white/10 p-4 md:p-6 rounded-2xl shadow-2xl w-full max-w-3xl text-center"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
            >
              <h2 className="text-xl md:text-2xl font-bold text-white mb-4">
                Mira cómo se completa el texto
              </h2>
              <div className="aspect-video w-full bg-black rounded-lg overflow-hidden border border-white/20">
                <video
                  src={tutorialVideo}
                  className="w-full h-full object-cover"
                  autoPlay
                  muted
                  loop
                  playsInline
                />
              </div>
              <motion.button
                onClick={handleShowPrompt}
                className="mt-6 bg-green-600 hover:bg-green-700 text-white px-8 py-2 rounded-lg text-base font-semibold transition shadow-lg"
              >
                Siguiente
              </motion.button>
            </motion.div>
          </motion.div>
        )}
        {tutorialPhase === "prompt" && (
          <motion.div
            key="prompt-view"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1, transition: { delay: 0.2 } }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative bg-white text-black p-8 rounded-xl shadow-lg text-center w-full max-w-sm"
            >
              <div className="flex items-center justify-center -mt-20 mb-2">
                <Lottie
                  animationData={TutorialCursor}
                  loop
                  autoplay
                  style={{ width: 180, height: 180 }}
                />
              </div>
              <p className="text-lg font-semibold mb-1">¡Ahora inténtalo tú!</p>
              <p className="text-base font-medium text-gray-600 mb-6">
                Arrastra las palabras para completar el texto.
              </p>
              <motion.button
                onClick={handleStartInteraction}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-2 rounded-lg text-base font-semibold transition shadow"
              >
                Iniciar
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- Contenido de la Pregunta (Layout de InteractivaV3) --- */}
      <div className="w-full max-w-6xl mx-auto text-white font-inter flex flex-col">
        <div className="w-full max-w-2xl mx-auto h-6 mb-8 md:mb-10">
          <RiveComponent />
        </div>
        <motion.div
          className="w-full bg-slate-900/50 border border-white/10 rounded-xl p-5 text-center text-white/90 mb-10"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <p className="font-semibold text-base md:text-lg">{enunciado}</p>
        </motion.div>
        <motion.div
          className={`w-full rounded-2xl border bg-blue-950/20 p-6 md:p-10 mb-5 transition-colors duration-300 flex flex-col md:flex-row items-center gap-x-12 ${
            draggedItemId ? "border-blue-400/50" : "border-blue-400/20"
          }`}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="w-40 h-40 md:w-64 md:h-64 flex-shrink-0 mb-6 md:mb-0">
            <RiveCunjrComponent />
          </div>
          <div className="flex-grow">
            <div className="text-base md:text-xl leading-10 md:leading-loose text-blue-100/90 text-balance text-left">
              {segmentos.map((segmento, i) => (
                <React.Fragment key={i}>
                  {segmento}
                  {i < numSlots && (
                    <span
                      onDrop={(e) => handleDrop(e, i)}
                      onDragOver={handleDragOver}
                      className="inline-block align-baseline mx-1"
                    >
                      {droppedItems[i] ? (
                        <span
                          draggable
                          onDragStart={(e) =>
                            handleDragStart(e, droppedItems[i]!)
                          }
                          onDragEnd={handleDragEnd}
                          onClick={() => handleRemove(droppedItems[i]!.id)}
                          className="inline-block px-3 py-1 bg-gradient-to-r from-orange-500 to-amber-500 shadow-inner shadow-black/20 rounded-lg font-bold text-white cursor-pointer text-sm align-baseline"
                        >
                          {droppedItems[i]!.texto}
                        </span>
                      ) : (
                        <span
                          className={`inline-block align-baseline min-w-[3rem] border-b-2 transition-colors duration-200 ${
                            draggedItemId
                              ? "border-orange-500 border-solid"
                              : "border-blue-300/50 border-dotted"
                          }`}
                        />
                      )}
                    </span>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </motion.div>
        <div className="w-full bg-black/20 p-6 rounded-2xl mt-auto">
          <p className="text-center text-white/80 mb-5 font-semibold">
            Arrastra las palabras para completar el texto
          </p>
          <div className="flex flex-wrap justify-center items-center gap-4">
            {palabrasClave
              .filter((p) => !isInDropzone(p.id))
              .map((palabra, i) => (
                <motion.div
                  key={palabra.id}
                  className="shadow-lg rounded-lg"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.1 + i * 0.1 }}
                  whileHover={{
                    y: -5,
                    scale: 1.05,
                    boxShadow: "0px 10px 20px rgba(0,0,0,0.2)",
                  }}
                >
                  <div
                    draggable
                    onDragStart={(e) => handleDragStart(e, palabra)}
                    onDragEnd={handleDragEnd}
                    className="bg-gradient-to-br from-indigo-800 to-indigo-900 rounded-lg font-semibold cursor-grab active:cursor-grabbing border border-indigo-700"
                  >
                    <div className="px-5 py-2">{palabra.texto}</div>
                  </div>
                </motion.div>
              ))}
          </div>
        </div>
        {isComplete && tutorialPhase === "interactive" && (
          <div className="flex justify-center mt-8">
            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={handleContinue}
              className="bg-green-600 text-white text-xl font-bold px-12 py-3 rounded-lg hover:bg-green-700 transition"
            >
              ¡Entendido, continuar!
            </motion.button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Tutorialpreg5;
