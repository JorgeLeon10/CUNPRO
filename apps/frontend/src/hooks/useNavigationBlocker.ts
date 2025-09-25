import { useEffect } from "react";

/**
 * Evita abandonar la vista actual:
 * - Bloquea recarga/cierre (beforeunload)
 * - Anula el botón "Atrás" (best-effort con history)
 *
 * OJO: complementa esto con tu guard global que redirige
 * a /intermission/:subjectId cuando haya intermission activa.
 */
export function useNavigationBlocker(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;

    // 1) Bloqueo de recarga/cierre
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);

    // 2) Best-effort bloqueo del back button
    const push = () => window.history.pushState(null, "", window.location.href);
    push(); // empuja un state artificial
    const onPopState = () => push(); // si vuelven, re-push
    window.addEventListener("popstate", onPopState);

    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      window.removeEventListener("popstate", onPopState);
    };
  }, [enabled]);
}

export default useNavigationBlocker;
