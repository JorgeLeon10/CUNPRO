import { useEffect } from "react";

/** Bloquea back/adelante y avisa al intentar recargar/cerrar mientras enabled=true */
export function useExamLock(enabled: boolean, attemptId?: number) {
  useEffect(() => {
    if (!enabled) return;

    if (attemptId) sessionStorage.setItem("EXAM_ATTEMPT_ID", String(attemptId));

    // 1) Confirmación al recargar/cerrar
    const beforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", beforeUnload);

    // 2) Anular botón atrás del navegador
    const push = () => history.pushState(null, "", document.URL);
    push();
    const onPop = () => {
      push();
      alert("No puedes salir durante la racha.");
    };
    window.addEventListener("popstate", onPop);

    // 3) Bloqueo básico de atajos (Alt+←/→, Ctrl+W/Ctrl+R)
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
      window.removeEventListener("popstate", onPop);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      window.removeEventListener("keydown", onKey, { capture: true } as any);
      if (attemptId) sessionStorage.removeItem("EXAM_ATTEMPT_ID");
    };
  }, [enabled, attemptId]);
}
