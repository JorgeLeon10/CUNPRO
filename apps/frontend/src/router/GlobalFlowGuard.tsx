import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { getActiveIntermission } from "@/services/intermissionsService";

/** Redirige a /intermission/:subjectId si hay una intermission activa */
export default function GlobalFlowGuard() {
  const nav = useNavigate();
  const loc = useLocation();

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const inter = await getActiveIntermission();
        if (!alive || !inter) return;

        const path = `/intermission/${inter.subjectId}`;
        if (!loc.pathname.startsWith(path)) {
          nav(path, { replace: true });
        }
      } catch {
        /* sin intermission activa o no autorizado */
      }
    })();
    return () => { alive = false; };
  }, [loc.pathname, nav]);

  return null;
}
