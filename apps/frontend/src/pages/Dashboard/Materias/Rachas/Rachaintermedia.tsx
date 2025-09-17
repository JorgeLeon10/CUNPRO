// apps/frontend/src/pages/Dashboard/Materias/Rachas/Rachaintermedia.tsx
import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Logo from "@/assets/images/LogoBlanco.svg";
import kunjr from "@/assets/Rive/cunjr.riv";
import { useRive, Layout, Fit, Alignment } from "@rive-app/react-canvas";
import { FaBook, FaGraduationCap, FaLaptopCode } from "react-icons/fa";
import { MdOutlineSchool } from "react-icons/md";
import { AiFillStar } from "react-icons/ai";
import MinijuegoContenedor from "../Minijuegos/Minijuegocontenedor";
import {
  TODOS_LOS_MINIJUEGOS,
  type TipoMinijuego,
} from "../Minijuegos/minijuego.registry";
import { RestCountdown } from "@/pages/Dashboard/Materias/TimerGlobal/RestCountdown";
import { useRestTimer } from "@/pages/Dashboard/Materias/TimerGlobal/RestTimerContext";
import type { SubmitAttemptRes } from "@/types/attempts";

type RachaProps = {
  rachaActual: number;
  totalRachas: number;
  onContinuar: () => void;
  /** Resultado de la racha recién terminada (opcional) */
  result?: SubmitAttemptRes;
};

// --- Rive animación ---
const RIVE_STATE_MACHINE = "State Machine 1";
const RiveCharacterAnimation = ({
  src,
  stateMachine,
}: {
  src: string;
  stateMachine: string;
}) => {
  const { RiveComponent } = useRive({
    src,
    stateMachines: stateMachine,
    autoplay: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
  });
  return <RiveComponent className="w-full h-full" />;
};

const ConfirmAdvanceModal: React.FC<{
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  remainingSec: number;
  nextLabel?: string;
}> = ({ open, onCancel, onConfirm, remainingSec, nextLabel }) => {
  if (!open) return null;
  const mm = String(Math.floor(remainingSec / 60)).padStart(2, "0");
  const ss = String(Math.floor(remainingSec % 60)).padStart(2, "0");

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center">
      {/* overlay */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onCancel}
      />

      {/* card */}
      <div className="relative w-[90%] max-w-md rounded-2xl border border-white/10 bg-[#0b1140] p-6 shadow-[0_20px_60px_rgba(0,0,0,.45)]">
        <h3 className="text-xl font-bold text-white mb-2">
          ¿Continuar a la siguiente racha?
        </h3>

        <p className="text-white/80 text-sm leading-relaxed">
          {remainingSec > 0 ? (
            <>
              Aún te quedan{" "}
              <span className="text-cyan-300 font-semibold">
                {mm}:{ss}
              </span>{" "}
              de descanso. Si continúas ahora, el descanso se dará por terminado
              y se iniciará la siguiente racha.
            </>
          ) : (
            <>Se iniciará la siguiente racha de inmediato.</>
          )}
        </p>

        {nextLabel && <p className="text-white/60 text-xs mt-2">{nextLabel}</p>}

        <div className="mt-5 flex gap-3 justify-end">
          <button
            onClick={onCancel}
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl font-semibold
                       text-slate-200 border border-white/15 hover:bg-white/10
                       focus:outline-none focus-visible:ring-2 focus-visible:ring-white/30 transition"
          >
            Seguir descansando
          </button>

          <button
            onClick={onConfirm}
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl font-semibold
                       text-white bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700
                       shadow-[0_8px_20px_rgba(16,185,129,.25)]
                       focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 transition"
          >
            Sí, continuar ahora
          </button>
        </div>
      </div>
    </div>
  );
};

