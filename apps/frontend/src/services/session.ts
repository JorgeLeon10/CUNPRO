// src/services/session.ts
export const AUTH_TOKEN_KEY = "token";
export const AUTH_USER_KEY  = "user";
export const ROLE_KEY       = "APP_ROLE";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function readUser(): any | null {
  try {
    const raw = localStorage.getItem(AUTH_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    console.warn("[session] readUser parse error:", e);
    return null;
  }
}

export function hasAuthSession(): boolean {
  const token = localStorage.getItem(AUTH_TOKEN_KEY);
  const user  = readUser();
  return !!token && !!user;
}

export function clearSession() {
  try {
    // borra flags de register por correo
    Object.keys(localStorage).forEach((k) => {
      if (k.startsWith("REGISTER_DONE:")) localStorage.removeItem(k);
    });
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_USER_KEY);
    localStorage.removeItem(ROLE_KEY);
  } catch (e) {
    console.warn("[session] clearSession error:", e);
  }
  try {
    sessionStorage.removeItem("EXAM_ATTEMPT_ID");
  } catch (e) {
    console.warn("[session] clearSession (sessionStorage) error:", e);
  }
}

export function getRole(): string | null {
  const u = readUser();
  return u?.role ? String(u.role).toUpperCase() : null;
}

// Debug opcional
export function debugDumpSession() {
  console.log("[session] token:", localStorage.getItem(AUTH_TOKEN_KEY));
  console.log("[session] user:", localStorage.getItem(AUTH_USER_KEY));
  console.log("[session] role:", getRole());
}

// === ADICIONES MÍNIMAS PARA StrictAuthGate ===

// ¿Hay token guardado?
export function hasAuthToken(): boolean {
  try {
    return !!localStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    return false;
  }
}

// Alias conveniente que usa tu clearSession actual
export function clearAllAuth(): void {
  clearSession();
}