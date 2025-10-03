// apps/frontend/src/pages/Dashboard/Materias/Preguntas/PreguntaTimerBar.tsx
import { useEffect, useMemo, useRef } from "react";
import { useRive, Layout, Fit, Alignment, useStateMachineInput } from "@rive-app/react-canvas";
import barraTiempoRiv from "@/assets/Rive/barradetiempo.riv";

type Props = {
  /** total en segundos del límite (p.ej., 180) */
  totalSec: number;
  /** segundos restantes (0..totalSec) */
  remainingSec: number;
  /** clave que cambia por pregunta (índice de la pregunta, id, etc.) */
  questionKey: number | string;
  className?: string;
};

const STATE_MACHINE = "State Machine 1";
const PROGRESS_INPUT = "progress";

export default function PreguntaTimerBar({
  totalSec,
  remainingSec,
  questionKey,
  className = "",
}: Props) {
  const { RiveComponent, rive } = useRive({
    src: barraTiempoRiv,
    stateMachines: STATE_MACHINE,
    autoplay: true, // puede quedar en true; igualmente vamos a resetear en cada pregunta
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
  });

  // % de progreso (100 -> lleno, 0 -> vacío)
  const progress = useMemo(() => {
    if (!totalSec) return 0;
    return Math.max(0, Math.min(100, (remainingSec / totalSec) * 100));
  }, [remainingSec, totalSec]);

  const progressInput = useStateMachineInput(rive, STATE_MACHINE, PROGRESS_INPUT, 100);

  // Actualiza el número 'progress' en cada tick del timer
  useEffect(() => {
    if (progressInput) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (progressInput as any).value = progress;
    }
  }, [progress, progressInput]);

  // --- Reset cuando cambio de pregunta o cuando el tiempo "se reinicia" ---
  const prevRemainingRef = useRef<number>(remainingSec);

  useEffect(() => {
    const prev = prevRemainingRef.current;
    prevRemainingRef.current = remainingSec;

    const timeJustReset = prev < totalSec && remainingSec === totalSec;
    if (!rive) return;

    // Si cambió la pregunta (questionKey) o reinició el tiempo, reseteamos
    if (timeJustReset) {
      rive.reset();   // reinicia artboard + state machine
      rive.play();    // re-entra al state machine
      if (progressInput) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (progressInput as any).value = 100;
      }
    }
  }, [remainingSec, totalSec, rive, progressInput]);

  useEffect(() => {
    if (!rive) return;
    // Al cambiar de pregunta forzamos reset explícito
    rive.reset();
    rive.play();
    if (progressInput) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (progressInput as any).value = 100;
    }
  }, [questionKey, rive, progressInput]);

  return <RiveComponent className={className} />;
}
