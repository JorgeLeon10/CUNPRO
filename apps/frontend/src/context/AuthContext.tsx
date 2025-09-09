import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  type ReactNode,
} from "react";
import type { User } from "../types/User";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (userData: User) => void;
  logout: () => void;
}

// valor inicial undefined.
const AuthContext = createContext<AuthContextType | undefined>(undefined);

//  "Provider" que contendrá toda la lógica y el estado.
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true); // Para saber si estamos verificando el login inicial

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Failed to parse user from localStorage", error);
      // Si hay un error el usuario sea null
      setUser(null);
    } finally {
      // Terminamos de cargar, independientemente del resultado
      setIsLoading(false);
    }
  }, []);

  // Función para iniciar sesión
  const login = (userData: User) => {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
  };

  // Función para cerrar sesión
  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
  };

  // El valor que compartiremos con toda la aplicación
  const value = {
    user,
    isLoading,
    login,
    logout,
  };

  // Retornamos el proveedor con el valor.
  // No renderizamos los hijos hasta que la carga inicial haya terminado.
  return (
    <AuthContext.Provider value={value}>
      {!isLoading && children}
    </AuthContext.Provider>
  );
};

//"hook" personalizado para usar nuestro contexto fácilmente en otros componentes.
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth debe ser usado dentro de un AuthProvider");
  }
  return context;
};
