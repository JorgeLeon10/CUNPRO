// apps/frontend/src/hooks/useBackTrap.ts
import { useEffect } from "react";
import { useExitGuard } from "@/components/Ui/ExitGuardProvider";

export function useBackTrap(active: boolean, mode: "exam" | "intermission" = "exam") {
  const { show } = useExitGuard();

  useEffect(() => {
    if (!active) return;

    try {
      history.pushState(null, "", document.URL);
    } catch {
      /* ignore */
    }

    const onPop = () => {
      try {
        history.pushState(null, "", document.URL);
      } catch {
        /* ignore */
      }
      show(mode);
    };

    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [active, mode, show]);

  useEffect(() => {
    if (!active) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [active]);
}
