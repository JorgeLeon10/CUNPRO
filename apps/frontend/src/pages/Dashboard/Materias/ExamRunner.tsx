// apps/frontend/src/Dashboard/ExamRunner.tsx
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

/* ===================== Helpers para limpiar el hash globalmente ===================== */
// Quita " • ab12cd" al final, si existe
const HASH_RE = /\s*•\s*[a-f0-9]{6}$/i;
const stripHash = (s?: string) =>
  typeof s === "string" ? s.replace(HASH_RE, "") : s;

/** Limpia recursivamente cualquier string dentro del objeto recibido */
function deepStripHash<T>(value: T): T {
  if (typeof value === "string") {
    return stripHash(value) as unknown as T;
  }
  if (Array.isArray(value)) {
    return value.map((v) => deepStripHash(v)) as unknown as T;
  }
  if (value && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    const out: Record<string, unknown> = {};
    for (const k of Object.keys(obj)) out[k] = deepStripHash(obj[k]);
    return out as unknown as T;
  }
  return value;
}
/* ================================================================================ */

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

  // ⬇️ Activa el guard moderno
  useBackTrap(true, "exam");

  // useEffect inicial: cuando entras al runner y el attempt ya viene cerrado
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
          if (isFinal) {
            nav(`/rachafinal/${st.subjectId}`, { replace: true });
          } else {
            nav(`/intermission/${st.subjectId}`, { replace: true });
          }
          return;
        }

        setState(st);

        // mapear y LIMPIAR el hash en todo el objeto de pregunta
        const mapped0 = st.question ? mapQuestionBE(st.question) : null;
        const mapped = mapped0 ? deepStripHash(mapped0) : null;
        setQFE(mapped);

        questionStartRef.current = Date.now();
        setRemaining(LIMIT_SEC);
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

  useEffect(() => {
    if (!state?.questionId) return;
    const id = setInterval(() => setRemaining((s) => (s <= 1 ? 0 : s - 1)), 1000);
    return () => clearInterval(id);
  }, [state?.questionId]);

  useEffect(() => {
    if (remaining === 0) {
      void onResponder("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining]);

  const Plantilla = useMemo(() => {
    if (!qFE) return null;
    const ui: UiTemplate = (state?.uiTemplate ?? "P1") as UiTemplate;
    const pack = TEMPLATE_COMPONENTS[ui];
    const tipo = qFE.tipo as TipoPreguntaFE;
    return pack?.[tipo] ?? null;
  }, [qFE, state?.uiTemplate]);

  // --- Helper asíncrono: decide si ya es la ÚLTIMA racha ---
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async function isFinalBlock(st: any, currentBlock?: number): Promise<boolean> {
    if (st?.isFinal === true || st?.isLastBlock === true || st?.hasNextBlock === false) return true;

    if (Number.isFinite(st?.blockIndex) && Number.isFinite(st?.totalBlocks)) {
      return st.blockIndex >= st.totalBlocks - 1; // 0-based
    }
    if (Number.isFinite(st?.block) && Number.isFinite(st?.blocksTotal)) {
      return st.block >= st.blocksTotal; // 1-based
    }

    try {
      const prog = await getSubjectProgress(st.subjectId);
      const total = Number(prog?.totalRachas) || 0;
      const finishedBlock = Number(st?.block ?? currentBlock ?? 0);
      return total > 0 && finishedBlock >= total;
    } catch {
      return false;
    }
  }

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

      if (st.status !== "IN_PROGRESS") {
        // === FIN DE LA RACHA ===
        sessionStorage.removeItem("EXAM_ATTEMPT_ID");

        const isFinal = await isFinalBlock(st, state.block);

        if (isFinal) {
          // 👉 Última racha: ir directo a Racha Final
          nav(`/rachafinal/${st.subjectId}`, { replace: true });
        } else {
          // 👉 Intermedia entre rachas (sin +1)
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

      // mapear y LIMPIAR el hash en todo el objeto de pregunta
      const mapped0 = st.question ? mapQuestionBE(st.question) : null;
      const mapped = mapped0 ? deepStripHash(mapped0) : null;
      setQFE(mapped);

      setRespuestaActual(null);
      setPuedeContinuar(false);
      questionStartRef.current = Date.now();
      setRemaining(LIMIT_SEC);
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
      <div className="w-full overflow-hidden">
        <div className="max-w-5xl mx-auto mt-2 mb-4 px-4">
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
            <div className="w-[64px] text-right font-mono text-white/90">
              {mm}:{ss}
            </div>
          </div>
          <div className="mt-1 text-center text-white/80 text-sm">
            Pregunta <span className="font-semibold">{state.currentIndex + 1}</span> / {state.total}
          </div>
        </div>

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
    </div>
  );
}
