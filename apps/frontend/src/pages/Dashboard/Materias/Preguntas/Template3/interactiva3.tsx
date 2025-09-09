// src/pages/Dashboard/Materias/Preguntas/Plantilla3/InteractivaV3.tsx
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useRive, Layout, Fit, Alignment } from "@rive-app/react-canvas";
import barraTiempoRiv from "@/assets/Rive/barradetiempo.riv";
import cunjrRiv from "@/assets/Rive/cunjr.riv";

// Tipos de datos para esta plantilla
type PalabraClave = {
  id: string;
  texto: string;
};

type Props = {
  enunciado: string;
  textoPrincipal: string;
  palabrasClave: PalabraClave[];
  onChange: (value: string[]) => void;
  onValidityChange: (ok: boolean) => void;
};

const RIVE_STATE_MACHINE = "State Machine 1";
const BLANK_PLACEHOLDER = "__BLANK__";

export default function InteractivaV3({
  enunciado,
  textoPrincipal,
  palabrasClave,
  onChange,
  onValidityChange,
}: Props) {
  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);

  const { segmentos, numSlots } = useMemo(() => {
    const parts = textoPrincipal.split(BLANK_PLACEHOLDER);
    return { segmentos: parts, numSlots: parts.length - 1 };
  }, [textoPrincipal]);

  const [droppedItems, setDroppedItems] = useState<(PalabraClave | null)[]>(
    () => Array(numSlots).fill(null),
  );

  // Rive para la barra de tiempo superior
  const { RiveComponent } = useRive({
    src: barraTiempoRiv,
    stateMachines: RIVE_STATE_MACHINE,
    autoplay: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
  });

  // Instancia de Rive para la animación del personaje
  const { RiveComponent: RiveCunjrComponent } = useRive({
    src: cunjrRiv,
    stateMachines: RIVE_STATE_MACHINE,
    autoplay: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
  });

  useEffect(() => {
    const filledIds = droppedItems.map((item) => item?.id || "");
    onChange(filledIds);
    const isComplete = droppedItems.every((item) => item !== null);
    onValidityChange(isComplete);
  }, [droppedItems, onChange, onValidityChange]);

  const isInDropzone = useCallback(
    (id: string) => droppedItems.some((item) => item?.id === id),
    [droppedItems],
  );

  // --- Lógica de Arrastrar y Soltar (sin cambios) ---
  const handleDragStart = (e: React.DragEvent, item: PalabraClave) => {
    e.dataTransfer.setData("application/json", JSON.stringify(item));
    setDraggedItemId(item.id);
  };

  const handleDragEnd = () => setDraggedItemId(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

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

  return (
    <div className="w-full max-w-6xl mx-auto p-4 md:p-2 text-white font-inter flex flex-col">
      {/* 1. Header con Rive y espaciado mejorado */}
      <div className="w-full max-w-2xl mx-auto h-6 mb-8 md:mb-10">
        <RiveComponent />
      </div>

      {/* 2. Enunciado / Instrucción con diseño refinado */}
      <motion.div
        className="w-full bg-slate-900/50 border border-white/10 rounded-xl p-5 text-center text-white/90 mb-10"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <p className="font-semibold text-base md:text-lg">{enunciado}</p>
      </motion.div>

      {/* 3. Párrafo Interactivo con Flexbox para incluir la animación */}
      <motion.div
        className={`w-full rounded-2xl border bg-blue-950/20 p-6 md:p-10 mb-5 transition-colors duration-300 flex flex-col md:flex-row items-center gap-x-12 ${
          // MODIFICADO: Aumentado el gap
          draggedItemId ? "border-blue-400/50" : "border-blue-400/20"
        }`}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        {/* Contenedor para la animación Rive a la izquierda */}
        {/* MODIFICADO: Clases de tamaño aumentadas para hacer la animación más grande */}
        <div className="w-40 h-40 md:w-64 md:h-64 flex-shrink-0 mb-6 md:mb-0">
          <RiveCunjrComponent />
        </div>

        {/* Contenedor para el texto que ocupa el espacio restante */}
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
                      // Estado LLENO: píldora fluida como palabra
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
                      // Estado VACÍO: línea punteada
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

      {/* 4. Paleta de Palabras Clave con diseño mejorado */}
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
                  onDragStart={(e: React.DragEvent<HTMLDivElement>) =>
                    handleDragStart(e, palabra)
                  }
                  onDragEnd={handleDragEnd}
                  className="bg-gradient-to-br from-indigo-800 to-indigo-900 rounded-lg font-semibold cursor-grab active:cursor-grabbing border border-indigo-700"
                >
                  <div className="px-5 py-2">{palabra.texto}</div>
                </div>
              </motion.div>
            ))}
        </div>
      </div>
    </div>
  );
}
