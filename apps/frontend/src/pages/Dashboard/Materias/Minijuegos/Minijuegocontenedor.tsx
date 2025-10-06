// src/pages/Dashboard/Materias/Minijuegos/Minijuegocontenedor.tsx
import React, { useEffect, useMemo, useState, useCallback, useRef } from "react";
import {
  MINIJUEGO_REGISTRY,
  type TipoMinijuego,
  normalizeMinijuegoId,
  type MinijuegoCommonProps, // 👈 usa el tipo compartido
} from "./minijuego.registry";
import { FiHeart, FiClock } from "react-icons/fi";

type ResolvedMeta = {
  Comp: React.ComponentType<MinijuegoCommonProps> | null;
  lives: number;
  time: number;
  title: string;
};

type Props = {
  minijuegoId: TipoMinijuego | string;
  onJuegoTerminado: (hasWon: boolean, payload?: { score?: number }) => void;
  showGameTimer?: boolean;
  headerRight?: React.ReactNode;
};

function resolveFromRegistry(id: string): ResolvedMeta {
  const key = normalizeMinijuegoId(id);
  const meta = key ? MINIJUEGO_REGISTRY[key] : undefined;
  if (!meta || !meta.component) {
    return { Comp: null, lives: 3, time: 120, title: "No encontrado" };
  }
  return {
    Comp: meta.component as React.ComponentType<MinijuegoCommonProps>,
    lives: meta.defaultLives ?? 3,
    time: meta.defaultTime ?? 120,
    title: meta.title ?? key,
  };
}

const formatTime = (s: number) => {
  const total = Math.max(0, Math.floor(s));
  const mm = String(Math.floor(total / 60)).padStart(2, "0");
  const ss = String(total % 60).padStart(2, "0");
  return `${mm}:${ss}`;
};

const MinijuegoContenedor: React.FC<Props> = ({
  minijuegoId,
  onJuegoTerminado,
  showGameTimer = true,
  headerRight,
}) => {
  const resolved = useMemo(() => resolveFromRegistry(String(minijuegoId)), [minijuegoId]);
  const JuegoComponente = resolved.Comp;

  const [vidas, setVidas] = useState(resolved.lives);
  const [tiempo, setTiempo] = useState(resolved.time);
  const [juegoActivo, setJuegoActivo] = useState(true);
  const [clockRunning, setClockRunning] = useState(false); // ⏱️ arranca con onGameStart

  const finishedRef = useRef(false);
  const intervalRef = useRef<number | null>(null);

  const finishOnce = useCallback(
    (won: boolean, payload?: { score?: number }) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      setJuegoActivo(false);
      setClockRunning(false);
      onJuegoTerminado(won, payload);
    },
    [onJuegoTerminado]
  );

  useEffect(() => {
    setVidas(resolved.lives);
    setTiempo(resolved.time);
    setJuegoActivo(true);
    setClockRunning(false);
    finishedRef.current = false;
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, [resolved.lives, resolved.time, minijuegoId]);

  const handleLoseLife = useCallback(() => {
    if (!juegoActivo || finishedRef.current) return;
    setVidas((v) => {
      const next = Math.max(0, v - 1);
      if (next <= 0) finishOnce(false);
      return next;
    });
  }, [juegoActivo, finishOnce]);

  useEffect(() => {
    if (!juegoActivo || finishedRef.current || !clockRunning) return;
    intervalRef.current = window.setInterval(() => {
      setTiempo((t) => {
        if (t <= 1) {
          window.clearInterval(intervalRef.current!);
          intervalRef.current = null;
          finishOnce(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [juegoActivo, finishOnce, clockRunning]);

  if (!JuegoComponente) {
    return (
      <div className="rounded-2xl border border-cyan-400/40 bg-[#0b1140]/70 p-8 text-center text-rose-300">
        Error: Minijuego no encontrado.
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mx-auto max-w-5xl w-full mb-4">
        <div className="flex items-center rounded-xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur">
          <div className="text-white/90 font-semibold">
            <span className="text-cyan-300">{resolved.title}</span>
          </div>
          <div className="flex-1" />
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2" title="Vidas restantes">
              <FiHeart className="text-rose-400" />
              <span className="font-mono text-white text-lg">{vidas}</span>
            </div>
            {showGameTimer && (
              <>
                <div className="h-4 w-px bg-white/15" />
                <div className="flex items-center gap-2" title="Tiempo restante">
                  <FiClock className="text-cyan-300" />
                  <span className="font-mono text-white text-lg">{formatTime(tiempo)}</span>
                </div>
              </>
            )}
          </div>
          {headerRight && <div className="ml-4 shrink-0">{headerRight}</div>}
        </div>
      </div>

      {/* Área del juego */}
      <div className="mx-auto max-w-5xl w-full rounded-2xl border border-cyan-400/20 bg-white/5 p-6 backdrop-blur-sm">
        {juegoActivo && !finishedRef.current ? (
          <JuegoComponente
            onLoseLife={handleLoseLife}
            onTerminar={(won, payload) => finishOnce(won, payload)}
            onGameStart={() => setClockRunning(true)} // 👈 aquí arrancamos el cronómetro del header
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-[400px]">
            <h2 className="text-4xl font-bold text-red-400">¡Juego Terminado!</h2>
            <p className="mt-4 text-white/80">Vidas agotadas o tiempo finalizado.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MinijuegoContenedor;
