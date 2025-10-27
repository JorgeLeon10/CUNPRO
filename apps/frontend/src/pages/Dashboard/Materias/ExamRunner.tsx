// RUTA: apps/frontend/src/pages/Dashboard/Materias/ExamRunner.tsx
import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import {
  getAttemptState,
  answerAttemptQuestion,
  getSubjectProgress,
} from "@/services/attemptsService";
import { mapQuestionBE } from "@/services/questionMappers";
import { useExamLock } from "@/hooks/useExamLock";
import type { PreguntaConfig, TipoPreguntaFE } from "@/services/semestres.config";
import PreguntaTimerBar from "../Materias/Preguntas/PreguntaTimerBar";
import { TEMPLATE_COMPONENTS, type UiTemplate } from "../Materias/Preguntas/templates.registry";
import { startIntermission } from "@/services/intermissionsService";
import { useBackTrap } from "@/hooks/useBackTrap";
import { usePersistentQuestionTimer } from "@/hooks/usePersistentQuestionTimer";

const LIMIT_SEC = 180;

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
  const attemptIdStr = attemptId ?? String(aId);
  const [subjectName, setSubjectName] = useState<string>("");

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
  const advancingRef = useRef(false);

  useExamLock(true, aId);
  useBackTrap(true, "exam");

  // Hook persistente de tiempo (rehidrata en F5 y cambia al cambiar questionId)
  const qIdForTimer = state?.questionId ?? null; // clave segura mientras carga
  const { remaining, clearFor, isRehydrated } = usePersistentQuestionTimer(aId, qIdForTimer, LIMIT_SEC, 1000);


  useEffect(() => {
  // lee lo que guardamos en MateriaView
  const n = sessionStorage.getItem("CURRENT_SUBJECT_NAME") || "";
  const c = sessionStorage.getItem("CURRENT_SUBJECT_CODE") || "";
  const composed = c ? `${n} (${c})` : n;

  if (composed.trim()) {
    setSubjectName(composed.trim());
    return;
  }

  // fallback ultra defensivo (casi nunca va a correr)
  (async () => {
    if (!state?.subjectId) return;
    try {
      // si más adelante tienes apiGetSubjectById:
      // const subj = await apiGetSubjectById(state.subjectId);
      // setSubjectName(`${subj.name}${subj.code ? ` (${subj.code})` : ""}`);
    } catch (err) {
      console.warn("No pude obtener info de la materia", err);
    }
  })();
}, [state?.subjectId]);



   useEffect(() => {
    // Intentamos recuperar el nombre guardado en MateriaView
    const n = sessionStorage.getItem("CURRENT_SUBJECT_NAME") || "";
    const c = sessionStorage.getItem("CURRENT_SUBJECT_CODE") || "";
    // Ejemplo visual: "Administración de Empresas (AED04)"
    const composed = c ? `${n} (${c})` : n;
    setSubjectName(composed.trim());
  }, []);
  // ===== helper: normalizar respuesta a IDs usando __meta del mapper =====
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeAnswer(q: any | null, raw: any) {
  if (!q) return raw;

  // MULTIPLE CHOICE → el backend espera TEXTO (no id)
  if (q.tipo === "multiple" || q.__meta?.kind === "MULTIPLE_CHOICE") {
    if (typeof raw === "string") {
      // Si alguna plantilla mandó un id local tipo "opt-2-<texto>", recupera texto
      const text = raw.startsWith("opt-") ? raw.replace(/^opt-\d+-/, "") : raw;
      return text;
    }
    return raw;
  }

  // CASE STUDY → por defecto preferimos TEXTO.
  // Si alguna plantilla envía 'id' crudo y el mapper trae idToLabel, mapeamos id→texto.
  if (q.tipo === "caso" || q.__meta?.kind === "CASE_STUDY") {
    if (q.__meta?.idToLabel) {
      if (Array.isArray(raw)) return raw.map((v) => q.__meta.idToLabel[v] ?? v);
      if (typeof raw === "string") return q.__meta.idToLabel[raw] ?? raw;
    }
    return raw; // si no hay mapa, deja tal cual (texto o id)
  }

  // INTERACTIVE: FILL_IN_BLANKS → mantener mapeo texto→id (array)
  if (q.tipo === "interactiva" && q.__meta?.variant === "FILL_IN_BLANKS") {
    if (Array.isArray(raw) && q.__meta?.labelToId) {
      return raw.map((t) => q.__meta.labelToId[t] ?? t);
    }
    return raw;
  }

  // INTERACTIVE: ORDERING / ELIMINATION → mantener mapeo texto→id
  if (q.tipo === "interactiva" && q.__meta?.labelToId) {
    if (Array.isArray(raw)) {
      return raw.map((t) => q.__meta.labelToId[t] ?? t);
    }
    if (typeof raw === "string") {
      return q.__meta.labelToId[raw] ?? raw;
    }
  }

  return raw;
}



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
          nav(isFinal ? `/rachafinal/${st.subjectId}` : `/intermission/${st.subjectId}`, {
            replace: true,
          });
          return;
        }

        setState(st);
        // ✅ PASAR attemptIdStr al mapper (error ts2554 resuelto)
        const mapped0 = st.question ? mapQuestionBE(st.question, attemptIdStr) : null;
        const mapped = mapped0 ? deepStripHash(mapped0) : null;
        setQFE(mapped);
        setRespuestaActual(null);
        setPuedeContinuar(false);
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
  }, [aId, nav, attemptIdStr]);

  // Autoadelantar si se agota el tiempo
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
    if (Number.isFinite(st?.blockIndex) && Number.isFinite(st?.totalBlocks))
      return st.blockIndex >= st.totalBlocks - 1;
    if (Number.isFinite(st?.block) && Number.isFinite(st?.blocksTotal))
      return st.block >= st.blocksTotal;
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
      const elapsed = Math.max(0, (LIMIT_SEC - remaining) * 1000);

      // ✅ Normalizamos respuesta a IDs antes de enviar al backend
      const finalAnswer = normalizeAnswer(qFE, answerGiven);

      const st = await answerAttemptQuestion(aId, {
        questionId: state.questionId,
        answerGiven: finalAnswer ?? "",
        timeMs: elapsed,
      });

      if (st.status !== "IN_PROGRESS") {
        clearFor();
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

      setState(st);
      clearFor();

      // ✅ PASAR attemptIdStr al mapper (segunda vez)
      const mapped0 = st.question ? mapQuestionBE(st.question, attemptIdStr) : null;
      const mapped = mapped0 ? deepStripHash(mapped0) : null;
      setQFE(mapped);

      setRespuestaActual(null);
      setPuedeContinuar(false);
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

  // Bloqueo de primer render visible hasta tener:
  // - loading false
  // - questionId real
  // - timer rehidratado (isRehydrated)
  if (loading || !state?.questionId || !isRehydrated) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] text-white p-6">
        Cargando…
      </div>
    );
  }

  const mm = String(Math.floor(remaining / 60)).padStart(2, "0");
  const ss = String(remaining % 60).padStart(2, "0");

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] text-white p-4 md:p-6">
    {/* HEADER barra + contador + “Pregunta x / y” */}
