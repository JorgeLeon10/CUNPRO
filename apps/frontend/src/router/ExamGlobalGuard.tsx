import { useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/useAuth";

/** Wrapper SOLO para rutas de estudiante. */
export default function ExamGlobalGuard() {
  const loc = useLocation();
  const nav = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const isAdmin = user?.role === "ADMIN";

  useEffect(() => {
    // Bypass: si no hay sesión o es admin, no hacemos nada
    if (!isAuthenticated || isAdmin) return;

    const active = sessionStorage.getItem("EXAM_ATTEMPT_ID");
    if (!active) return;

    const must = `/exam/${active}`;
    if (!loc.pathname.startsWith(must)) {
      nav(must, { replace: true });
    }
  }, [isAuthenticated, isAdmin, loc.pathname, nav]);

  return <Outlet />;
}
