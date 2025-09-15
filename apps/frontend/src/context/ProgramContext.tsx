// src/context/ProgramContext.tsx
import { createContext, useState } from "react";
import type { ReactNode } from "react";

export type Program = { id: string; name: string };

type ProgramContextType = {
  selectedProgram: Program | null;
  setSelectedProgram: (p: Program) => void;
};

// eslint-disable-next-line react-refresh/only-export-components
export const ProgramContext = createContext<ProgramContextType | undefined>(undefined);

function ProgramProvider({ children }: { children: ReactNode }) {
  const [selectedProgram, setSelectedProgram] = useState<Program | null>(null);

  return (
    <ProgramContext.Provider value={{ selectedProgram, setSelectedProgram }}>
      {children}
    </ProgramContext.Provider>
  );
}

export default ProgramProvider;
