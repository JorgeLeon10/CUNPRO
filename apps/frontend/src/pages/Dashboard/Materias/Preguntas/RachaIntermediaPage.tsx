// src/pages/Dashboard/Materias/Preguntas/RachaIntermediaPage.tsx
import { useEffect, useState, useCallback, useRef } from "react";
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

const FALLBACK_MINIJUEGO: TipoMinijuego = "flappycun";

// ── clave que usa el Provider para persistir el fin del descanso
const REST_EXPIRES_KEY = "cun:rest-timer:expiresAt";

function normalizeMinigameId(id?: string | null): TipoMinijuego {
  if (!id) return FALLBACK_MINIJUEGO;
  const k = id.toLowerCase() as TipoMinijuego;
  return TODOS_LOS_MINIJUEGOS.includes(k) ? k : FALLBACK_MINIJUEGO;
}

export default function RachaIntermediaPage() {
  const { subjectId } = useParams<{ subjectId: string }>();
  const sid = Number(subjectId);
  const navigate = useNavigate();
  const location = useLocation();
  const { start, reset } = useRestTimer();

  useBackTrap(true, "intermission");

  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState<StepFE>("results");
  const [meta, setMeta] = useState<{
    rachaActual: number;
    totalRachas: number;
    minijuegoId: TipoMinijuego;
  } | null>(null);
  const [blockFrom, setBlockFrom] = useState<number>(1);

  // para saber si el id vino del backend o de la bolsa
  const cameFromBackendRef = useRef(false);

  // ── bolsa por materia (persistida en sessionStorage)
  const BAG_KEY = (subjectId: number) => `mg:bag:${subjectId}`;
  const shuffle = <T,>(arr: T[]) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const loadBag = (subjectId: number): TipoMinijuego[] => {
    try {
      const raw = sessionStorage.getItem(BAG_KEY(subjectId));
      const parsed = raw ? (JSON.parse(raw) as TipoMinijuego[]) : null;
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch (e) {
      void e;
    }
    const fresh = shuffle(TODOS_LOS_MINIJUEGOS);
    try {
      sessionStorage.setItem(BAG_KEY(subjectId), JSON.stringify(fresh));
    } catch (e) {
      void e;
    }
    return fresh;
  };
  const peekFromBag = (subjectId: number): TipoMinijuego => {
    const bag = loadBag(subjectId);
    return bag[0];
  };
  const consumeFromBag = (subjectId: number, id: TipoMinijuego) => {
    const bag = loadBag(subjectId).filter((k) => k !== id);
    const next = bag.length > 0 ? bag : shuffle(TODOS_LOS_MINIJUEGOS);
    try {
      sessionStorage.setItem(BAG_KEY(subjectId), JSON.stringify(next));
    } catch (e) {
      void e;
    }
  };

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);

        // 1) Estado de intermisión (racha terminada)
        const inter = await getIntermissionState(sid);
        if (!alive) return;

        setStep(inter.step === "MINIGAME" ? "minigame" : "results");

        const rachaTerminada = Number(inter?.blockFrom ?? 1);
        const blockNext = Number(inter?.blockNext ?? 0);

        // 2) Total real de rachas
        const prog = await getSubjectProgress(sid);
        const totalRachas =
          Number(prog?.totalRachas) ||
          Math.max(rachaTerminada, blockNext) ||
          rachaTerminada;

        // 3) Minijuego: si backend manda id lo usamos; si no, tomamos de bolsa
        let minijuegoId: TipoMinijuego;
        if (inter?.minigameId) {
          minijuegoId = normalizeMinigameId(inter.minigameId);
          cameFromBackendRef.current = true;
        } else {
          minijuegoId = peekFromBag(sid); // sin consumir aún
          cameFromBackendRef.current = false;
        }

        setBlockFrom(rachaTerminada);
        setMeta({
          rachaActual: rachaTerminada,
          totalRachas,
          minijuegoId,
        });

        // 4) Timer de descanso → rehidrata si hay expiresAt; si no, 300s
        const saved = Number(sessionStorage.getItem(REST_EXPIRES_KEY));
        const secondsToUse =
          Number.isFinite(saved) && saved > Date.now()
            ? Math.max(1, Math.ceil((saved - Date.now()) / 1000))
            : 300;

        start(secondsToUse, {
          onExpire: () => void goNext(rachaTerminada, totalRachas),
        });
      } catch (e) {
        console.error(e);
        navigate(`/dashboard/materia/${sid}`, { replace: true });
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
      reset(); // al salir por navegación normal
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sid, location.key]);

  const goNext = useCallback(
    async (from: number, totalRachas: number) => {
      await finishIntermission(sid);

      const nextBlock = from + 1;
      if (nextBlock > totalRachas) {
        navigate(`/rachafinal/${sid}`, { replace: true });
        return;
      }
      const s = await startAttempt(sid, nextBlock);
      navigate(`/exam/${s.attemptId}`, { replace: true });
    },
    [navigate, sid],
  );

  const handleJugarRemote = useCallback(async () => {
    // Si el backend no mandó id y usamos la bolsa, aquí consumimos el id elegido
    const id = meta?.minijuegoId ?? FALLBACK_MINIJUEGO;
    if (!cameFromBackendRef.current) {
      consumeFromBag(sid, id);
    }
    await advanceIntermission(sid, "MINIGAME", id.toLowerCase());
    setStep("minigame");
  }, [sid, meta?.minijuegoId]);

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
