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
  /** segundos restantes */
  remaining: number;
  /** true si hay un descanso en curso (expiresAt > ahora) */
  running: boolean;
  /**
   * Inicia/reinicia el descanso.
   * @param seconds Duración en segundos
   * @param opts onExpire: callback al terminar; warnAt: umbral en segundos para avisar
   */
  start: (
    seconds: number,
    opts?: { onExpire?: () => void; warnAt?: number },
  ) => void;
  /** Detiene el descanso y borra persistencia */
  stop: () => void;
  /** Detiene y deja remaining = 0 (atajo) */
  reset: () => void;
};

const RestTimerContext = createContext<RestTimerContextType | null>(null);

/** Clave única para persistir el fin del descanso */
const STORAGE_KEY = "cun:rest-timer:expiresAt";

export const RestTimerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [remaining, setRemaining] = useState(0);
  const [running, setRunning] = useState(false);

  const onExpireRef = useRef<(() => void) | undefined>(undefined);
  const warnAtRef = useRef<number | undefined>(undefined);
  const warnedRef = useRef(false);
  const intervalRef = useRef<number | null>(null);
  const expiresAtRef = useRef<number | null>(null);

  /** Calcula segundos restantes desde expiresAt → ahora */
  const computeRemaining = useCallback(() => {
    const exp = expiresAtRef.current;
    if (!exp) return 0;
    return Math.max(0, Math.floor((exp - Date.now()) / 1000));
  }, []);

  /** Un único tick: actualiza remaining, dispara warn/expire si aplica */
  const tick = useCallback(() => {
    const rem = computeRemaining();
    setRemaining(rem);

    if (!warnedRef.current && warnAtRef.current !== undefined && rem <= warnAtRef.current) {
      warnedRef.current = true;
      // aquí podrías emitir un toast/evento si lo usas
      // eventBus.emit('rest:warn');
    }

    if (rem <= 0 && running) {
      // fin del descanso
      setRunning(false);
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      expiresAtRef.current = null;
      try { sessionStorage.removeItem(STORAGE_KEY); } catch (e) { void e; }
      onExpireRef.current?.();
      onExpireRef.current = undefined;
    }
  }, [computeRemaining, running]);

  const attachInterval = useCallback(() => {
    if (intervalRef.current) return;
    // usamos setInterval(1s) y corregimos con Date.now() en cada tick
    intervalRef.current = window.setInterval(tick, 1000);
  }, [tick]);

  const detachInterval = useCallback(() => {
    if (intervalRef.current) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const start = useCallback(
    (seconds: number, opts?: { onExpire?: () => void; warnAt?: number }) => {
      const exp = Date.now() + seconds * 1000;
      expiresAtRef.current = exp;
      onExpireRef.current = opts?.onExpire;
      warnAtRef.current = opts?.warnAt;
      warnedRef.current = false;

      try { sessionStorage.setItem(STORAGE_KEY, String(exp)); } catch (e) { void e; }

      setRunning(true);
      setRemaining(Math.max(0, seconds));
      attachInterval();
      // primer tick inmediato para coherencia si venimos de otra pestaña
      tick();
    },
    [attachInterval, tick],
  );

  const stop = useCallback(() => {
    setRunning(false);
    detachInterval();
    expiresAtRef.current = null;
    try { sessionStorage.removeItem(STORAGE_KEY); } catch (e) { void e; }
    onExpireRef.current = undefined;
    warnAtRef.current = undefined;
    warnedRef.current = false;
    setRemaining(0);
  }, [detachInterval]);

  const reset = useCallback(() => {
    stop();
  }, [stop]);

  // Rehidratación al montar / recargar
  useEffect(() => {
    const saved = Number(sessionStorage.getItem(STORAGE_KEY));
    if (Number.isFinite(saved) && saved > Date.now()) {
      expiresAtRef.current = saved;
      setRunning(true);
      // arrancamos interval y calculamos remanente real
      attachInterval();
      tick();
    } else {
      // no hay descanso activo
      try { sessionStorage.removeItem(STORAGE_KEY); } catch (e) { void e; }
      setRunning(false);
      setRemaining(0);
    }

    // Corrige inmediatamente al volver de otra pestaña/ventana
    const onVis = () => tick();
    document.addEventListener("visibilitychange", onVis);

    return () => {
      document.removeEventListener("visibilitychange", onVis);
      detachInterval();
    };
  }, [attachInterval, detachInterval, tick]);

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
  if (!ctx) throw new Error("useRestTimer must be used within RestTimerProvider");
  return ctx;
};
