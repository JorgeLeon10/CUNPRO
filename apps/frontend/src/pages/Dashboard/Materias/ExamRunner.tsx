import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getAttemptState, answerAttemptQuestion, getSubjectProgress } from "@/services/attemptsService";
import { mapQuestionBE } from "@/services/questionMappers";
import { useExamLock } from "@/hooks/useExamLock";
import type { PreguntaConfig, TipoPreguntaFE } from "@/services/semestres.config";
import PreguntaTimerBar from "../Materias/Preguntas/PreguntaTimerBar";
import { TEMPLATE_COMPONENTS, type UiTemplate } from "../Materias/Preguntas/templates.registry";
import { startIntermission } from "@/services/intermissionsService";
import { useBackTrap } from "@/hooks/useBackTrap";

const LIMIT_SEC = 180;

/* ===================== Timer persistente ===================== */
/** Clave única por intento + pregunta */
const qTimerKey = (attemptId: number, qId: number) =>
  `exam:${attemptId}:q:${qId}:start`;

/** Garantiza que exista un timestamp de inicio (rehidrata si ya existe) */
function ensureQuestionStart(attemptId: number, qId: number): number {
  const key = qTimerKey(attemptId, qId);
  const saved = Number(sessionStorage.getItem(key));
  const startTs = Number.isFinite(saved) && saved > 0 ? saved : Date.now();
  if (!saved) sessionStorage.setItem(key, String(startTs));
  return startTs;
}

/** Limpia el timestamp guardado de una pregunta (cuando avanzas o terminas) */
function clearQuestionStart(attemptId: number, qId: number) {
  try {
    sessionStorage.removeItem(qTimerKey(attemptId, qId));
  } catch (e) {
    // ignore storage errors (private mode, quota, etc.)
    void e; // no-op to satisfy no-empty
  }
}

/** Calcula remaining con reloj real (no decremental) */
function computeRemainingFrom(startTs: number, totalSec: number) {
  return Math.max(0, totalSec - Math.floor((Date.now() - startTs) / 1000));
}
/* ============================================================ */

/* ===================== Helpers para limpiar el hash ===================== */
const HASH_RE = /\s*•\s*[a-f0-9]{6}$/i;
const stripHash = (s?: string) => (typeof s === "string" ? s.replace(HASH_RE, "") : s);

function deepStripHash<T>(value: T): T {
  if (typeof value === "string") return stripHash(value) as unknown as T;
  if (Array.isArray(value)) return value.map((v) => deepStripHash(v)) as unknown as T;
  if (value && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    const out: Record<string, unknown> = {};
    for (const k of Object.keys(obj)) out[k] = deepStripHash(obj[k]);
    return out as unknown as T;
  }
  return value;
}
/* ====================================================================== */

