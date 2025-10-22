// src/pages/Dashboard/Materias/Preguntas/PreguntaTimerBar.tsx
import { useEffect, useMemo, useRef } from "react";
import Lottie, { type LottieRefCurrentProps } from "lottie-react";
import BarraTiempoJson from "@/assets/Animations/BarraTiempoNew.json";

type Props = {
  totalSec: number;             // p.ej., 180
  remainingSec: number;         // 0..totalSec (persistente)
  questionKey: number | string; // id o índice estable por pregunta
  className?: string;
};

/**
 * true  = frame avanza a medida que BAJA el tiempo (lleno → vacío)
 * false = frame avanza a medida que SUBE el tiempo (vacío → lleno)
 */
const REVERSE_FRAMES = true;

export default function PreguntaTimerBar({
  totalSec,
  remainingSec,
  questionKey,
  className = "",
}: Props) {
  const lottieRef = useRef<LottieRefCurrentProps>(null);

  // Lee metadatos del JSON (in/out point y framerate)
  const { ip, op, fr, totalFrames } = useMemo(() => {
    const anyData = BarraTiempoJson as unknown as { ip?: number; op?: number; fr?: number };
    const ip = Number(anyData?.ip ?? 0);
    const op = Number(anyData?.op ?? 1);
    const fr = Number(anyData?.fr ?? 60); // fallback 60 fps
    const totalFrames = Math.max(1, Math.round(op - ip));
    return { ip, op, fr, totalFrames };
  }, []);

  // Progreso 0..1 (clamp)
  const progress01 = useMemo(() => {
    if (!totalSec || totalSec <= 0) return 0;
    const p = remainingSec / totalSec;
    return Math.max(0, Math.min(1, p));
  }, [remainingSec, totalSec]);

  // Frame actual mapeado desde remainingSec (respeta REVERSE_FRAMES)
  const currentFrame = useMemo(() => {
    const p = REVERSE_FRAMES ? 1 - progress01 : progress01;
    const f = ip + p * (totalFrames - 1);
    return Math.max(ip, Math.min(op - 1, f));
  }, [progress01, ip, op, totalFrames]);

  // Frame final hacia el que debemos ir reproduciendo
  const endFrame = useMemo(() => {
    // Si queremos lleno→vacío, vamos hacia el final del rango.
    // Si queremos vacío→lleno, vamos hacia el inicio del rango.
    return REVERSE_FRAMES ? op - 1 : ip;
  }, [ip, op]);

  // Dirección de reproducción: 1 (forward) o -1 (reverse)
  const direction = useMemo(() => {
    // Si el frame actual es menor que endFrame → avanzamos (1), si no → retrocedemos (-1)
    return currentFrame < endFrame ? 1 : -1;
  }, [currentFrame, endFrame]);

  // Velocidad necesaria para que desde currentFrame lleguemos a endFrame en remainingSec segundos
  const playSpeed = useMemo(() => {
    // frames que faltan hasta el final deseado
    const framesRemaining = Math.max(0, Math.abs(endFrame - currentFrame));
    if (remainingSec <= 0) return 0; // ya sin tiempo
    // Lottie "speed" es un factor multiplicador sobre fr (fps del JSON).
    // Queremos: framesRemaining / (fr * remainingSec) frames por segundo / fr = factor.
    return framesRemaining / (fr * remainingSec);
  }, [currentFrame, endFrame, fr, remainingSec]);

  // Cada vez que cambiamos de pregunta o rehidratamos tras F5:
  // 1) saltamos exactamente al frame correcto
  // 2) seteamos dirección y velocidad
  // 3) reproducimos continuo hasta el final
  useEffect(() => {
    const inst = lottieRef.current;
    if (!inst) return;

    // Ir al frame exacto SIN reproducir
    try {
      inst.pause();
      inst.goToAndStop(currentFrame, true);
    } catch {
      /* ignore */
    }

    // Si ya no queda tiempo, no reproducir
    if (remainingSec <= 0) return;

    try {
      inst.setDirection(direction);
      inst.setSpeed(playSpeed || 1); // si cálculo dio 0 por redondeo, usa 1 como fallback
      // Reproducir el segmento hacia el final para asegurar que no se pase
      // Nota: playSegments respeta direction; forceFlag=true cancela animaciones previas
      inst.playSegments([currentFrame, endFrame], true);
    } catch {
      /* ignore */
    }
  }, [questionKey, currentFrame, endFrame, direction, playSpeed, remainingSec]);

  // Si cambia solo remainingSec (tick del hook), dejamos que la animación corra;
  // no "teletransportamos" cada segundo para evitar el efecto por frames.
  // Solo reaccionamos en cambios grandes (nueva pregunta o F5, cubiertos arriba).

  return (
    <div className={className}>
      <Lottie
        lottieRef={lottieRef}
        animationData={BarraTiempoJson}
        loop={false}
        autoplay={false}
        style={{ width: "100%", height: "100%" }}
      />
    </div>
  );
}
