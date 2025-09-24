import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import RachaIntermedia from "../Rachas/Rachaintermedia";

import {
  getIntermissionState,
  advanceIntermission,
  finishIntermission,
} from "@/services/intermissionsService";

import { getSubjectProgress, startAttempt } from "@/services/attemptsService";
import { useRestTimer } from "@/pages/Dashboard/Materias/TimerGlobal/RestTimerContext";
import {
  TODOS_LOS_MINIJUEGOS,
  type TipoMinijuego,
} from "../Minijuegos/minijuego.registry";
import { useBackTrap } from "@/hooks/useBackTrap";

type StepFE = "results" | "minigame";

// Fallback por si el backend no trae minigameId
const FALLBACK_MINIGAME: TipoMinijuego = "flappycun";

// mapea un id cualquiera (de DB) a una key válida del registry (case-insensitive)
function normalizeMinigameId(id?: string | null): TipoMinijuego {
  if (!id) return FALLBACK_MINIGAME;
  const k = id.toLowerCase() as TipoMinijuego;
  // verifica que exista en el registry; si no, usa el fallback
  return (TODOS_LOS_MINIJUEGOS.includes(k) ? k : FALLBACK_MINIGAME);
}

export default function RachaIntermediaPage() {
  const { subjectId } = useParams<{ subjectId: string }>();
  const sid = Number(subjectId);
  const navigate = useNavigate();
  const location = useLocation();
  const { start, reset } = useRestTimer();

  // bloquea botón "atrás"
  useBackTrap({
    enable: true,
    message: "No puedes salir durante el descanso/minijuego.",
    blockReloadClose: true,
  });

  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState<StepFE>("results");
  const [meta, setMeta] = useState<{
    rachaActual: number;
    totalRachas: number;
    minijuegoId: TipoMinijuego;
  } | null>(null);

  const [blockFrom, setBlockFrom] = useState<number>(1);

  // Arranque + estado
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);

        // 1) Estado de la intermission
        const inter = await getIntermissionState(sid);
        if (!alive) return;

        setStep(inter.step === "MINIGAME" ? "minigame" : "results");
        setBlockFrom(inter.blockFrom);

        // 2) Total de rachas reales para la materia
        const prog = await getSubjectProgress(sid);
        const totalRachas =
          prog.totalRachas ??
          Math.max(inter.blockFrom, inter.blockNext ?? inter.blockFrom);

        // 3) Minijuego (normalizado al registry)
        const minijuegoId = normalizeMinigameId(inter.minigameId);

        setMeta({
          rachaActual: inter.blockFrom,
          totalRachas,
          minijuegoId,
        });

        // 4) Timer de descanso (5 minutos) → autoadelanta
        start(300, {
          onExpire: () => void goNext(inter.blockFrom, totalRachas),
        });
      } catch (e) {
        console.error(e);
        // si no hay intermission activa, vuelve a la materia
        navigate(`/dashboard/materia/${sid}`, { replace: true });
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
      reset();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sid, location.key]);

  // Avanza a la siguiente racha o vuelve a la materia si no hay más
  const goNext = useCallback(
    async (from: number, totalRachas: number) => {
      await finishIntermission(sid);

      const nextBlock = from + 1;
      if (nextBlock > totalRachas) {
        navigate(`/dashboard/materia/${sid}`, { replace: true });
        return;
      }

      const s = await startAttempt(sid, nextBlock);
      navigate(`/exam/${s.attemptId}`, { replace: true });
    },
    [navigate, sid],
  );

  // Se pulsa “Iniciar Minijuego”
  const handleJugarRemote = useCallback(async () => {
    const id = meta?.minijuegoId ?? FALLBACK_MINIGAME;
    // persistimos step=MINIGAME y el id del minijuego en minúsculas
    await advanceIntermission(sid, "MINIGAME", id.toLowerCase());
    setStep("minigame");
  }, [sid, meta?.minijuegoId]);

  // Se pulsa “Continuar”
  const handleContinuar = useCallback(async () => {
    if (!meta) return;
    await goNext(blockFrom, meta.totalRachas);
  }, [blockFrom, meta, goNext]);

  if (loading || !meta) return null;

  return (
    <RachaIntermedia
      rachaActual={meta.rachaActual}
      totalRachas={meta.totalRachas}
      minijuegoId={meta.minijuegoId}
      onContinuar={handleContinuar}
      onJugarRemote={handleJugarRemote}
      initialView={step}
    />
  );
}
