import { useEffect } from "react";

type Options = {
  enable?: boolean;
  message?: string;           // alerta cuando el usuario intenta ir Atrás
  blockReloadClose?: boolean; // muestra diálogo nativo al recargar/cerrar
  onBlocked?: () => void;     // callback opcional
};

/**
 * Bloquea la navegación hacia atrás (popstate) y opcionalmente
 * muestra un diálogo nativo al recargar/cerrar la pestaña.
 * Nota: es UX, no seguridad. El backend/guards siguen siendo la autoridad.
 */
export function useBackTrap({
  enable = true,
  message = "",
  blockReloadClose = false,
  onBlocked,
}: Options = {}) {
  useEffect(() => {
    if (!enable) return;

    // Siempre sembramos una entrada en el historial
    const push = () => {
      try {
        window.history.pushState(null, "", window.location.href);
      } catch { /* noop */ }
    };

    const onPopState = () => {
      // Devolvemos al mismo lugar
      push();
      // Vibración suave en mobile (opcional)
      if (navigator.vibrate) navigator.vibrate(20);
      // Alerta personalizada
      if (message) alert(message);
      onBlocked?.();
    };

    push();
    window.addEventListener("popstate", onPopState);

    let beforeUnload: ((e: BeforeUnloadEvent) => void) | null = null;
    if (blockReloadClose) {
      beforeUnload = (e: BeforeUnloadEvent) => {
        e.preventDefault();
        e.returnValue = ""; // Chrome/Edge muestran el diálogo nativo
      };
      window.addEventListener("beforeunload", beforeUnload);
    }

    return () => {
      window.removeEventListener("popstate", onPopState);
      if (beforeUnload) window.removeEventListener("beforeunload", beforeUnload);
    };
  }, [enable, message, blockReloadClose, onBlocked]);
}
