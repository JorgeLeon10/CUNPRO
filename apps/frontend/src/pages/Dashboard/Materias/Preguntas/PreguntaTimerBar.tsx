// apps/frontend/src/pages/Dashboard/Materias/Preguntas/PreguntaTimerBar.tsx
import { useEffect, useMemo } from "react";
import { useRive, Layout, Fit, Alignment, useStateMachineInput } from "@rive-app/react-canvas";
import barraTiempoRiv from "@/assets/Rive/barradetiempo.riv";

type Props = {
  /** total en segundos del límite (p.ej., 180) */
  totalSec: number;
  /** segundos restantes (0..totalSec) */
  remainingSec: number;
  className?: string;
};

/**
 * Barra de tiempo global basada en Rive.
 * - Control externo: recibe remainingSec y totalSec, y actualiza el input "progress".
 * - No usa requestAnimationFrame; solo reacciona a props.
 */
const STATE_MACHINE = "State Machine 1";
const PROGRESS_INPUT = "progress";

export default function PreguntaTimerBar({ totalSec, remainingSec, className = "" }: Props) {
  const { RiveComponent, rive } = useRive({
    src: barraTiempoRiv,
    stateMachines: STATE_MACHINE,
    autoplay: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
  });

  const progress = useMemo(() => {
    if (!totalSec) return 0;
    const pct = Math.max(0, Math.min(100, (remainingSec / totalSec) * 100));
    return pct;
  }, [remainingSec, totalSec]);

  const progressInput = useStateMachineInput(rive, STATE_MACHINE, PROGRESS_INPUT, 100);

  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if (progressInput) (progressInput as any).value = progress;
  }, [progress, progressInput]);

  return <RiveComponent className={className} />;
}
