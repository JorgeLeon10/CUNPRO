// apps/frontend/src/hooks/useExamLock.ts
import { useEffect } from "react";

/** Mantiene el intento en sessionStorage y bloquea atajos peligrosos */
export function useExamLock(enabled: boolean, attemptId?: number) {
  useEffect(() => {
    if (!enabled) return;

    if (attemptId) sessionStorage.setItem("EXAM_ATTEMPT_ID", String(attemptId));

    // 1) Confirmación al recargar/cerrar (sin texto, solo bloquea)
    const beforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", beforeUnload);

    // 2) Bloqueo de atajos (Alt+←/→, Ctrl+W/Ctrl+R)
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (
        (e.altKey && (k === "arrowleft" || k === "arrowright")) ||
        (e.ctrlKey && (k === "w" || k === "r"))
      ) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener("keydown", onKey, { capture: true });

    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      window.removeEventListener("keydown", onKey, { capture: true } as any);
      if (attemptId) sessionStorage.removeItem("EXAM_ATTEMPT_ID");
    };
  }, [enabled, attemptId]);
}
