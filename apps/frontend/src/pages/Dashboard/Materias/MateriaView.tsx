// apps/frontend/src/pages/Dashboard/Materias/MateriaView.tsx
import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import type { QuestionBE } from "@/types/backend";

// UI
import ContenedorPreguntas from "./ContenedorPreguntas";
import Bienvenida from "./Bienvenida";
import RachaIntermedia from "./Rachas/Rachaintermedia";
import RachaFinal from "./Rachas/Rachafinal";

// Timer global
import {
  RestTimerProvider,
  useRestTimer,
} from "@/pages/Dashboard/Materias/TimerGlobal/RestTimerContext";

// Datos desde backend
import {
  apiGetBlocks,
  apiGetQuestions,
  apiStartAttempt,
  apiSubmitAttempt,
} from "@/services/questionService";
import { mapQuestionBE } from "@/services/mappers";
import type { PreguntaConfig } from "@/services/semestres.config";
import type { SubmitItem, SubmitAttemptRes } from "@/types/attempts";

const DURACION_DESCANSO = 5 * 60; // 5 minutos

type FaseVista =
  | "bienvenida"
  | "en-racha"
  | "fin-racha"
  | "fin-materia"
  | "racha-vacia";
type Racha = { id: number; preguntas: PreguntaConfig[] };
type MateriaUI = { nombre?: string; rachas: Racha[] };

