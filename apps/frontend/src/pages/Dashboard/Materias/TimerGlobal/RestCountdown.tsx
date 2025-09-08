import React from "react";
import { useRestTimer } from "@/pages/Dashboard/Materias/TimerGlobal/RestTimerContext";

type Props = {
  onSkip?: () => void;
  showSkip?: boolean;     // por defecto true 
  hideWhenIdle?: boolean; // opcional: ocultar si no está corriendo
  className?: string;
};

export function RestCountdown({
  onSkip,
  showSkip = true,
  hideWhenIdle = false,
  className,
}: Props) {
  const { remaining, running, reset } = useRestTimer();

  if (hideWhenIdle && !running) return null;

  const total = Math.ceil(remaining); // evita ver 00:-1 por redondeos
  const mm = String(Math.floor(total / 60)).padStart(2, "0");
  const ss = String(total % 60).padStart(2, "0");

  const handleSkip = () => {
    if (onSkip) onSkip();
    else reset();
  };

  return (
    <div className={`flex items-center gap-3 ${className ?? ""}`}>
      <span className="px-3 py-1 rounded-md bg-cyan-700/30">
        Descanso: {mm}:{ss}
      </span>

      {showSkip && (
        <button
          onClick={handleSkip}
          className="px-3 py-1 rounded-md bg-white/10 hover:bg-white/15"
        >
          Saltar descanso
        </button>
      )}
    </div>
  );
}
