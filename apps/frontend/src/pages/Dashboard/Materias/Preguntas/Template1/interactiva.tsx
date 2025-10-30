// src/pages/Dashboard/Materias/Preguntas/Plantilla1/Interactiva.tsx
import React, { useCallback, useEffect, useMemo, useState } from "react";
import type { IconName } from "@/components/Ui/IconRegistry";
import IconRegistry from "@/components/Ui/IconRegistry";
import Lottie from "lottie-react";
import animationData from "@/assets/Animations/mascota_cun_mover.json";
import {
  isPlaceholder,
  deterministicUniqueIcons,
  SAFE_BUSINESS_POOL,
} from "@/components/Ui/icon-pools";

type Opcion = { id: string; label: string; icon?: IconName };

type InteractivaProps = {
  enunciado: string;
  contexto?: string;
  pregunta?: string;
  opciones?: Opcion[]; // <- desde el mapper ya vienen barajadas y con id
  slots?: number;
  onChange: (value: string[]) => void; // <- devolvemos SIEMPRE ids en orden
  onValidityChange: (ok: boolean) => void;
  /** para seed de íconos; si lo tienes úsalo (attemptId) + questionId */
  questionId?: number | string;
  attemptId?: string | number;
};

/** Fallback para id local estable si llegara una opción sin id */
function ensureId(op: Opcion, i: number, qKey: string): Opcion {
  if (op.id && String(op.id).trim() !== "") return op;
  return { ...op, id: `op-${i}-${qKey}-${op.label}` };
}

