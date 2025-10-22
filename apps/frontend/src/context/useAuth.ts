// src/context/useAuth.ts
import { useContext } from "react";
import { AuthContext } from "./AuthContext"; // Importa el CONTEXTO del otro archivo

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth debe ser usado dentro de un AuthProvider");
  }
  return context;
};