// src/router/DevAutoLogout.tsx
import { useEffect } from "react";
import { clearAuthToken } from "@/services/api";

export default function DevAutoLogout() {
  useEffect(() => {
    if (import.meta.env.DEV) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("APP_ROLE");
      sessionStorage.removeItem("EXAM_ATTEMPT_ID");
      clearAuthToken();
    }
  }, []);
  return null;
}
