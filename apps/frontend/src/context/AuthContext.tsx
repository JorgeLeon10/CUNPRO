// apps/frontend/src/context/AuthContext.tsx
import { createContext, useState, useEffect, useCallback } from "react";
import type { ReactNode } from "react";
import { loginUser } from "@/services/authService";
import { setAuthToken, clearAuthToken } from "@/services/api";
import type { User } from "@/types/User";

export type AuthContextType = {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<User>;
  logout: () => void;
  updateUser: (patch: Partial<User>) => void;
};

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_TOKEN_KEY = "token";
const AUTH_USER_KEY  = "user";
const ROLE_KEY       = "APP_ROLE";

// helpers sin any
type LooseObj = Record<string, unknown>;
function pickString(obj: LooseObj | undefined, keys: string[]): string | null {
  if (!obj) return null;
  for (const k of keys) {
    const v = obj[k];
    if (typeof v === "string" && v) return v;
  }
  return null;
}
function pickUser(obj: LooseObj | undefined): User | null {
  if (!obj) return null;
  const direct = (obj["user"] ?? obj["profile"]) as unknown;
  if (direct && typeof direct === "object") return direct as User;
  const data = obj["data"] as LooseObj | undefined;
  if (data) {
    const nested = (data["user"] ?? data["profile"]) as unknown;
    if (nested && typeof nested === "object") return nested as User;
  }
  return null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restaurar sesión: con tener USER basta para permanecer autenticado.
  useEffect(() => {
    try {
      const token = localStorage.getItem(AUTH_TOKEN_KEY);
      const storedUser = localStorage.getItem(AUTH_USER_KEY);

      if (storedUser) {
        if (token) setAuthToken(token);
        setUser(JSON.parse(storedUser) as User);
      } else {
        localStorage.removeItem(AUTH_TOKEN_KEY);
        localStorage.removeItem(ROLE_KEY);
        clearAuthToken();
      }
    } catch (e) {
      console.error("Error al restaurar sesión:", e);
      localStorage.removeItem(AUTH_TOKEN_KEY);
      localStorage.removeItem(AUTH_USER_KEY);
      localStorage.removeItem(ROLE_KEY);
      clearAuthToken();
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    try {
      setUser(null);
      localStorage.removeItem(AUTH_TOKEN_KEY);
      localStorage.removeItem(AUTH_USER_KEY);
      localStorage.removeItem(ROLE_KEY);
      clearAuthToken();
    } catch (e) {
      console.error("Error en logout:", e);
    }
  }, []);

  const login = useCallback(
    async (email: string, password: string): Promise<User> => {
      try {
        setIsLoading(true);
        const res  = await loginUser(email, password);
        const data = (res?.data ?? res) as LooseObj;

        const token =
          pickString(data, ["access_token", "token", "accessToken", "jwt"]) ??
          pickString((data["data"] as LooseObj) || undefined, [
            "access_token","token","accessToken","jwt",
          ]);

        const u = pickUser(data);
        if (!u) throw new Error("No se recibió el usuario del backend.");

        setUser(u);
        localStorage.setItem(AUTH_USER_KEY, JSON.stringify(u));

        const role = (u as { role?: string })?.role;
        if (role) localStorage.setItem(ROLE_KEY, String(role).toUpperCase());

        if (token) {
          localStorage.setItem(AUTH_TOKEN_KEY, token);
          setAuthToken(token);
        } // si no hay token, asumimos cookie HttpOnly

        return u;
      } catch (err) {
        const msg =
          (err as { response?: { data?: { message?: string; error?: string } } })?.response?.data?.message ||
          (err as { response?: { data?: { message?: string; error?: string } } })?.response?.data?.error ||
          (err as Error)?.message || "Error de autenticación.";
        console.error("Falló el login:", err);
        logout();
        throw new Error(msg);
      } finally {
        setIsLoading(false);
      }
    },
    [logout]
  );

  const isAuthenticated = !!user;

  const updateUser = useCallback((patch: Partial<User>) => {
    setUser(prev => {
      const next = prev ? ({ ...prev, ...patch } as User) : (patch as User);
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const value: AuthContextType = {
    user,
    isAuthenticated,
    isLoading,
    login,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
