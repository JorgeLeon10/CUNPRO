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

        // authService YA devuelve un User y guarda el token
        const u = await loginUser(email, password);

        setUser(u);
        localStorage.setItem(AUTH_USER_KEY, JSON.stringify(u));
        if (u?.role) localStorage.setItem(ROLE_KEY, String(u.role).toUpperCase());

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