// src/pages/Dashboard/Materias/Preguntas/PreguntaTimerBar.tsx
import { useEffect, useMemo, useRef, useState } from "react";
import Lottie, { type LottieRefCurrentProps } from "lottie-react";
// ⚠️ Asegúrate de que la ruta y el nombre coincidan con tu proyecto
import BarraTiempoJson from "@/assets/Animations/BarraTiempo.json";

type Props = {
  /** total en segundos del límite (p.ej., 180) */
  totalSec: number;
  /** segundos restantes (0..totalSec), ya persistentes desde el hook/ExamRunner */
  remainingSec: number;
  /** clave que cambia por pregunta (id estable o índice) */
  questionKey: number | string;
  className?: string;
};

/**
 * Si notas que el sentido del progreso va al revés,
 * cambia esta constante a `false` o `true` según necesites.
 * - true  = frame avanza cuando el tiempo BAJA (lleno → vacío)
 * - false = frame avanza cuando el tiempo SUBE (vacío → lleno)
 */
const REVERSE_FRAMES = true;

export default function PreguntaTimerBar({
  totalSec,
  remainingSec,
  questionKey,
  className = "",
}: Props) {
  const lottieRef = useRef<LottieRefCurrentProps>(null);
  const [domReady, setDomReady] = useState(false);

  // Lee metadatos del JSON (Lottie trae ip/op/fr normalmente)
  const { totalFrames, ip } = useMemo(() => {
    const anyData = BarraTiempoJson as unknown as { ip?: number; op?: number; fr?: number };
    const ip = Number(anyData?.ip ?? 0);
    const op = Number(anyData?.op ?? 1);
    const total = Math.max(1, Math.round(op - ip));
    return { totalFrames: total, ip };
  }, []);

  // 0..1
  const progress01 = useMemo(() => {
    if (!totalSec || totalSec <= 0) return 0;
    const p = remainingSec / totalSec;
    return Math.max(0, Math.min(1, p));
  }, [remainingSec, totalSec]);

  // Mapea progreso a frame (entero)
  const targetFrame = useMemo(() => {
    // Por defecto: si REVERSE_FRAMES es true, cuando el tiempo baja, el frame sube.
    const p = REVERSE_FRAMES ? 1 - progress01 : progress01;
    const frame = Math.round(ip + p * (totalFrames - 1));
    return Math.max(ip, Math.min(ip + totalFrames - 1, frame));
  }, [progress01, totalFrames, ip]);

  // Al cargar el canvas interno de Lottie: fija el frame sin reproducir
  const handleDomLoaded = () => {
    setDomReady(true);
    if (lottieRef.current) {
      // Detener por si acaso y saltar al frame correcto antes de mostrar
      try {
        lottieRef.current.pause();
        lottieRef.current.goToAndStop(targetFrame, true);
      } catch {
        /* noop */
      }
    }
  };

  // Sincroniza el frame al cambiar el progreso (o la pregunta)
  useEffect(() => {
    if (!domReady || !lottieRef.current) return;
    try {
      // No reproducimos: solo “teletransportamos” al frame que toca
      lottieRef.current.goToAndStop(targetFrame, true);
    } catch {
      /* noop */
    }
  }, [domReady, targetFrame, questionKey]);

  // Evita “layout shift” mostrando un placeholder hasta que Lottie monte su canvas.
  return (
    <div className={className}>
      <Lottie
        lottieRef={lottieRef}
        animationData={BarraTiempoJson}
        loop={false}
        autoplay={false}
        onDOMLoaded={handleDomLoaded}
        style={{ width: "100%", height: "100%" }}
      />
    </div>
  );
}
