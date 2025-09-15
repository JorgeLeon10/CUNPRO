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
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  updateUser: (patch: Partial<User>) => void;
};

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_TOKEN_KEY = "token";
const AUTH_USER_KEY = "user";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restaurar sesión
  useEffect(() => {
    try {
      const token = localStorage.getItem(AUTH_TOKEN_KEY);
      const storedUser = localStorage.getItem(AUTH_USER_KEY);
      if (token) setAuthToken(token);
      if (storedUser) setUser(JSON.parse(storedUser) as User);
    } catch (error) {
      console.error("Error al restaurar la sesión:", error);
      localStorage.removeItem(AUTH_TOKEN_KEY);
      localStorage.removeItem(AUTH_USER_KEY);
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
      clearAuthToken();
    } catch (e) {
      console.error("Error en logout:", e);
    }
  }, []);

  // ✅ Acepta: token en body O cookie HttpOnly
  const login = useCallback(
    async (email: string, password: string) => {
      try {
        setIsLoading(true);

        const res = await loginUser(email, password);
        // data puede venir tipada, pero la aflojamos para soportar variantes
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const data: any = res?.data ?? res;

        // 1) Intentamos localizar un token con varios nombres comunes
        const token: string | null =
          data?.access_token ??
          data?.token ??
          data?.accessToken ??
          data?.jwt ??
          data?.data?.access_token ??
          data?.data?.token ??
          data?.data?.accessToken ??
          data?.data?.jwt ??
          null;

        // 2) Buscamos el usuario con varias claves comunes
        const u: User | null =
          data?.user ??
          data?.profile ??
          data?.data?.user ??
          data?.data?.profile ??
          null;

        if (!u) {
          throw new Error("No se recibió el usuario del backend.");
        }

        // Guardamos usuario SIEMPRE
        setUser(u);
        localStorage.setItem(AUTH_USER_KEY, JSON.stringify(u));

        // Si vino token en body → lo guardamos y lo ponemos en Authorization.
        // Si NO vino → asumimos cookie HttpOnly (ya activamos withCredentials en axios).
        if (token) {
          localStorage.setItem(AUTH_TOKEN_KEY, token);
          setAuthToken(token);
        } else {
          // importante para modo cookie: NO borres Authorization si antes existía;
          // simplemente no toques el header y confía en la cookie enviada por el backend.
          // (ya enviamos credenciales con axios: withCredentials=true).
          console.info("Login sin token en body: se usará cookie de sesión HttpOnly.");
        }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (err: any) {
        const msg =
          (err?.response?.data && (err.response.data.message || err.response.data.error)) ||
          err?.message ||
          "Error de autenticación.";
        console.error("Falló el login:", err);
        logout();
        throw new Error(msg);
      } finally {
        setIsLoading(false);
      }
    },
    [logout]
  );

  const updateUser = useCallback((patch: Partial<User>) => {
    setUser((prev) => {
      const next = prev ? ({ ...prev, ...patch } as User) : (patch as User);
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;