function MateriaViewInner() {
  const { idMateria } = useParams<{ idMateria: string }>();
  const navigate = useNavigate();

  const [fase, setFase] = useState<FaseVista>("bienvenida");
  const [rachaActualIndex, setRachaActualIndex] = useState(0);

  const { start: startTimer, reset: resetTimer } = useRestTimer();

  // ======== CARGA DESDE BACKEND ========
  const [estado, setEstado] = useState<"cargando" | "ok" | "error">("cargando");
  const [materia, setMateria] = useState<MateriaUI | null>(null);
  const [error, setError] = useState<string | null>(null);

  // attemptId por bloque (racha)
  const [attemptIds, setAttemptIds] = useState<Record<number, number>>({});

  // resultado de la racha actual (para mostrar en la pausa)
  const [rachaResult, setRachaResult] = useState<SubmitAttemptRes | null>(null);

  const subjectId =
    idMateria && !isNaN(Number(idMateria)) ? Number(idMateria) : undefined;

  useEffect(() => {
    const fetchAll = async () => {
      if (!subjectId) {
        setEstado("error");
        setError("ID de materia inválido.");
        return;
      }
      try {
        setEstado("cargando");

        const blocks = await apiGetBlocks(subjectId); // p. ej. [1,2,3,4]
        let subjectName: string | undefined;

        const rachasCrudas: Racha[] = await Promise.all(
          blocks.map(async (b) => {
            const data = await apiGetQuestions(subjectId, b); // { subject, block, items }
            if (!subjectName && data?.subject?.name)
              subjectName = data.subject.name;

            const raw = Array.isArray(data?.items)
              ? (data.items as unknown as QuestionBE[])
              : [];
            const preguntas: PreguntaConfig[] = raw
              .map(mapQuestionBE)
              .filter(Boolean);
            return { id: b, preguntas };
          })
        );

        // filtra rachas sin preguntas para no romper la UI
        const rachas = rachasCrudas.filter(
          (r) => Array.isArray(r.preguntas) && r.preguntas.length > 0
        );

        setMateria({ nombre: subjectName, rachas });
        setEstado("ok");
        setFase("bienvenida");
        setRachaActualIndex(0);
        setAttemptIds({}); // reset por si se recarga
        setRachaResult(null);
      } catch (e: unknown) {
        const msg =
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (e as any)?.response?.data?.message ||
          (e as Error)?.message ||
          "Error cargando preguntas.";
        setEstado("error");
        setError(msg);
      }
    };
    fetchAll();
  }, [subjectId]);

  // ======== LÓGICA DE INTENTOS ========
  // Al entrar en "en-racha", garantiza que exista un attempt para ese bloque
  useEffect(() => {
    if (fase !== "en-racha" || !materia || !subjectId) return;

    const racha = materia.rachas[rachaActualIndex];
    if (!racha) return;

    const blockId = Number(racha.id);
    const sid = Number(subjectId);

    if (!Number.isFinite(sid) || !Number.isFinite(blockId)) {
      console.error("subjectId/block inválidos:", { sid, blockId, subjectId, racha });
      setError("ID de materia o bloque inválido.");
      setEstado("error");
      return;
    }

    // limpiar resultado visual al comenzar racha
    setRachaResult(null);

    if (attemptIds[blockId]) return; // ya existe

    apiStartAttempt(sid, blockId)
      .then((res) => {
        if (!res?.attemptId) throw new Error("Respuesta sin attemptId");
        setAttemptIds((prev) => ({ ...prev, [blockId]: res.attemptId }));
      })
      .catch((err) => {
        const message =
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (err as any)?.response?.data?.message ||
          (err as Error).message ||
          "No se pudo iniciar la racha. Intenta nuevamente.";
        console.error("Error al crear intento:", err?.response?.data || err);
        setError(message);
        setEstado("error");
      });
  }, [fase, materia, rachaActualIndex, subjectId, attemptIds]);

  // Envío de respuestas de la racha
  const handleSubmitRacha = useCallback(
    async (items: SubmitItem[]) => {
      if (!materia) return;
      const racha = materia.rachas[rachaActualIndex];
      if (!racha) return;

      const attemptId = attemptIds[racha.id];
      if (!attemptId) return;

      try {
        const res = await apiSubmitAttempt(attemptId, items);
        setRachaResult(res); // 👈 guardamos el detalle del submit

        // pasamos a descanso o fin de materia
        if (rachaActualIndex < materia.rachas.length - 1) setFase("fin-racha");
        else setFase("fin-materia");
      } catch (err) {
        console.error("Error enviando racha:", err);
        setError("No se pudo enviar la racha. Intenta nuevamente.");
        setEstado("error");
      }
    },
    [materia, rachaActualIndex, attemptIds]
  );

  // ======== LÓGICA DE FLUJO ========
  const handleSiguienteRacha = useCallback(() => {
    setRachaActualIndex((prev) => prev + 1);
    setRachaResult(null);
    setFase("en-racha");
  }, []);

  const handleRachaCompleta = useCallback(() => {
    if (!materia) return;
    if (rachaActualIndex < materia.rachas.length - 1) setFase("fin-racha");
    else setFase("fin-materia");
  }, [materia, rachaActualIndex]);

  // Timer de descanso
  useEffect(() => {
    if (fase === "fin-racha")
      startTimer(DURACION_DESCANSO, { onExpire: handleSiguienteRacha });
    else resetTimer();
  }, [fase, startTimer, resetTimer, handleSiguienteRacha]);

  // ======== RENDER ========
  if (estado === "cargando") {
    return <div className="text-white text-center text-xl">Cargando materia...</div>;
  }

  if (estado === "error" || !materia) {
    return (
      <div className="text-white text-center text-xl">
        <h2>Error al Cargar</h2>
        <p className="mt-2 text-red-400">{error || "Materia no encontrada o ID inválido."}</p>
        <button
          onClick={() => navigate(-1)}
          className="mt-4 px-4 py-2 bg-blue-500 rounded"
        >
          Volver
        </button>
      </div>
    );
  }

  const rachaActual = materia.rachas[rachaActualIndex];
  const hayPregs =
    rachaActual &&
    Array.isArray(rachaActual.preguntas) &&
    rachaActual.preguntas.length > 0;

  switch (fase) {
    case "bienvenida":
      return (
        <Bienvenida
          materiaId={materia.nombre || `Materia ${idMateria}`}
          onContinue={() => setFase(hayPregs ? "en-racha" : "racha-vacia")}
          onBack={() => navigate(-1)}
        />
      );

    case "racha-vacia":
      return (
        <div className="min-h-[60vh] flex flex-col items-center justify-center text-white">
          <h2 className="text-2xl font-bold mb-2">Esta racha no tiene preguntas</h2>
          <p className="text-white/80 mb-6">
            Puedes continuar con la siguiente racha o volver.
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => {
                if (rachaActualIndex < materia.rachas.length - 1) {
                  setRachaActualIndex((i) => i + 1);
                  const next = materia.rachas[rachaActualIndex + 1];
                  setFase(next?.preguntas?.length ? "en-racha" : "racha-vacia");
                } else {
                  setFase("fin-materia");
                }
              }}
              className="px-5 py-2 rounded bg-green-500 hover:bg-green-600"
            >
              Siguiente racha
            </button>
            <button
              onClick={() => navigate(-1)}
              className="px-5 py-2 rounded bg-slate-600 hover:bg-slate-500"
            >
              Volver
            </button>
          </div>
        </div>
      );

    case "en-racha":
      if (!hayPregs)
        return (
          <div className="text-white text-center mt-10">
            No hay preguntas para esta racha.
          </div>
        );
      return (
        <ContenedorPreguntas
          key={rachaActual.id}
          preguntas={rachaActual.preguntas}
          onRachaCompleta={handleRachaCompleta} // opcional (visual)
          onSubmitRacha={handleSubmitRacha} // importante
        />
      );

    case "fin-racha":
      return (
        <RachaIntermedia
          rachaActual={rachaActualIndex + 1}
          totalRachas={materia.rachas.length}
          onContinuar={handleSiguienteRacha}
          result={rachaResult ?? undefined} // 👈 mostramos métricas de la racha
        />
      );

    case "fin-materia":
      return <RachaFinal />;

    default:
      return null;
  }
}

export default function MateriaView() {
  return (
    <RestTimerProvider>
      <div className="min-h-screen bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] text-white p-6 flex flex-col">
        <MateriaViewInner />
      </div>
    </RestTimerProvider>
  );
}
