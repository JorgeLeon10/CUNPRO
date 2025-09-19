import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

/**
 * Redirige a /exam/:id si hay un intento activo, incluso en rutas públicas.
 * Se ejecuta en TODAS las páginas porque va montado por fuera de <Routes>.
 */
export default function ExamGlobalGuard() {
  const loc = useLocation();
  const nav = useNavigate();

  useEffect(() => {
    const active = sessionStorage.getItem("EXAM_ATTEMPT_ID");
    if (!active) return;

    const must = `/exam/${active}`;
    if (!loc.pathname.startsWith(must)) {
      nav(must, { replace: true });
    }
  }, [loc.pathname, nav]);

  return null;
}
