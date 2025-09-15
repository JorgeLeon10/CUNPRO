import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  useRive,
  useStateMachineInput,
  Layout,
  Fit,
  Alignment,
} from "@rive-app/react-canvas";
import barraTiempoRiv from "@/assets/Rive/barradetiempo.riv";
import IconRegistry, { type IconName } from "@/components/Ui/IconRegistry";
import Lottie from "lottie-react";
import animationData from "@/assets/Animations/mascota_cun_mover.json";

type Opcion = { id: string; label: string; icon: IconName };

type InteractivaProps = {
  enunciado: string;
  contexto?: string;
  pregunta?: string;
  // 👇 ahora opcional: puede venir vacío si el BE no mandó nada
  opciones?: Opcion[];
  // (opcional) si quieres forzar cantidad de slots
  slots?: number;
  onChange: (value: string[]) => void;
  onValidityChange: (ok: boolean) => void;
};

const RIVE_STATE_MACHINE = "State Machine 1";
const RIVE_PROGRESS_INPUT = "progress";

const Interactiva: React.FC<InteractivaProps> = ({
  enunciado,
  contexto,
  pregunta,
  opciones,
  slots,
  onChange,
  onValidityChange,
}) => {
  const items = opciones ?? [];
  const totalSlots = useMemo(() => slots ?? items.length, [slots, items.length]);

  const [droppedItems, setDroppedItems] = useState<(Opcion | null)[]>(() =>
    Array.from({ length: totalSlots }, () => null),
  );
  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);

  useEffect(() => {
    setDroppedItems(Array.from({ length: totalSlots }, () => null));
  }, [totalSlots]);

  const { RiveComponent, rive } = useRive({
    src: barraTiempoRiv,
    stateMachines: RIVE_STATE_MACHINE,
    autoplay: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
  });

  const progressInput = useStateMachineInput(
    rive,
    RIVE_STATE_MACHINE,
    RIVE_PROGRESS_INPUT,
    0,
  );

  const isOpcion = (v: Opcion | null): v is Opcion => v !== null;

  const isInDropzone = useCallback(
    (id: string) => droppedItems.some((i) => i?.id === id),
    [droppedItems],
  );

  // Cuando no hay items, invalida la pregunta y evita que se continúe
  useEffect(() => {
    if (!items.length || totalSlots === 0) {
      onChange([]);
      onValidityChange(false);
    }
  }, [items.length, totalSlots, onChange, onValidityChange]);

  useEffect(() => {
    const filled = droppedItems.filter(isOpcion);
    const filledIds = filled.map((i) => i.id);
    onChange(filledIds);
    onValidityChange(items.length > 0 && filledIds.length === totalSlots);

    if (progressInput) {
      const pct = totalSlots > 0 ? Math.round((filled.length / totalSlots) * 100) : 0;
      (progressInput as any).value = pct; // eslint-disable-line @typescript-eslint/no-explicit-any
    }
  }, [droppedItems, items.length, onChange, onValidityChange, totalSlots, progressInput]);

  const handleDragStart = useCallback((e: React.DragEvent<HTMLElement>, itemId: string) => {
    e.dataTransfer.setData("item", itemId);
    setDraggedItemId(itemId);
  }, []);

  const handleDragEnd = useCallback(() => setDraggedItemId(null), []);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  }, []);

  const handleDrop = useCallback(
    (slotIndex: number, e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      const itemId = e.dataTransfer.getData("item");
      if (!itemId) return;
      const itemData = items.find((i) => i.id === itemId);
      if (!itemData) return;

      const next = [...droppedItems];
      const oldIndex = next.findIndex((d) => d?.id === itemId);
      if (oldIndex > -1) {
        [next[oldIndex], next[slotIndex]] = [next[slotIndex], next[oldIndex]];
      } else {
        next[slotIndex] = itemData;
      }
      setDroppedItems(next);
      setDraggedItemId(null);
    },
    [droppedItems, items],
  );

  const handleRemove = useCallback((itemIdToRemove: string) => {
    setDroppedItems((prev) => prev.map((it) => (it?.id === itemIdToRemove ? null : it)));
  }, []);

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col items-center justify-start py-6 px-4 text-white">
      <div className="w-full text-center mb-8">
        <h1 className="text-2xl md:text-3xl font-bold leading-tight">{enunciado}</h1>
        {contexto && (
          <p className="text-base md:text-lg font-medium text-white/90 mt-2 leading-snug">
            {contexto}
          </p>
        )}
        <div className="w-full max-w-2xl mx-auto mt-6 h-8">
          <RiveComponent />
        </div>
      </div>

      {/* Si no hay opciones configuradas, muestra aviso amable */}
      {items.length === 0 ? (
        <div className="w-full max-w-xl text-center bg-white/10 border border-white/15 p-5 rounded-xl">
          <p className="text-white/90">
            Esta pregunta interactiva aún no tiene elementos configurados desde el
            backend. Consulta la semilla o el payload de <code>options.items</code>.
          </p>
        </div>
      ) : (
        <>
          <div className="flex flex-col md:flex-row items-center justify-center gap-0 mb-12">
            {Array.from({ length: totalSlots }).map((_, idx) => {
              const item = droppedItems[idx];
              const isDraggingOver = draggedItemId && !item;
              return (
                <React.Fragment key={`slot-${idx}`}>
                  <div
                    onDrop={(e) => handleDrop(idx, e)}
                    onDragOver={handleDragOver}
                    className={`w-32 h-32 md:w-36 md:h-35 lg:w-40 lg:h-40 bg-white/5 rounded-full flex items-center justify-center border-2 border-dashed transition-all duration-300 relative ${
                      isDraggingOver ? "border-blue-500 bg-blue-500/10 scale-105" : "border-white/20"
                    }`}
                  >
                    {!item && (
                      <div className="w-full h-full p-4 opacity-50">
                        <Lottie animationData={animationData} loop autoplay />
                      </div>
                    )}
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
                        <span className="text-xs md:text-sm font-bold text-indigo-900 mt-2 px-1">
                          {item.label}
                        </span>
                      </div>
                    )}
                  </div>
                  {idx < totalSlots - 1 && <div className="w-1 h-8 md:w-8 md:h-1 lg:w-16 bg-white/20" />}
                </React.Fragment>
              );
            })}
          </div>

          <div className="w-full max-w-3xl bg-black/20 p-4 md:p-6 rounded-2xl">
            <p className="text-center text-white/80 mb-4 font-semibold">
              {pregunta || "Arrastra los conceptos a la secuencia"}
            </p>
            <div className="flex flex-wrap justify-center items-center gap-4 md:gap-6">
              {items.filter((op) => !isInDropzone(op.id)).map((op) => (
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
        </>
      )}
    </div>
  );
};

export default Interactiva;
