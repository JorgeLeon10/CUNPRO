// src/pages/Dashboard/Preguntas/Interactiva.tsx
import React, { useEffect, useMemo, useState } from 'react';
import clsx from 'clsx';
import { FaTruck, FaShoppingCart } from 'react-icons/fa';
import { MdPrecisionManufacturing } from 'react-icons/md';
import type { JSX } from 'react';

type Opcion = {
  id: string;
  label: string;
  icon: string; // clave conocida o URL
};

type InteractivaProps = {
  enunciado: string;
  opciones: Opcion[];
  // opcional: si luego quieres validar en el contenedor
  respuestaCorrecta?: string[];
  // contrato con el contenedor
  onChange: (value: string[]) => void;
  onValidityChange: (ok: boolean) => void;
};

const iconKeyMap: Record<string, JSX.Element> = {
  produccion: <MdPrecisionManufacturing className="text-5xl" />,
  distribucion: <FaTruck className="text-5xl" />,
  consumo: <FaShoppingCart className="text-5xl" />,
};

const Interactiva: React.FC<InteractivaProps> = ({
  enunciado,
  opciones,
  onChange,
  onValidityChange,
}) => {
  // Para que escale, usamos tantas casillas como opciones vengan
  const slots = useMemo(() => opciones.length, [opciones.length]);

  // Guardamos el objeto Opcion (o null) en cada casilla
  const [droppedItems, setDroppedItems] = useState<(Opcion | null)[]>(
    () => Array.from({ length: slots }, () => null)
  );

  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);

  // (Opcional) barra de tiempo local
  const [timeLeft, setTimeLeft] = useState<number>(100);
  const DURATION = 30;

  useEffect(() => {
    if (timeLeft <= 0) return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => Math.max(prev - 100 / DURATION, 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [timeLeft]);

  // Emitir cambios al contenedor cuando cambia el orden
  useEffect(() => {
    const filledIds = droppedItems.filter(Boolean).map((i) => (i as Opcion).id);
    onChange(filledIds);
    onValidityChange(filledIds.length === slots);
  }, [droppedItems, onChange, onValidityChange, slots]);

  // Helpers
  const isInDropzone = (id: string) => droppedItems.some((i) => i?.id === id);

  const renderIcon = (op: Opcion) => {
    // Si icon coincide con claves conocidas → usamos react-icons
    if (iconKeyMap[op.id]) return iconKeyMap[op.id];
    if (iconKeyMap[op.icon]) return iconKeyMap[op.icon];
    // Si es URL, renderizamos imagen
    if (/^\/|^https?:\/\//.test(op.icon)) {
      return (
        <img
          src={op.icon}
          alt={op.label}
          className="w-14 h-14 object-contain"
          draggable={false}
        />
      );
    }
    // Fallback
    return <span className="text-xl font-semibold">{op.label[0]?.toUpperCase()}</span>;
  };

  // DnD handlers
  const handleDragStart = (e: React.DragEvent, itemId: string) => {
    e.dataTransfer.setData('item', itemId);
    setDraggedItemId(itemId);
  };

  const handleDrop = (slotIndex: number, e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const itemId = e.dataTransfer.getData('item');
    if (!itemId) return;

    // buscar primero en opciones; si ya estaba en un slot, obtén de dropped
    const fromOptions = opciones.find((i) => i.id === itemId);
    const fromDropped = droppedItems.find((i) => i?.id === itemId);
    const item = fromOptions || fromDropped;
    if (!item) return;

    // quitamos el item de cualquier otro slot
    const cleaned = droppedItems.map((d) => (d?.id === itemId ? null : d));
    cleaned[slotIndex] = item;
    setDroppedItems(cleaned);
    setDraggedItemId(null);
  };

  const handleRemove = (slotIndex: number) => {
    setDroppedItems((prev) => {
      const next = [...prev];
      next[slotIndex] = null;
      return next;
    });
  };

  return (
    <div className="relative">
      <div className="w-full bg-transparent flex flex-col items-center justify-start py-6 px-4 text-white relative">
        {/* Encabezado y barra de tiempo */}
        <div className="max-w-6xl w-full mb-8 relative" id="barra-tiempo">
          <div className="flex items-center justify-between mb-8">
            <div className="w-full mx-4 bg-gray-300 h-2 rounded-full overflow-hidden">
              <div
                className="bg-green-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${timeLeft}%` }}
              />
            </div>
          </div>

          {/* Enunciado */}
          <p className="text-center text-sm sm:text-base md:text-lg font-medium leading-snug">
            {enunciado}
          </p>
          <p className="text-center text-4xl sm:text-xl md:text-2xl font-bold mt-2 leading-tight">
            ¿Cuál es la secuencia correcta del circuito económico?
          </p>
          <div className="bg-white text-black text-center text-sm sm:text-base font-medium rounded-xl py-3 px-4 shadow mt-4">
            Arrastra cada etapa a la posición correcta (1, 2, 3, …).
          </div>
        </div>

        {/* Layout principal */}
        <div className="flex flex-col lg:flex-row gap-10 w-full max-w-6xl items-start justify-center">
          {/* Slots de orden */}
          <div className="flex flex-col items-center gap-8 mx-auto">
            {Array.from({ length: slots }).map((_, index) => {
              const item = droppedItems[index];
              return (
                <div
                  key={index}
                  onDrop={(e) => handleDrop(index, e)}
                  onDragOver={(e) => e.preventDefault()}
                  className={clsx(
                    'w-40 h-24 bg-white rounded-2xl shadow-lg flex items-center justify-center select-none',
                    draggedItemId && 'ring-2 ring-blue-600'
                  )}
                >
                  {item ? (
                    <div
                      className="flex flex-col items-center text-indigo-900 cursor-pointer"
                      draggable
                      onDragStart={(e) => handleDragStart(e, item.id)}
                      onDoubleClick={() => handleRemove(index)}
                      title="Doble clic para quitar"
                    >
                      {renderIcon(item)}
                      <span className="text-sm font-medium mt-1">{item.label}</span>
                    </div>
                  ) : (
                    <span className="text-4xl text-gray-400">{index + 1}</span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Zona de arrastre con los disponibles */}
          <div className="flex flex-col bg-indigo-900 rounded-3xl w-full max-w-[700px] min-h-[360px] shadow-lg">
            <div className="bg-indigo-950 text-white text-center p-6 text-sm font-medium rounded-t-3xl">
              Arrastra desde aquí hacia las casillas de la izquierda.
            </div>
            <div className="flex flex-wrap justify-center items-center gap-16 p-10">
              {opciones
                .filter((item) => !isInDropzone(item.id))
                .map((item) => (
                  <div
                    key={item.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, item.id)}
                    className="flex flex-col items-center text-white cursor-grab hover:scale-105 transition"
                    title={item.label}
                  >
                    {renderIcon(item)}
                    <span className="text-base font-medium mt-1">{item.label}</span>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Interactiva;
