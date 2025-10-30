// src/pages/Dashboard/Materias/Preguntas/Plantilla2/InteractivaV2.tsx
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import Personaje from "@/assets/images/Personaje2.svg";
import IconRegistry, { type IconName } from "@/components/Ui/IconRegistry";
import {
  isPlaceholder,
  deterministicUniqueIcons,
  SAFE_BUSINESS_POOL,
  buildSeedKey,
} from "@/components/Ui/icon-pools";

type Opcion = { id: string; label: string; icon?: IconName };

type Props = {
  enunciado: string;
  contexto: string;
  opciones: Opcion[]; // ← ya recibes ids
  onChange: (value: string | null) => void; // ← devolvemos SIEMPRE el id seleccionado
  onValidityChange: (ok: boolean) => void;
  /** Pásalo desde el mapper si lo tienes (recomendado) */
  questionId?: number | string;
  /** Opcional: si lo pasas, queda todo 100% estable por intento */
  attemptId?: string | number;
};

export default function InteractivaV2({
  enunciado,
  contexto,
  opciones,
  onChange,
  onValidityChange,
  questionId,
  attemptId,
}: Props) {
  /* ---------- Resolver iconos únicos por pregunta ---------- */
  const resolvedOptions: Opcion[] = useMemo(() => {
    if (!opciones?.length) return [];
    const seedKey = buildSeedKey({
      questionId,
      enunciado,
      contexto,
      opcionesIds: opciones.map((o) => o.id),
      opcionesLabels: opciones.map((o) => o.label),
    });

    const explicitIcons = new Map<string, IconName>();
    const avoid = new Set<IconName>();
    for (const op of opciones) {
      if (op.icon && !isPlaceholder(op.icon)) {
        explicitIcons.set(op.id, op.icon);
        avoid.add(op.icon);
      }
    }

    const need = opciones.filter(
      (op) => isPlaceholder(op.icon) || !op.icon
    ).length;
    const uniqueFromPool = deterministicUniqueIcons(
      seedKey,
      need,
      SAFE_BUSINESS_POOL,
      avoid
    );

    let take = 0;
    return opciones.map((op) => {
      const explicit = explicitIcons.get(op.id);
      if (explicit) return { ...op, icon: explicit };
      return { ...op, icon: uniqueFromPool[take++] };
    });
  }, [opciones, enunciado, contexto, questionId, attemptId]);

  /* ---------- Estado de selección/eliminación ---------- */
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [eliminatedIds, setEliminatedIds] = useState<string[]>([]);
  const MAX_ELIMINATED = 3;

  // 🔁 Reset seguro si cambia la pregunta u opciones
  useEffect(() => {
    setSelectedId(null);
    setEliminatedIds([]);
  }, [questionId, attemptId, opciones]);

  const remaining = useMemo(
    () => Math.max(0, MAX_ELIMINATED - eliminatedIds.length),
    [eliminatedIds.length]
  );

  const handleSelect = (id: string) => {
    if (eliminatedIds.includes(id)) {
      setEliminatedIds((prev) => prev.filter((elimId) => elimId !== id));
    }
    setSelectedId((prev) => (prev === id ? null : id));
  };

  const handleEliminate = (id: string) => {
    if (selectedId === id) setSelectedId(null);
    setEliminatedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id); // toggle off
      if (prev.length >= MAX_ELIMINATED) return prev; // límite
      return [...prev, id];
    });
  };

  // 🔔 Comunicar al runner (id seleccionado + validez)
  useEffect(() => {
    onChange(selectedId);
    onValidityChange(
      selectedId !== null && eliminatedIds.length === MAX_ELIMINATED
    );
  }, [selectedId, eliminatedIds, onChange, onValidityChange]);

  /* ---------- UI ---------- */
  return (
    <div className="w-full max-w-7xl mx-auto flex flex-col p-4 md:p-2 text-white font-inter">
      {/* Encabezado */}
      <motion.div
        className="w-full flex flex-col items-center gap-6 mb-6"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <img
            src={Personaje}
            alt="Personaje"
            className="w-20 md:w-24 order-1 sm:order-none"
          />
          <div className="relative bg-white/10 text-white p-4 rounded-lg max-w-md text-center sm:text-left font-semibold text-balance">
            <div
              className="absolute top-0 sm:top-1/2 left-1/2 sm:left-0 -translate-x-1/2 sm:-translate-x-1/2 -translate-y-1/2 sm:-translate-y-1/2 w-5 h-5 bg-white/10 transform rotate-45"
              style={{ clipPath: "polygon(0 0, 100% 100%, 0 100%)" }}
            />
            {contexto}
          </div>
        </div>
      </motion.div>

      {/* Contexto */}
      <motion.div
        className="w-full bg-slate-900/50 border border-white/10 text-white/90 p-5 rounded-lg mb-6 text-center text-pretty"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <p>{enunciado}</p>
        <div className="inline-flex items-center gap-2 mt-4 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-sm">
          <span className="text-white/80">Eliminaciones</span>
          <span className="font-semibold text-white">
            {eliminatedIds.length}/{MAX_ELIMINATED}
          </span>
          <span className="text-white/60">•</span>
          <span className="text-white/80">Pendientes</span>
          <span className="font-semibold text-white">{remaining}</span>
        </div>
      </motion.div>

      {/* Opciones */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {resolvedOptions.map((op, i) => {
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
              transition={{ duration: 0.5, delay: 0.3 + i * 0.08 }}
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
                    aria-pressed={isSelected}
                    aria-label={`Seleccionar ${op.label}`}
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
                    aria-pressed={isEliminated}
                    aria-label={`Eliminar ${op.label}`}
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
