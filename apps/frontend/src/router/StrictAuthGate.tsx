// src/router/StrictAuthGate.tsx
import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { hasAuthToken, clearAllAuth } from "@/services/session";
import { useAuth } from "@/context/useAuth";

/**
 * Si el contexto dice "logueado" pero no hay token real en storage,
 * limpia y manda a /login. Montar una vez antes de <Routes>.
 */
export default function StrictAuthGate() {
  const { isAuthenticated, logout } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();

  useEffect(() => {
    if (isAuthenticated && !hasAuthToken()) {
      try {
        logout?.();
      } catch (e) {
        // noop: en dev algunos logout pueden lanzar si no hay sesión real
        console.debug("logout cleanup error:", e);
      }
      clearAllAuth();
      if (loc.pathname !== "/login") nav("/login", { replace: true });
    }
  }, [isAuthenticated, loc.pathname, nav, logout]);

  return null;
}