<header>
  <div className="max-w-5xl mx-auto px-4 py-2">
    {/* Línea superior sutil: materia + racha */}
    <div className="flex justify-between items-center text-[11px] text-white/60 mb-1">
      <div className="truncate">
        {subjectName && (
          <span className="italic tracking-wide">
            {subjectName}
          </span>
        )}
      </div>
      {state?.block && (
        <div className="flex items-center gap-1">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-green-400 shadow-[0_0_6px_rgba(74,222,128,0.8)]" />
          <span className="uppercase tracking-widest font-medium">
            Racha {state.block}
          </span>
        </div>
      )}
    </div>

    {/* Barra + contador */}
    <div className="flex items-center gap-3">
      <div className="flex-1 h-[70px] md:h-[60px]">
        <PreguntaTimerBar
          totalSec={LIMIT_SEC}
          remainingSec={remaining}
          questionKey={state.questionId ?? state.currentIndex}
          className="w-full h-full"
        />
      </div>

      {/* Cronómetro numérico */}
      <div className="ml-auto shrink-0 whitespace-nowrap font-mono text-white/90 z-[60] text-lg md:text-xl font-semibold">
        {mm}:{ss}
      </div>
    </div>

    {/* Texto pregunta */}
    <div className="mt-1 text-center text-white/80 text-sm">
      Pregunta <span className="font-semibold">{state.currentIndex + 1}</span> / {state.total}
    </div>
  </div>
</header>


      {/* CONTENIDO PREGUNTA */}
      <div className="max-w-7xl mx-auto px-2 md:px-4 pt-6">
        {(() => {
          const P = Plantilla;
          return P && qFE ? (
            <P
              key={state.questionId}
              questionKey={state.questionId}
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              {...(qFE as any)}
              onChange={setRespuestaActual}
              onValidityChange={setPuedeContinuar}
            />
          ) : (
            <p className="text-white text-center">Cargando pregunta…</p>
          );
        })()}

        {/* BOTÓN CONTINUAR */}
        <div className="flex justify-center mt-8 mb-16">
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