// --- Vista de resultados ---
const ResultadosView = ({
  rachaActual,
  totalRachas,
  onJugar,
  onContinuar,
  minijuegoPerdido,
  reiniciarMinijuegoPerdido,
  result,
}: {
  rachaActual: number;
  totalRachas: number;
  onJugar: () => void;
  onContinuar: () => void;
  minijuegoPerdido: boolean;
  reiniciarMinijuegoPerdido: () => void;
  result?: SubmitAttemptRes;
}) => {
  const stats = useMemo(() => {
    if (!result) return null;
    const totalMs =
      result.perQuestion?.reduce((acc, q) => acc + (q.timeMs || 0), 0) ?? 0;
    const avgMs = result.total > 0 ? totalMs / result.total : 0;
    return {
      aciertos: result.correctCount ?? 0,
      total: result.total ?? 0,
      score: result.score ?? 0,
      avgSec: Math.round(avgMs / 1000),
    };
  }, [result]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-16 items-center">
      <div className="flex justify-center md:col-span-1">
        <div className="w-64 h-64">
          <RiveCharacterAnimation src={kunjr} stateMachine={RIVE_STATE_MACHINE} />
        </div>
      </div>
      <div className="md:col-span-2 text-center md:text-left">
        {minijuegoPerdido ? (
          <motion.h1
            className="text-4xl sm:text-5xl md:text-6xl font-bold text-rose-400 mb-3 leading-tight"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            ¡Juego Fallido! 😥
          </motion.h1>
        ) : (
          <motion.h1
            className="text-4xl sm:text-5xl md:text-6xl font-bold text-white mb-3 leading-tight"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            Felicitaciones
          </motion.h1>
        )}

        {/* Métricas de la racha */}
        {result && (
          <div className="mt-2 mb-4 grid grid-cols-3 gap-3 text-sm text-white/90">
            <div className="rounded-lg bg-white/10 p-3">
              <p className="font-semibold">Aciertos</p>
              <p className="text-cyan-300 font-bold text-lg">
                {stats?.aciertos}/{stats?.total}
              </p>
            </div>
            <div className="rounded-lg bg-white/10 p-3">
              <p className="font-semibold">Score</p>
              <p className="text-emerald-300 font-bold text-lg">
                {stats?.score}
              </p>
            </div>
            <div className="rounded-lg bg-white/10 p-3">
              <p className="font-semibold">Tiempo prom.</p>
              <p className="text-yellow-300 font-bold text-lg">
                {stats?.avgSec}s
              </p>
            </div>
          </div>
        )}

        <motion.p
          className="text-lg sm:text-xl text-white/80 max-w-xl mb-4"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          {minijuegoPerdido
            ? "No te rindas, inténtalo de nuevo para continuar."
            : "Has demostrado tus habilidades, ¡vamos por más!"}
        </motion.p>
        <motion.p
          className="text-xl sm:text-2xl font-semibold text-cyan-300 mb-2"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.35 }}
        >
          Racha: {rachaActual} / {totalRachas}
        </motion.p>
        {rachaActual < totalRachas && (
          <motion.p
            className="text-xl sm:text-2xl font-semibold text-cyan-300 mb-8"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            Siguiente Ronda: {rachaActual + 1}
          </motion.p>
        )}
        <motion.div
          className="flex flex-col sm:flex-row justify-center md:justify-start gap-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
        >
          {minijuegoPerdido ? (
            <>
              <button
                onClick={reiniciarMinijuegoPerdido}
                className="bg-green-500 hover:bg-green-600 text-white px-8 py-3 rounded-md font-bold text-md shadow-md hover:scale-105 transition-all"
              >
                Reintentar
              </button>
              <button
                onClick={onContinuar}
                className="border-2 border-cyan-400 text-cyan-400 hover:bg-cyan-400/10 hover:text-cyan-300 px-8 py-3 rounded-md font-bold text-md shadow-md hover:scale-105 transition-all"
              >
                Continuar con la racha
              </button>
            </>
          ) : (
            <>
              <button
                onClick={onContinuar}
                className="bg-green-500 hover:bg-green-600 text-white px-8 py-3 rounded-md font-bold text-md shadow-md hover:scale-105 transition-all"
              >
                Continuar
              </button>
              <button
                onClick={onJugar}
                className="border-2 border-cyan-400 text-cyan-400 hover:bg-cyan-400/10 hover:text-cyan-300 px-8 py-3 rounded-md font-bold text-md shadow-md hover:scale-105 transition-all"
              >
                Jugar Minijuego
              </button>
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
};

// --- Componente principal ---
const RachaIntermedia: React.FC<RachaProps> = ({
  rachaActual,
  totalRachas,
  onContinuar,
  result,
}) => {
  const [view, setView] = useState<"results" | "info" | "minigame">("results");
  const [, setJuegosDisponibles] = useState<TipoMinijuego[]>(() => [
    ...TODOS_LOS_MINIJUEGOS,
  ]);
  const [juegoSeleccionado, setJuegoSeleccionado] =
    useState<TipoMinijuego | null>(null);
  const [minijuegoPerdido, setMinijuegoPerdido] = useState(false);
  const { remaining } = useRestTimer();

  // 2) Estado del modal + helpers
  const [confirmOpen, setConfirmOpen] = useState(false);
  const requestAdvance = () => setConfirmOpen(true);
  const confirmAdvance = () => {
    setConfirmOpen(false);
    onContinuar();
  };

  // Selección aleatoria SIN repetición y SIN re-sorteo si ya hay elegido
  useEffect(() => {
    if (view !== "info" && view !== "minigame") return;
    if (juegoSeleccionado) return;

    setJuegosDisponibles((prev) => {
      const pool = prev.length ? prev : Array.from(TODOS_LOS_MINIJUEGOS);
      const idx = Math.floor(Math.random() * pool.length);
      const elegido = pool[idx];
      setJuegoSeleccionado(elegido);
      return pool.filter((j) => j !== elegido);
    });
  }, [view, juegoSeleccionado]);

  const handleMinijuegoTerminado = (hasWon: boolean) => {
    if (hasWon) {
      setMinijuegoPerdido(false);
      requestAdvance();
    } else {
      setMinijuegoPerdido(true);
      setView("results");
    }
  };

  const handleReintentar = () => {
    setMinijuegoPerdido(false);
    setView("minigame");
  };

  const renderizarVista = () => {
    if (view === "results") {
      return (
        <motion.div key="results" exit={{ opacity: 0, scale: 0.95 }}>
          <ResultadosView
            rachaActual={rachaActual}
            totalRachas={totalRachas}
            onJugar={() => setView("info")}
            onContinuar={requestAdvance}
            minijuegoPerdido={minijuegoPerdido}
            reiniciarMinijuegoPerdido={handleReintentar}
            result={result}
          />
        </motion.div>
      );
    }

    if (view === "info") {
      return (
        <motion.div
          key="info"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="flex flex-col items-center text-center p-10 sm:p-1 max-w-2xl mx-auto"
        >
          <div className="relative w-44 h-44 sm:w-56 sm:h-56 mb-8">
            <div className="absolute inset-0 rounded-full bg-cyan-400/10 blur-3xl animate-pulse" />
            <RiveCharacterAnimation src={kunjr} stateMachine={RIVE_STATE_MACHINE} />
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold bg-gradient-to-r from-cyan-300 via-fuchsia-400 to-cyan-300 bg-clip-text text-transparent drop-shadow-lg mb-4">
            Pausa Activa
          </h2>

          <p className="text-base sm:text-lg text-white/85 max-w-xl leading-relaxed mb-8">
            Tómate un respiro de{" "}
            <span className="text-cyan-300 font-semibold">5 minutos</span>. Este
            minijuego está diseñado como una pausa divertida y ligera antes de
            continuar con la siguiente racha.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-4 w-full sm:w-auto">
            <button
              onClick={() => setView("minigame")}
              className="px-8 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-cyan-500 to-teal-400 hover:from-cyan-400 hover:to-teal-300 shadow-lg shadow-cyan-500/25 transition-all duration-300 hover:scale-105"
            >
              🚀 Iniciar Minijuego
            </button>
            <button
              onClick={() => setView("results")}
              className="px-8 py-3 rounded-xl font-bold border border-white/20 text-white/80 hover:bg-white/10 hover:text-white transition-all duration-300"
            >
              ← Volver
            </button>
          </div>
        </motion.div>
      );
    }

    if (view === "minigame" && juegoSeleccionado) {
      return (
        <motion.div
          key="minigame"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <MinijuegoContenedor
            minijuegoId={juegoSeleccionado}
            onJuegoTerminado={handleMinijuegoTerminado}
            showGameTimer={false}
            headerRight={<RestCountdown showSkip={false} />}
          />
        </motion.div>
      );
    }

    return null;
  };

  return (
    <div className="fixed inset-0 overflow-hidden bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] flex items-center justify-center text-white font-sans px-4">
      {/* Fondos decorativos */}
      <div className="absolute w-[250px] h-[250px] bg-cyan-400 opacity-5 rounded-full blur-xl top-0 left-0 animate-pulse z-0" />
      <div className="absolute w-[180px] h-[180px] bg-purple-500 opacity-5 rounded-full blur-md bottom-0 right-0 animate-pulse z-0" />
      <FaBook className="absolute text-white/10 text-[clamp(2rem,6vw,5rem)] top-[12%] right-[22%]" />
      <FaGraduationCap className="absolute text-white/10 text-[clamp(1.5rem,5vw,3.5rem)] bottom-[7%] left-[30%]" />
      <FaLaptopCode className="absolute text-white/10 text-[clamp(2rem,5vw,4rem)] top-[50%] left-[8%]" />
      <MdOutlineSchool className="absolute text-white/10 text-[clamp(2rem,5vw,4rem)] top-[20%] right-[10%]" />
      <AiFillStar className="absolute text-yellow-300/10 text-[clamp(1rem,3vw,2rem)] bottom-[25%] right-[15%]" />

      <div className="max-w-5xl w-full relative border-2 border-cyan-400 rounded-[1.5rem] p-6 sm:p-12 bg-[#02013a]/80 backdrop-blur-sm z-10">
        <img src={Logo} alt="Logo" className="absolute top-5 left-5 w-20" />
        <AnimatePresence mode="wait">{renderizarVista()}</AnimatePresence>

        <ConfirmAdvanceModal
          open={confirmOpen}
          onCancel={() => setConfirmOpen(false)}
          onConfirm={confirmAdvance}
          remainingSec={Math.max(0, Math.floor(remaining))}
          nextLabel={`Siguiente ronda: ${Math.min(
            rachaActual + 1,
            totalRachas
          )} / ${totalRachas}`}
        />
      </div>
    </div>
  );
};

export default RachaIntermedia;
