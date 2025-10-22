import { useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { getActiveIntermission } from "@/services/intermissionsService";
import { useAuth } from "@/context/useAuth";

/** Wrapper SOLO para rutas de estudiante. */
export default function GlobalFlowGuard() {
  const nav = useNavigate();
  const loc = useLocation();
  const { user, isAuthenticated } = useAuth();

  const isAdmin = user?.role === "ADMIN";

  useEffect(() => {
    // Bypass: si no hay sesión o es admin, no hacemos nada
    if (!isAuthenticated || isAdmin) return;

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
        // sin intermission activa o no autorizado => no redirigimos
      }
    })();

    return () => {
      alive = false;
    };
  }, [isAuthenticated, isAdmin, loc.pathname, nav]);

  return <Outlet />;
}