const Interactiva: React.FC<InteractivaProps> = ({
  enunciado,
  contexto,
  pregunta,
  opciones,
  slots,
  onChange,
  onValidityChange,
  questionId,
  attemptId,
}) => {
  // ---------- Normaliza opciones (ids garantizados) ----------
  const qKey = useMemo(
    () => `${attemptId ?? "noAttempt"}::${questionId ?? enunciado}`,
    [attemptId, questionId, enunciado]
  );

  const items = useMemo<Opcion[]>(
    () => (opciones ?? []).map((op, i) => ensureId(op, i, qKey)),
    [opciones, qKey]
  );

  const totalSlots = useMemo(
    () => slots ?? items.length,
    [slots, items.length]
  );

  // ---------- Resolver íconos únicos y deterministas ----------
  const resolvedOptions: Opcion[] = useMemo(() => {
    if (!items.length) return [];
    const seedKey = `${qKey}::${items.map((i) => i.id).join("|")}`;

    // explícitos válidos que NO son placeholder
    const explicitIcons = new Map<string, IconName>();
    const avoid = new Set<IconName>();
    for (const it of items) {
      if (it.icon && !isPlaceholder(it.icon)) {
        explicitIcons.set(it.id, it.icon);
        avoid.add(it.icon);
      }
    }

    const need = items.filter(
      (it) => isPlaceholder(it.icon) || !it.icon
    ).length;
    const uniqueFromPool = deterministicUniqueIcons(
      seedKey,
      need,
      SAFE_BUSINESS_POOL,
      avoid
    );

    let takeIdx = 0;
    return items.map((it) => {
      const explicit = explicitIcons.get(it.id);
      if (explicit) return { ...it, icon: explicit };
      const assigned = uniqueFromPool[takeIdx++];
      return { ...it, icon: assigned };
    });
  }, [items, qKey]);

  // ---------- Estado DnD ----------
  const [droppedItems, setDroppedItems] = useState<(Opcion | null)[]>(() =>
    Array.from({ length: totalSlots }, () => null)
  );
  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);

  // Reset cuando cambia slots o cambian las opciones (nueva pregunta)
  useEffect(() => {
    setDroppedItems(Array.from({ length: totalSlots }, () => null));
  }, [totalSlots, resolvedOptions]); // <- incluye resolvedOptions

  const isOpcion = (v: Opcion | null): v is Opcion => v !== null;

  const isInDropzone = useCallback(
    (id: string) => droppedItems.some((i) => i?.id === id),
    [droppedItems]
  );

  // Estado inicial / sin opciones
  useEffect(() => {
    if (!resolvedOptions.length || totalSlots === 0) {
      onChange([]);
      onValidityChange(false);
    }
  }, [resolvedOptions.length, totalSlots, onChange, onValidityChange]);

  // Notificar cambios (siempre ids en orden de slots)
  useEffect(() => {
    const filledIds = droppedItems.filter(isOpcion).map((i) => i.id);
    onChange(filledIds);
    onValidityChange(
      resolvedOptions.length > 0 && filledIds.length === totalSlots
    );
  }, [
    droppedItems,
    resolvedOptions.length,
    onChange,
    onValidityChange,
    totalSlots,
  ]);

  // DnD handlers
  const handleDragStart = useCallback(
    (e: React.DragEvent<HTMLElement>, itemId: string) => {
      e.dataTransfer.setData("item", itemId);
      setDraggedItemId(itemId);
    },
    []
  );
  const handleDragEnd = useCallback(() => setDraggedItemId(null), []);
  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  }, []);

  const handleDrop = useCallback(
    (slotIndex: number, e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      const itemId = e.dataTransfer.getData("item");
      if (!itemId) return;
      const itemData = resolvedOptions.find((i) => i.id === itemId);
      if (!itemData) return;

      setDroppedItems((prev) => {
        const next = [...prev];
        const oldIndex = next.findIndex((d) => d?.id === itemId);
        if (oldIndex > -1) {
          [next[oldIndex], next[slotIndex]] = [next[slotIndex], next[oldIndex]];
        } else {
          next[slotIndex] = itemData;
        }
        return next;
      });
      setDraggedItemId(null);
    },
    [resolvedOptions]
  );

  const handleRemove = useCallback((itemIdToRemove: string) => {
    setDroppedItems((prev) =>
      prev.map((it) => (it?.id === itemIdToRemove ? null : it))
    );
  }, []);

  // 👇 Accesibilidad: clic en el pool para enviar al primer slot vacío
  const handleQuickPlace = useCallback(
    (itemId: string) => {
      if (isInDropzone(itemId)) return;
      const firstEmpty = droppedItems.findIndex((it) => it === null);
      if (firstEmpty === -1) return;

      const itemData = resolvedOptions.find((i) => i.id === itemId);
      if (!itemData) return;

      setDroppedItems((prev) => {
        const next = [...prev];
        next[firstEmpty] = itemData;
        return next;
      });
    },
    [droppedItems, isInDropzone, resolvedOptions]
  );

  const filledCount = droppedItems.filter(isOpcion).length;

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col items-center justify-start py-6 px-4 text-white select-none">
      {/* Encabezado */}
      <div className="w-full text-center mb-6">
        <h1 className="text-2xl md:text-ms font-bold leading-tight">
          {enunciado}
        </h1>
        {contexto && (
          <p className="text-base md:text-lg font-medium text-white/90 mt-2 leading-snug">
            {contexto}
          </p>
        )}
        {pregunta && (
          <p className="text-base md:text-md font-light text-white mt-8 leading-snug">
            {pregunta}
          </p>
        )}
        {totalSlots > 0 && (
          <div className="inline-flex items-center gap-2 mt-4 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-sm">
            <span className="text-white/80">Completado</span>
            <span className="font-semibold text-white">
              {filledCount}/{totalSlots}
            </span>
          </div>
        )}
      </div>

      {/* Si no hay opciones */}
      {resolvedOptions.length === 0 ? (
        <div className="w-full max-w-xl text-center bg-white/10 border border-white/15 p-5 rounded-xl">
          <p className="text-white/90">
            Esta pregunta interactiva aún no tiene elementos configurados desde
            el backend. Revisa la semilla o el payload de{" "}
            <code>options.items</code>.
          </p>
        </div>
      ) : (
        <>
          {/* Slots destino */}
          <div className="flex flex-col md:flex-row items-center justify-center gap-0 mb-12">
            {Array.from({ length: totalSlots }).map((_, idx) => {
              const item = droppedItems[idx];
              const isDraggingOver = !!draggedItemId && !item;
              return (
                <React.Fragment key={`slot-${idx}`}>
                  <div
                    onDrop={(e) => handleDrop(idx, e)}
                    onDragOver={handleDragOver}
                    className={`w-32 h-32 md:w-36 md:h-35 lg:w-40 lg:h-40 bg-white/5 rounded-full flex items-center justify-center border-2 border-dashed transition-all duration-300 relative ${
                      isDraggingOver
                        ? "border-blue-500 bg-blue-500/10 scale-105"
                        : "border-white/20"
                    }`}
                    role="button"
                    aria-label={`Soltar en el espacio ${idx + 1}`}
                    tabIndex={0}
                  >
                    {!item && (
                      <div className="w-full h-full p-4 opacity-50 pointer-events-none">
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
                        <IconRegistry
                          name={item.icon}
                          className="text-4xl lg:text-5xl text-indigo-900"
                        />
                        <span className="text-xs md:text-sm font-bold text-indigo-900 mt-2 px-1">
                          {item.label}
                        </span>
                      </div>
                    )}
                  </div>
                  {idx < totalSlots - 1 && (
                    <div className="w-1 h-8 md:w-8 md:h-1 lg:w-16 bg-white/20" />
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {/* Pool de opciones */}
          <div className="w-full max-w-3xl bg-black/20 p-4 md:p-6 rounded-2xl">
            <p className="text-center text-white/80 mb-4 font-semibold">
              Arrastra los conceptos a la secuencia
            </p>
            <div className="flex flex-wrap justify-center items-center gap-4 md:gap-6">
              {resolvedOptions
                .filter((op) => !isInDropzone(op.id))
                .map((op) => (
                  <div
                    key={op.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, op.id)}
                    onDragEnd={handleDragEnd}
                    onClick={() => handleQuickPlace(op.id)} // 👈 clic para enviar al primer slot vacío
                    className="flex flex-col items-center justify-center text-center p-2 w-28 h-28 md:w-32 md:h-32 bg-indigo-900 rounded-xl cursor-grab active:cursor-grabbing transition-all hover:scale-105 hover:bg-indigo-800"
                    role="button"
                    aria-label={`Mover ${op.label} al primer espacio libre`}
                    tabIndex={0}
                  >
                    <IconRegistry
                      name={op.icon}
                      className="text-3xl md:text-4xl text-white"
                    />
                    <span className="text-xs md:text-sm font-semibold text-white mt-2">
                      {op.label}
                    </span>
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
