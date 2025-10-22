import { useState, useEffect, useRef, useCallback } from "react";

/** Clave única por intento + pregunta */
const qTimerKey = (attemptId: number | string, qId: number | string) =>
  `exam:${attemptId}:q:${qId}:startAt`;

/** Lee o inicializa el timestamp de inicio (ms desde epoch) */
function getOrInitStartAt(attemptId: number | string, qId: number | string) {
  const k = qTimerKey(attemptId, qId);
  const raw = typeof window !== "undefined" ? localStorage.getItem(k) : null;
  if (raw) {
    const n = Number(raw);
    if (!Number.isNaN(n) && n > 0) return n;
  }
  const now = Date.now();
  if (typeof window !== "undefined") localStorage.setItem(k, String(now));
  return now;
}

/** Calcula segundos restantes a partir del startAt y el total */
function remainingFrom(startAtMs: number, totalSec: number) {
  const elapsed = Math.floor((Date.now() - startAtMs) / 1000);
  return Math.max(0, totalSec - elapsed);
}

/**
 * Hook: timer por pregunta que persiste en F5.
 * Devuelve isRehydrated para saber cuándo el estado es confiable.
 */
export function usePersistentQuestionTimer(
  attemptId: number | string,
  questionId: number | string | null,
  totalSec: number,
  tickMs: number = 250
) {
  const startAtRef = useRef<number>(
    questionId != null ? getOrInitStartAt(attemptId, questionId) : Date.now()
  );

  const [remaining, setRemaining] = useState<number>(() =>
    questionId != null ? remainingFrom(startAtRef.current, totalSec) : totalSec
  );

  // ⭐ NUEVO: bandera para evitar el primer render “obsoleto”
  const [isRehydrated, setIsRehydrated] = useState<boolean>(false);

  // Rehidratación al cambiar de pregunta/attempt
  useEffect(() => {
    if (questionId == null) {
      setIsRehydrated(false);
      setRemaining(totalSec);
      return;
    }
    const startAt = getOrInitStartAt(attemptId, questionId);
    startAtRef.current = startAt;
    setRemaining(remainingFrom(startAt, totalSec));
    setIsRehydrated(true); // ✅ ya tenemos estado correcto
  }, [attemptId, questionId, totalSec]);

  // Ticker de actualización
  useEffect(() => {
    const id = setInterval(() => {
      if (questionId == null) {
        setRemaining(totalSec);
        return;
      }
      setRemaining(remainingFrom(startAtRef.current, totalSec));
    }, tickMs);
    return () => clearInterval(id);
  }, [questionId, totalSec, tickMs]);

  // Utilidad: limpiar la clave persistida
  const clearFor = useCallback(
    (qId?: number | string) => {
      const target = qId ?? questionId;
      if (target == null) return;
      const key = qTimerKey(attemptId, target);
      if (typeof window !== "undefined") localStorage.removeItem(key);
    },
    [attemptId, questionId]
  );

  return { remaining, clearFor, isRehydrated };
}
