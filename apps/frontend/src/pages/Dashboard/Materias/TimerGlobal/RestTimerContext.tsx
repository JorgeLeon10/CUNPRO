// src/pages/Dashboard/Materias/TimerGlobal/RestTimerContext.tsx
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

type RestTimerContextType = {
  remaining: number; // segundos
  running: boolean;
  start: (
    seconds: number,
    opts?: { onExpire?: () => void; warnAt?: number },
  ) => void;
  stop: () => void;
  reset: () => void;
};

const RestTimerContext = createContext<RestTimerContextType | null>(null);

export const RestTimerProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [remaining, setRemaining] = useState(0);
  const [running, setRunning] = useState(false);

  const onExpireRef = useRef<(() => void) | undefined>(undefined);
  const warnAtRef = useRef<number | undefined>(undefined);
  const warnedRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const lastTsRef = useRef<number | null>(null);

  const stop = useCallback(() => {
    setRunning(false);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    lastTsRef.current = null;
  }, []);

  const reset = useCallback(() => {
    stop();
    setRemaining(0);
    onExpireRef.current = undefined;
    warnAtRef.current = undefined;
    warnedRef.current = false;
  }, [stop]);

  const start = useCallback(
    (seconds: number, opts?: { onExpire?: () => void; warnAt?: number }) => {
      setRemaining(seconds);
      onExpireRef.current = opts?.onExpire;
      warnAtRef.current = opts?.warnAt;
      warnedRef.current = false;
      setRunning(true);
    },
    [],
  );

  useEffect(() => {
    if (!running) return;

    const loop = (ts: number) => {
      const last = lastTsRef.current ?? ts;
      const dt = Math.min(1000, ts - last);
      lastTsRef.current = ts;

      setRemaining((prev) => {
        const next = Math.max(0, prev - dt / 1000);

        if (
          !warnedRef.current &&
          warnAtRef.current !== undefined &&
          next <= warnAtRef.current
        ) {
          warnedRef.current = true;
          // Aquí puedes disparar un toast si tienes uno
          // e.g. eventBus.emit('rest:warn')
        }
        if (next === 0) {
          stop();
          onExpireRef.current?.();
        }
        return next;
      });

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      lastTsRef.current = null;
    };
  }, [running, stop]);

  const value = useMemo(
    () => ({ remaining, running, start, stop, reset }),
    [remaining, running, start, stop, reset],
  );

  return (
    <RestTimerContext.Provider value={value}>
      {children}
    </RestTimerContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useRestTimer = () => {
  const ctx = useContext(RestTimerContext);
  if (!ctx)
    throw new Error("useRestTimer must be used within RestTimerProvider");
  return ctx;
};
