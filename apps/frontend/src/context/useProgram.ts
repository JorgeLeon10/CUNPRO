// frontend/src/context/useProgram.ts
import { useContext } from "react";
import { ProgramContext } from "./ProgramContext"; // Importa el CONTEXTO

export const useProgram = () => {
  const context = useContext(ProgramContext);
  if (context === undefined) {
    throw new Error("useProgram debe ser usado dentro de un ProgramProvider");
  }
  return context;
};