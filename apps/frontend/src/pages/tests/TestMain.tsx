import { useProgram } from "../../context/ProgramContext";
import type { Question } from "../../types";

export default function TestMain() {
  const { selectedProgram } = useProgram();

  if (!selectedProgram) {
    return <p className="p-10 text-red-500">No hay programa seleccionado.</p>;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-yellow-50">
      <h1 className="text-2xl font-bold text-yellow-700">
        Iniciaste la prueba para: {selectedProgram.name}
      </h1>
    </div>
  );
}
