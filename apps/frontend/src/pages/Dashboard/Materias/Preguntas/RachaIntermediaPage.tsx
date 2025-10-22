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

  // refs de control (evitan dobles disparos)
  const finishingRef = useRef(false);
  const advancingRef = useRef(false);
  const expiredRef = useRef(false);
  const cameFromBackendRef = useRef(false);

  // --- Bolsa de minijuegos por materia (sessionStorage) ---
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
      console.warn("[bag] parse error", e);
    }
    const fresh = shuffle(TODOS_LOS_MINIJUEGOS);
    try {
      sessionStorage.setItem(BAG_KEY(subjectId), JSON.stringify(fresh));
    } catch (e) {
      console.warn("[bag] set error", e);
    }
    return fresh;
  };
  const peekFromBag = (subjectId: number): TipoMinijuego => {
    const bag = loadBag(subjectId);
    return bag[0];
  };

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);

        const inter = await getIntermissionState(sid);
        if (!alive) return;

        setStep(inter.step === "MINIGAME" ? "minigame" : "results");

        const rachaTerminada = Number(inter?.blockFrom ?? 1);
        const blockNext = Number(inter?.blockNext ?? 0);

        const prog = await getSubjectProgress(sid);
        const totalRachas =
          Number(prog?.totalRachas) ||
          Math.max(rachaTerminada, blockNext) ||
          rachaTerminada;

        let minijuegoId: TipoMinijuego;
        if (inter?.minigameId) {
          minijuegoId = normalizeMinigameId(inter.minigameId);
          cameFromBackendRef.current = true;
        } else {
          minijuegoId = peekFromBag(sid);
          cameFromBackendRef.current = false;
        }

        setBlockFrom(rachaTerminada);
        setMeta({ rachaActual: rachaTerminada, totalRachas, minijuegoId });

        // Rehidrata descanso (o 300s por defecto)
        const saved = Number(sessionStorage.getItem(REST_EXPIRES_KEY));
        const secondsToUse =
          Number.isFinite(saved) && saved > Date.now()
            ? Math.max(1, Math.ceil((saved - Date.now()) / 1000))
            : 300;

        start(secondsToUse, {
          onExpire: () => {
            expiredRef.current = true;
            void goNext(rachaTerminada, totalRachas);
          },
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
      reset();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sid, location.key]);

  const goNext = useCallback(
    async (from: number, totalRachas: number) => {
      if (finishingRef.current) return;
      finishingRef.current = true;
      try {
        await finishIntermission(sid); // { subjectId } en body

        const nextBlock = from + 1;
        if (nextBlock > totalRachas) {
          navigate(`/rachafinal/${sid}`, { replace: true });
          return;
        }
        const s = await startAttempt(sid, nextBlock);
        navigate(`/exam/${s.attemptId}`, { replace: true });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (e: any) {
        console.error(e?.response?.data || e);
        if (e?.response?.status === 401) {
          alert("Tu sesión expiró. Inicia sesión nuevamente.");
        } else {
          alert("No se pudo continuar con la siguiente racha. Intenta de nuevo.");
        }
      } finally {
        finishingRef.current = false;
      }
    },
    [navigate, sid]
  );

  const handleJugarRemote = useCallback(async () => {
    if (advancingRef.current) return;
    advancingRef.current = true;
    try {
      const id = meta?.minijuegoId ?? FALLBACK_MINIJUEGO;

      // Si el backend no mandó id, consumimos de la bolsa aquí (inline para no tener dep.)
      if (!cameFromBackendRef.current) {
        const bag = loadBag(sid).filter((k) => k !== id);
        const next = bag.length > 0 ? bag : shuffle(TODOS_LOS_MINIJUEGOS);
        try {
          sessionStorage.setItem(BAG_KEY(sid), JSON.stringify(next));
        } catch (e) {
          console.warn("[bag] set error", e);
        }
      }

      await advanceIntermission(sid, "MINIGAME", id.toLowerCase());
      setStep("minigame");
    } catch (e) {
      console.error(e);
      alert("No se pudo iniciar el minijuego. Intenta de nuevo.");
    } finally {
      advancingRef.current = false;
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sid, meta?.minijuegoId]);

  const handleContinuar = useCallback(async () => {
    if (!meta) return;
    if (expiredRef.current) return; // el timer ya llamó goNext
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
