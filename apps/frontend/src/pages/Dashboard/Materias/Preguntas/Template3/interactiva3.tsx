// src/pages/Dashboard/Materias/Preguntas/Template3/interactiva3.tsx
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useRive, Layout, Fit, Alignment } from "@rive-app/react-canvas";
import cunjrRiv from "@/assets/Rive/cunjr.riv";

type PalabraClave = { id: string; texto: string };

type Props = {
  enunciado?: string;
  contexto?: string;           // compat
  textoPrincipal: string;      // viene con _BLANK_ o __BLANK__
  palabrasClave: PalabraClave[];
  onChange: (value: string[]) => void;      // ids en orden de huecos
  onValidityChange: (ok: boolean) => void;  // true cuando todos llenos
};

const RIVE_STATE_MACHINE = "State Machine 1";
// ✅ Acepta ambos marcadores y NO captura (para que split NO devuelva el token)
const BLANK_REGEX = /(?:__BLANK__|_BLANK_)/g;

const DEFAULT_HEADER =
  "Arrastra las palabras y organízalas para completar correctamente el texto.";

export default function Interactiva3({
  /* contexto, */
  textoPrincipal,
  palabrasClave,
  onChange,
  onValidityChange,
}: Props) {
  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);

  // --- Partir el texto y contar huecos con el MISMO regex ---
  const { segmentos, numSlots } = useMemo(() => {
    const safe = (textoPrincipal ?? "");
    const parts = safe.split(BLANK_REGEX); // NO conserva tokens
    const slots = (safe.match(BLANK_REGEX) ?? []).length; // conteo real de huecos
    // patrón esperado: parts.length === slots + 1
    return { segmentos: parts, numSlots: slots };
  }, [textoPrincipal]);

  // --- Estado de los huecos (en orden de aparición) ---
  const [droppedItems, setDroppedItems] = useState<(PalabraClave | null)[]>(
    () => Array.from({ length: numSlots }, () => null)
  );

  // Reset suave cuando cambia el # de slots o el texto
  useEffect(() => {
    setDroppedItems((prev) => {
      const next = Array.from({ length: numSlots }, () => null) as (PalabraClave | null)[];
      for (let i = 0; i < Math.min(prev.length, next.length); i++) next[i] = prev[i];
      return next;
    });
  }, [numSlots, textoPrincipal]);

  // Rive
  const { RiveComponent: RiveCunjrComponent } = useRive({
    src: cunjrRiv,
    stateMachines: RIVE_STATE_MACHINE,
    autoplay: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
  });

  // Notificar cambio y validez
  useEffect(() => {
    const filledIds = droppedItems.map((item) => item?.id || "");
    onChange(filledIds);
    onValidityChange(numSlots > 0 && droppedItems.every((item) => item !== null));
  }, [droppedItems, numSlots, onChange, onValidityChange]);

  // Utils
  const isInDropzone = useCallback(
    (id: string) => droppedItems.some((item) => item?.id === id),
    [droppedItems]
  );

  // DnD
  const handleDragStart = (e: React.DragEvent, item: PalabraClave) => {
    e.dataTransfer.setData("application/json", JSON.stringify(item));
    setDraggedItemId(item.id);
  };
  const handleDragEnd = () => setDraggedItemId(null);
  const handleDragOver = (e: React.DragEvent) => e.preventDefault();

  const handleDrop = (e: React.DragEvent, slotIndex: number) => {
    e.preventDefault();
    try {
      const item = JSON.parse(e.dataTransfer.getData("application/json")) as PalabraClave;
      setDroppedItems((prev) => {
        const next = [...prev];
        const oldIndex = next.findIndex((d) => d?.id === item.id);

        // si estaba en otro slot, intercambia
        if (oldIndex > -1) {
          const tmp = next[slotIndex];
          next[slotIndex] = next[oldIndex];
          next[oldIndex] = tmp ?? null;
        } else {
          next[slotIndex] = item;
        }
        return next;
      });
    } catch (err) {
      console.error("Error al soltar el elemento:", err);
    }
    setDraggedItemId(null);
  };

  const handleRemove = (id: string) => {
  setDroppedItems((prev) => prev.map((it) => (it?.id === id ? null : it)));
};

// 👇 NUEVO: coloca automáticamente en el primer hueco vacío con un clic
const handleQuickPlace = (item: PalabraClave) => {
  setDroppedItems((prev) => {
    // Evita duplicados (ya está colocada)
    if (prev.some((it) => it?.id === item.id)) return prev;

    const next = [...prev];
    const emptyIndex = next.findIndex((slot) => slot === null);
    if (emptyIndex !== -1) {
      next[emptyIndex] = item;
    }
    return next;
  });
};

  return (
    <div className="w-full max-w-6xl mx-auto p-4 md:p-2 text-white font-inter flex flex-col select-none">
      {/* Cabecera fija */}
      <motion.div
        className="w-full bg-slate-900/50 border border-white/10 rounded-xl p-5 text-left text-white/90 mb-8 md:mb-10"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <p className="font-medium text-base md:text-lg whitespace-pre-wrap">
          {DEFAULT_HEADER}
        </p>
      </motion.div>

      {/* Párrafo + personaje */}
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
          <div className="text-base md:text-xl leading-10 md:leading-loose text-blue-100/90 text-left">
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
                        onDragStart={(e) => handleDragStart(e, droppedItems[i]!)}
                        onDragEnd={handleDragEnd}
                        onClick={() => handleRemove(droppedItems[i]!.id)}
                        className="inline-block px-3 py-1 bg-gradient-to-r from-orange-500 to-amber-500 shadow-inner shadow-black/20 rounded-lg font-bold text-white cursor-pointer text-sm align-baseline"
                        role="button"
                        aria-label={`Quitar ${droppedItems[i]!.texto}`}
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
                        aria-label={`Hueco ${i + 1}`}
                      />
                    )}
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Paleta */}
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
                whileHover={{ y: -5, scale: 1.05 }}
              >
                <div
                  draggable
                  onDragStart={(e) => handleDragStart(e, palabra)}
                  onDragEnd={handleDragEnd}
                  onClick={() => handleQuickPlace(palabra)} // 👈 vuelve a colocar por clic
                  className="bg-gradient-to-br from-indigo-800 to-indigo-900 rounded-lg font-semibold cursor-grab active:cursor-grabbing border border-indigo-700"
                  role="button"
                  aria-label={`Colocar ${palabra.texto} en el siguiente hueco`}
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
