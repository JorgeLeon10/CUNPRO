import React, { useState, useEffect } from 'react';
import clsx from 'clsx';
import { FaTruck, FaShoppingCart } from 'react-icons/fa';
import { MdPrecisionManufacturing } from 'react-icons/md';
import type { JSX } from 'react';


type InteractivaProps = {
  enunciado: string;
  opciones: {
    id: string;
    label: string;
    icon: string; 
  }[];
  respuestaCorrecta: string[];
};

const iconMap: Record<string, JSX.Element> = {
  produccion: <MdPrecisionManufacturing className="text-5xl" />,
  distribucion: <FaTruck className="text-5xl" />,
  consumo: <FaShoppingCart className="text-5xl" />,
};

const Interactiva: React.FC<InteractivaProps> = ({ enunciado, opciones}) => {
  const [droppedItems, setDroppedItems] = useState<(typeof opciones[0] | null)[]>([null, null, null]);
  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(100);
  const DURATION = 30;

  useEffect(() => {
    if (timeLeft <= 0) return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => Math.max(prev - 100 / DURATION, 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [timeLeft]);

  const handleDrop = (index: number, e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const itemId = e.dataTransfer.getData('item');
    const item = opciones.find((i) => i.id === itemId) || droppedItems.find((i) => i?.id === itemId);
    if (!item) return;

    const newItems = droppedItems.map((dropped) => (dropped?.id === itemId ? null : dropped));
    newItems[index] = item;
    setDroppedItems(newItems);
  };

  const handleDragStart = (e: React.DragEvent, itemId: string) => {
    e.dataTransfer.setData('item', itemId);
    setDraggedItemId(itemId);
  };

  const handleRemove = (index: number) => {
    const newItems = [...droppedItems];
    newItems[index] = null;
    setDroppedItems(newItems);
  };

  const isInDropzone = (id: string) => droppedItems.some((item) => item?.id === id);

  return (
    
    <div className="flex flex-col items-center justify-start py-10 px-4 text-white">
      <div className="max-w-6xl w-full mb-8 text-center">
        {/* Barra de tiempo */}
        <p className="text-lg font-semibold">{enunciado}</p>
        <div className="w-full mx-auto mt-4 bg-gray-300 h-2 rounded-full overflow-hidden max-w-xl">
          <div
            className="bg-green-500 h-full rounded-full transition-all duration-300"
            style={{ width: `${timeLeft}%` }}
          />
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-10 w-full max-w-6xl items-start justify-center">
        <div className="flex flex-col items-center gap-8 mx-auto">
           {/* Contendedor principal */}
          {droppedItems.map((item, index) => (
            
            <div
              key={index}
              onDrop={(e) => handleDrop(index, e)}
              onDragOver={(e) => e.preventDefault()}
              className={clsx(
                'w-40 h-24 bg-white rounded-2xl shadow-lg flex items-center justify-center',
                draggedItemId && 'outline outline-2 outline-blue-600'
              )}
            >
              {item ? (
                <div
                  className="flex flex-col items-center text-indigo-900 cursor-pointer"
                  draggable
                  onDragStart={(e) => handleDragStart(e, item.id)}
                  onDoubleClick={() => handleRemove(index)}
                >
                  {iconMap[item.id]}
                  <span className="text-sm font-medium mt-1">{item.label}</span>
                </div>
              ) : (
                <span className="text-4xl text-gray-400">{index + 1}</span>
              )}
            </div>
          ))}
        </div>

        <div className="flex flex-col bg-indigo-900 rounded-3xl w-full max-w-[700px] h-[450px] shadow-lg">
          <div className="bg-indigo-950 text-white text-center p-6 text-sm font-medium rounded-t-3xl">
            Arrastra cada etapa del circuito económico al orden correcto según su secuencia.
          </div>
           {/* Zona de arrastre */}
          <div className="flex flex-wrap justify-center items-center gap-16 p-10">
            {opciones
              .filter((item) => !isInDropzone(item.id))
              .map((item) => (
                <div
                  key={item.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, item.id)}
                  className="flex flex-col items-center text-white cursor-grab hover:scale-105 transition"
                >
                  {iconMap[item.id]}
                  <span className="text-base font-medium mt-1">{item.label}</span>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Interactiva;