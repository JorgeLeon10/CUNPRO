// src/pages/Dashboard/Materias/Preguntas/Plantilla2/InteractivaV2.tsx
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Personaje from "@/assets/images/Personaje2.svg";
import { useRive, Layout, Fit, Alignment } from "@rive-app/react-canvas";
import barraTiempoRiv from "@/assets/Rive/barradetiempo.riv";
import IconRegistry from "@/components/Ui/IconRegistry";

import type { IconName } from "@/components/Ui/IconRegistry";

type Opcion = {
  id: string;
  label: string;
  icon: IconName;
};

type Props = {
  enunciado: string; // Texto para la burbuja de diálogo
  contexto: string; // Descripción detallada del caso
  opciones: Opcion[];
  onChange: (value: string | null) => void;
  onValidityChange: (ok: boolean) => void;
};

const RIVE_STATE_MACHINE = "State Machine 1";

export default function InteractivaV2({
  enunciado,
  contexto,
  opciones,
  onChange,
  onValidityChange,
}: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [eliminatedIds, setEliminatedIds] = useState<string[]>([]);
  const MAX_ELIMINATED = 3;

  const { RiveComponent } = useRive({
    src: barraTiempoRiv,
    stateMachines: RIVE_STATE_MACHINE,
    autoplay: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
  });

  const handleSelect = (id: string) => {
    if (eliminatedIds.includes(id)) {
      setEliminatedIds((prev) => prev.filter((elimId) => elimId !== id));
    }
    setSelectedId(id);
  };

  const handleEliminate = (id: string) => {
    if (selectedId === id) setSelectedId(null);
    if (eliminatedIds.length < MAX_ELIMINATED && !eliminatedIds.includes(id)) {
      setEliminatedIds((prev) => [...prev, id]);
    }
  };

  useEffect(() => {
    onChange(selectedId);
    const isComplete =
      selectedId !== null && eliminatedIds.length === MAX_ELIMINATED;
    onValidityChange(isComplete);
  }, [selectedId, eliminatedIds, onChange, onValidityChange]);

  return (
    <div className="w-full max-w-7xl mx-auto flex flex-col p-4 md:p-2 text-white font-inter">
      {/* 1. Encabezado Reestructurado */}
      <motion.div
        className="w-full flex flex-col items-center gap-6 mb-6"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Barra de Rive arriba */}
        <div className="w-full max-w-2xl h-4 md:h-6">
          <RiveComponent />
        </div>

        {/* Personaje + Burbuja con el enunciado */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <img
            src={Personaje}
            alt="Personaje"
            className="w-20 md:w-24 order-1 sm:order-none"
          />
          <div className="relative bg-white/10 text-white p-4 rounded-lg max-w-md text-center sm:text-left font-semibold text-balance">
            {/* Flecha de la burbuja */}
            <div
              className="absolute top-0 sm:top-1/2 left-1/2 sm:left-0 -translate-x-1/2 sm:-translate-x-1/2 -translate-y-1/2 sm:-translate-y-1/2 w-5 h-5 bg-white/10 transform rotate-45"
              style={{ clipPath: "polygon(0 0, 100% 100%, 0 100%)" }}
            />
            {enunciado}
          </div>
        </div>
      </motion.div>

      {/* 2. Contexto del Problema */}
      <motion.div
        className="w-full bg-slate-900/50 border border-white/10 text-white/90 p-5 rounded-lg mb-8 text-center text-pretty"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <p>{contexto}</p>
      </motion.div>

      {/* 4. Opciones de Respuesta */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {opciones.map((op, i) => {
          const isSelected = selectedId === op.id;
          const isEliminated = eliminatedIds.includes(op.id);
          const isDisabled =
            !isSelected &&
            !isEliminated &&
            eliminatedIds.length >= MAX_ELIMINATED;

          return (
            <motion.div
              key={op.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 + i * 0.1 }}
              className="flex flex-col"
            >
              <motion.div
                animate={{
                  opacity: isEliminated ? 0.4 : 1,
                  scale: isEliminated ? 0.95 : 1,
                }}
                transition={{ duration: 0.3 }}
                className={`relative bg-slate-900/50 rounded-2xl p-5 flex flex-col items-center justify-between border-2 h-full transition-colors ${
                  isSelected ? "border-green-500" : "border-transparent"
                }`}
              >
                <div className="text-center w-full flex-grow">
                  <p className="text-white font-semibold mb-4 flex items-center justify-center text-balance min-h-[4rem]">
                    {op.label}
                  </p>
                  <div className="bg-white/10 w-32 h-32 rounded-lg flex items-center justify-center mb-4 mx-auto">
                    <IconRegistry
                      name={op.icon}
                      className="text-7xl text-white"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-center gap-4 w-full mt-auto">
                  <motion.button
                    onClick={() => handleSelect(op.id)}
                    className={`w-14 h-14 rounded-full flex items-center justify-center border-2 transition-all ${
                      isSelected
                        ? "bg-green-500 border-green-400"
                        : "bg-white/10 border-white/20 hover:bg-green-500/50"
                    }`}
                    whileTap={{ scale: 0.9 }}
                  >
                    <IconRegistry
                      name="FaCheck"
                      className="text-2xl text-white"
                    />
                  </motion.button>

                  <motion.button
                    onClick={() => handleEliminate(op.id)}
                    disabled={isDisabled}
                    className={`w-14 h-14 rounded-full flex items-center justify-center border-2 transition-all ${
                      isEliminated
                        ? "bg-red-500 border-red-400"
                        : "bg-white/10 border-white/20 hover:bg-red-500/50 disabled:opacity-30 disabled:hover:bg-white/10"
                    }`}
                    whileTap={{ scale: 0.9 }}
                  >
                    <IconRegistry
                      name="FaTimes"
                      className="text-2xl text-white"
                    />
                  </motion.button>
                </div>
              </motion.div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