export default function ExamRunner() {
  const { attemptId } = useParams();
  const nav = useNavigate();
  const aId = Number(attemptId);

  const [state, setState] = useState<{
    attemptId: number;
    status: "IN_PROGRESS" | "FINISHED" | "TIMED_OUT";
    total: number;
    currentIndex: number;
    questionId: number | null;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    question: any | null;
    subjectId: number;
    block: number;
    uiTemplate: "P1" | "P2" | "P3";
  } | null>(null);

  const [qFE, setQFE] = useState<PreguntaConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [respuestaActual, setRespuestaActual] = useState<string | string[] | null>(null);
  const [puedeContinuar, setPuedeContinuar] = useState(false);
  const [remaining, setRemaining] = useState(LIMIT_SEC);
  const questionStartRef = useRef<number>(Date.now());
  const advancingRef = useRef(false);

  useExamLock(true, aId);
  useBackTrap(true, "exam");

  // Carga/rehidratación inicial
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const st = await getAttemptState(aId);
        if (!mounted) return;

        if (st.status !== "IN_PROGRESS") {
          sessionStorage.removeItem("EXAM_ATTEMPT_ID");
          const isFinal = await isFinalBlock(st, Number(st?.block));
          nav(isFinal ? `/rachafinal/${st.subjectId}` : `/intermission/${st.subjectId}`, { replace: true });
          return;
        }

        setState(st);

        // mapear y LIMPIAR hash
        const mapped0 = st.question ? mapQuestionBE(st.question) : null;
        const mapped = mapped0 ? deepStripHash(mapped0) : null;
        setQFE(mapped);

        // ⏱️ rehidratar inicio de la pregunta actual
        if (st.questionId) {
          const startTs = ensureQuestionStart(aId, st.questionId);
          questionStartRef.current = startTs;
          setRemaining(computeRemainingFrom(startTs, LIMIT_SEC));
        }
      } catch (e) {
        console.error(e);
        sessionStorage.removeItem("EXAM_ATTEMPT_ID");
        nav("/dashboard", { replace: true });
      } finally {
        setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [aId, nav]);

  // Ticker basado en reloj real + corrige al volver de pestaña
  useEffect(() => {
    if (!state?.questionId) return;

    const tick = () => {
      const startTs = questionStartRef.current;
      setRemaining(computeRemainingFrom(startTs, LIMIT_SEC));
    };

    const id = setInterval(tick, 1000);
    document.addEventListener("visibilitychange", tick);
    tick(); // primer cálculo inmediato

    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [state?.questionId]);

  useEffect(() => {
    if (remaining === 0) void onResponder("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining]);

  const Plantilla = useMemo(() => {
    if (!qFE) return null;
    const ui: UiTemplate = (state?.uiTemplate ?? "P1") as UiTemplate;
    const pack = TEMPLATE_COMPONENTS[ui];
    const tipo = qFE.tipo as TipoPreguntaFE;
    return pack?.[tipo] ?? null;
  }, [qFE, state?.uiTemplate]);

  // --- Helper: ¿última racha? ---
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async function isFinalBlock(st: any, currentBlock?: number): Promise<boolean> {
    if (st?.isFinal === true || st?.isLastBlock === true || st?.hasNextBlock === false) return true;
    if (Number.isFinite(st?.blockIndex) && Number.isFinite(st?.totalBlocks)) return st.blockIndex >= st.totalBlocks - 1;
    if (Number.isFinite(st?.block) && Number.isFinite(st?.blocksTotal)) return st.block >= st.blocksTotal;
    try {
      const prog = await getSubjectProgress(st.subjectId);
      const total = Number(prog?.totalRachas) || 0;
      const finishedBlock = Number(st?.block ?? currentBlock ?? 0);
      return total > 0 && finishedBlock >= total;
    } catch {
      return false;
    }
  }

  // Responder/avanzar
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async function onResponder(answerGiven: any) {
    if (!state?.questionId || advancingRef.current) return;
    advancingRef.current = true;
    try {
      const elapsed = Math.max(0, Date.now() - questionStartRef.current);
      const st = await answerAttemptQuestion(aId, {
        questionId: state.questionId,
        answerGiven: answerGiven ?? "",
        timeMs: elapsed,
      });

      // si termina la racha
      if (st.status !== "IN_PROGRESS") {
        // limpia timer de la última pregunta
        if (state?.questionId) clearQuestionStart(aId, state.questionId);

        sessionStorage.removeItem("EXAM_ATTEMPT_ID");
        const isFinal = await isFinalBlock(st, state.block);

        if (isFinal) {
          nav(`/rachafinal/${st.subjectId}`, { replace: true });
        } else {
          try {
            await startIntermission(st.subjectId, state.block);
          } catch (e) {
            console.warn(e);
          }
          nav(`/intermission/${st.subjectId}`, { replace: true });
        }
        return;
      }

      // Aún hay preguntas → avanzar normal
      setState(st);

      // limpia timer de la pregunta que acabas de responder
      if (state?.questionId) clearQuestionStart(aId, state.questionId);

      // mapear y LIMPIAR hash de la nueva pregunta
      const mapped0 = st.question ? mapQuestionBE(st.question) : null;
      const mapped = mapped0 ? deepStripHash(mapped0) : null;
      setQFE(mapped);

      setRespuestaActual(null);
      setPuedeContinuar(false);

      // inicia/rehidrata timer de la NUEVA pregunta
      if (st.questionId) {
        const startTs = ensureQuestionStart(aId, st.questionId);
        questionStartRef.current = startTs;
        setRemaining(computeRemainingFrom(startTs, LIMIT_SEC));
      }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (e: any) {
      console.error(e?.response?.data || e);
      alert(
        e?.response?.data?.message?.[0] ||
          e?.response?.data?.message ||
          "No se pudo enviar la respuesta. Intenta de nuevo."
      );
    } finally {
      advancingRef.current = false;
    }
  }

  if (loading)
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] text-white p-6">
        Cargando…
      </div>
    );
  if (!qFE || !state)
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] text-white p-6">
        No hay pregunta actual.
      </div>
    );

  const mm = String(Math.floor(remaining / 60)).padStart(2, "0");
  const ss = String(remaining % 60).padStart(2, "0");

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] text-white p-6">
      {/* HEADER STICKY: barra + contador + “Pregunta x / y” */}
      <header
        className="
          sticky top-[env(safe-area-inset-top)] z-50
          w-full bg-transparent
          
        "
      >
        <div className="max-w-5xl mx-auto px-4 py-2">
          <div className="flex items-center gap-3">
            <div className="flex-1 h-8">
              <PreguntaTimerBar
                key={`timer-${state.currentIndex}-${state.questionId ?? ""}`}
                totalSec={LIMIT_SEC}
                remainingSec={remaining}
                questionKey={state.currentIndex}
                className="w-full h-full"
              />
            </div>

            {/* Cronómetro: que no se corte ni baje de línea */}
            <div className="ml-auto shrink-0 whitespace-nowrap font-mono text-white/90 z-[60]">
              {mm}:{ss}
            </div>
          </div>

          <div className="mt-1 text-center text-white/80 text-sm">
            Pregunta <span className="font-semibold">{state.currentIndex + 1}</span> / {state.total}
          </div>
        </div>
      </header>

      {/* Spacer SOLO en móvil para que el contenido no quede debajo del header */}
      <div className="h-[56px] md:hidden" />

      {/* Contenido de la pregunta */}
      <div className="mx-auto px-4">

          {Plantilla ? (
            <Plantilla
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              {...(qFE as any)}
              onChange={setRespuestaActual}
              onValidityChange={setPuedeContinuar}
            />
          ) : (
            <p className="text-white text-center">Cargando pregunta…</p>
          )}

          <div className="flex justify-center mt-8 mb-8">
            <button
              onClick={() => onResponder(respuestaActual)}
              disabled={!puedeContinuar}
              className={`mx-auto block px-8 py-3 rounded-full shadow-lg transition-all transform font-bold text-lg ${
                puedeContinuar
                  ? "bg-green-500 hover:bg-green-600 text-white hover:scale-105"
                  : "bg-gray-600 text-gray-400 cursor-not-allowed"
              }`}
            >
              {state.currentIndex < state.total - 1 ? "Continuar" : "Finalizar Racha"}
            </button>
          </div>
        </div>
      </div>
  );
}
