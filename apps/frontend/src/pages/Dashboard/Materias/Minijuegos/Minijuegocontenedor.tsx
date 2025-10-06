// src/pages/Dashboard/Materias/Minijuegos/Minijuegocontenedor.tsx
import React, {
  useEffect,
  useMemo,
  useState,
  useCallback,
  useRef,
} from "react";
import {
  MINIJUEGO_REGISTRY,
  type TipoMinijuego,
  normalizeMinijuegoId,
} from "./minijuego.registry";
import { FiHeart, FiClock } from "react-icons/fi";

// Props que cada minijuego consume desde el contenedor
export type MinijuegoCommonProps = {
  onLoseLife?: () => void;
  onTerminar: (hasWon: boolean) => void;
};

type ResolvedMeta = {
  Comp: React.ComponentType<MinijuegoCommonProps> | null;
  lives: number;
  time: number;
  title: string;
};

type Props = {
  /** Aceptamos string para ser tolerantes con mayúsculas/minúsculas. */
  minijuegoId: TipoMinijuego | string;
  onJuegoTerminado: (hasWon: boolean) => void;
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

/* ====== Persistencia ====== */
type SavedState = { id: string; lives: number; expiresAt: number };
const MG_KEY = (id: string) => `mg:${id.toLowerCase()}:state`;

const MinijuegoContenedor: React.FC<Props> = ({
  minijuegoId,
  onJuegoTerminado,
  showGameTimer = true,
  headerRight,
}) => {
  const resolved = useMemo(
    () => resolveFromRegistry(String(minijuegoId)),
    [minijuegoId]
  );
  const JuegoComponente = resolved.Comp;

  const [vidas, setVidas] = useState(resolved.lives);
  const [tiempo, setTiempo] = useState(resolved.time);
  const [juegoActivo, setJuegoActivo] = useState(true);

  const finishedRef = useRef(false);
  const intervalRef = useRef<number | null>(null);
  const expiresAtRef = useRef<number | null>(null);

  const storageKey = useMemo(() => MG_KEY(String(minijuegoId)), [minijuegoId]);

  const finishOnce = useCallback(
    (won: boolean) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      setJuegoActivo(false);
      try {
        sessionStorage.removeItem(storageKey);
      } catch (e) {
        void e;
      }
      onJuegoTerminado(won);
    },
    [onJuegoTerminado, storageKey]
  );

  // Rehidrata/Inicializa cuando cambia el minijuego
  useEffect(() => {
    finishedRef.current = false;
    setJuegoActivo(true);

    let restored = false;
    try {
      const raw = sessionStorage.getItem(storageKey);
      if (raw) {
        const saved: SavedState = JSON.parse(raw);
        if (saved && typeof saved.expiresAt === "number") {
          const rem = Math.max(0, Math.ceil((saved.expiresAt - Date.now()) / 1000));
          setVidas(saved.lives ?? resolved.lives);
          setTiempo(rem);
          expiresAtRef.current = saved.expiresAt;
          restored = true;
          if (rem <= 0) {
            // si ya venció el tiempo al recargar, cuenta como victoria por tiempo
            finishOnce(true);
          }
        }
      }
    } catch (e) {
      void e;
    }

    if (!restored) {
      const exp = Date.now() + resolved.time * 1000;
      setVidas(resolved.lives);
      setTiempo(resolved.time);
      expiresAtRef.current = exp;
      try {
        const payload: SavedState = {
          id: String(minijuegoId).toLowerCase(),
          lives: resolved.lives,
          expiresAt: exp,
        };
        sessionStorage.setItem(storageKey, JSON.stringify(payload));
      } catch (e) {
        void e;
      }
    }

    // limpiar interval al cambiar de juego
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [resolved.lives, resolved.time, storageKey, minijuegoId, finishOnce]);

  const handleLoseLife = useCallback(() => {
    if (!juegoActivo || finishedRef.current) return;
    setVidas((v) => {
      const next = Math.max(0, v - 1);
      // persistir vidas
      try {
        const raw = sessionStorage.getItem(storageKey);
        const saved: SavedState | null = raw ? JSON.parse(raw) : null;
        if (saved) {
          saved.lives = next;
          sessionStorage.setItem(storageKey, JSON.stringify(saved));
        }
      } catch (e) {
        void e;
      }
      if (next <= 0) finishOnce(false);
      return next;
    });
  }, [juegoActivo, finishOnce, storageKey]);

  // Temporizador del juego basado en reloj real (no se pausa en background)
  useEffect(() => {
    if (!juegoActivo || finishedRef.current) return;

    const tick = () => {
      const exp = expiresAtRef.current ?? Date.now();
      const rem = Math.max(0, Math.ceil((exp - Date.now()) / 1000));
      setTiempo(rem);
      if (rem <= 0) finishOnce(true);
    };

    intervalRef.current = window.setInterval(tick, 1000);
    document.addEventListener("visibilitychange", tick);
    tick();

    return () => {
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      document.removeEventListener("visibilitychange", tick);
    };
  }, [juegoActivo, finishOnce]);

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
                  <span className="font-mono text-white text-lg">
                    {formatTime(tiempo)}
                  </span>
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
            onTerminar={(won) => finishOnce(won)}
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-[400px]">
            <h2 className="text-4xl font-bold text-red-400">¡Juego Terminado!</h2>
            <p className="mt-4 text-white/80">
              Vidas agotadas o tiempo finalizado.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MinijuegoContenedor;
