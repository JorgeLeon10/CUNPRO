import React from "react";
import { useRestTimer } from "@/pages/Dashboard/Materias/TimerGlobal/RestTimerContext";

type Props = {
  onSkip?: () => void;
  showSkip?: boolean; // por defecto true
  hideWhenIdle?: boolean; // si true, no se muestra cuando no hay descanso corriendo
  className?: string;
};

function RestCountdownBase({
  onSkip,
  showSkip = true,
  hideWhenIdle = false,
  className,
}: Props) {
  const { remaining, running, reset } = useRestTimer();

  // si nos piden ocultar cuando no corre, salimos
  if (hideWhenIdle && !running) return null;

  // proteger de negativos y flicker por redondeos
  const total = Math.max(0, Math.ceil(remaining));
  const mm = String(Math.floor(total / 60)).padStart(2, "0");
  const ss = String(total % 60).padStart(2, "0");

  const handleSkip = () => {
    if (onSkip) onSkip();
    else reset(); // detiene y limpia persistencia
  };

  return (
    <div
      className={`flex items-center gap-3 ${className ?? ""}`}
      title={running ? "Descanso en curso" : "Sin descanso activo"}
      aria-live="polite"
    >
      <span className="px-3 py-1 rounded-md bg-cyan-700/30 font-mono">
        Descanso: {mm}:{ss}
      </span>

      {showSkip && (
        <button
          onClick={handleSkip}
          disabled={!running}
          className={`px-3 py-1 rounded-md transition
            ${
              running
                ? "bg-white/10 hover:bg-white/15"
                : "bg-white/5 cursor-not-allowed"
            }`}
        >
          Saltar descanso
        </button>
      )}
    </div>
  );
}

/** memo para evitar renders por cambios irrelevantes de props */
export const RestCountdown = React.memo(RestCountdownBase);
