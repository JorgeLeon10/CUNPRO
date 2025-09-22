// apps/frontend/src/pages/Dashboard/Materias/MateriaView.tsx
import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import type { QuestionBE } from "@/types/backend";
import type { UiTemplate } from "../Materias/Preguntas/templates.registry";

// UI (solo usamos Bienvenida y pantallas auxiliares)
import Bienvenida from "./Bienvenida";
import RachaIntermedia from "./Rachas/Rachaintermedia";
import RachaFinal from "./Rachas/Rachafinal";

// Timer global (se mantiene por si usas el descanso entre rachas vacías)
import {
  RestTimerProvider,
  useRestTimer,
} from "@/pages/Dashboard/Materias/TimerGlobal/RestTimerContext";

// Datos desde backend
import { apiGetBlocks, apiGetQuestions } from "@/services/questionService";
import { startAttempt } from "@/services/attemptsService"; 
import { mapQuestionBE } from "@/services/questionMappers";
import type { PreguntaConfig } from "@/services/semestres.config";

const DURACION_DESCANSO = 5 * 60; // 5 minutos

type FaseVista = "bienvenida" | "fin-racha" | "fin-materia" | "racha-vacia";
type Racha = { id: number; preguntas: PreguntaConfig[] };
type MateriaUI = { nombre?: string; uiTemplate?: UiTemplate; rachas: Racha[] };

function MateriaViewInner() {
  const { idMateria } = useParams<{ idMateria: string }>();
  const navigate = useNavigate();
  const location = useLocation() as { state?: { afterAttempt?: boolean; finishedBlock?: number } };

  const [fase, setFase] = useState<FaseVista>("bienvenida");
  const [rachaActualIndex, setRachaActualIndex] = useState(0);

  const { start: startTimer, reset: resetTimer } = useRestTimer();

  // ======== CARGA DESDE BACKEND ========
  const [estado, setEstado] = useState<"cargando" | "ok" | "error">("cargando");
  const [materia, setMateria] = useState<MateriaUI | null>(null);
  const [error, setError] = useState<string | null>(null);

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

          const blocks = await apiGetBlocks(subjectId);
          console.debug("[blocks desde BE]", blocks);

          let subjectName: string | undefined;
          let uiTemplate: UiTemplate | undefined;

          const rachasCrudas: Racha[] = await Promise.all(
            blocks.map(async (b) => {
              const data = await apiGetQuestions(subjectId, b);
              if (!subjectName && data?.subject?.name) subjectName = data.subject.name;
              if (!uiTemplate && data?.subject?.uiTemplate)
                uiTemplate = data.subject.uiTemplate as UiTemplate;

              const raw = Array.isArray(data?.items)
                ? (data.items as unknown as QuestionBE[])
                : [];
              const preguntas: PreguntaConfig[] = raw.map(mapQuestionBE).filter(Boolean);
              return { id: b, preguntas };
            }),
          );

          const rachas = rachasCrudas.filter(
            (r) => Array.isArray(r.preguntas) && r.preguntas.length > 0,
          );

          setMateria({ nombre: subjectName, uiTemplate, rachas });
          setEstado("ok");

          // comportamiento por defecto
          setFase("bienvenida");
          setRachaActualIndex(0);

          // 👇 si venimos de una racha recién terminada, abrir RachaIntermedia
          if (location?.state?.afterAttempt) {
            const finishedBlock = location.state.finishedBlock;
            const idx = rachas.findIndex(r => Number(r.id) === Number(finishedBlock));
            if (idx >= 0) {
            // ¿era la última racha?
            const esUltima = idx >= rachas.length - 1;

            if (esUltima) {
              // Ir directo a la pantalla final
              setFase("fin-materia");
            } else {
              // Mostrar zona de descanso entre rachas
              setRachaActualIndex(idx);
              setFase("fin-racha");
            }
          }

            // limpiar el state para no repetir al refrescar
            navigate(".", { replace: true, state: null });
          }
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

  // ======== INICIAR RACHA → IR A /exam/:attemptId ========
  const startRachaByIndex = useCallback(
    async (index: number) => {
      if (!materia || !subjectId) return;
      const racha = materia.rachas[index];
      if (!racha) return;

      try {
        const res = await startAttempt(Number(subjectId), Number(racha.id));
        // startAttempt ya guarda EXAM_ATTEMPT_ID en sessionStorage
        navigate(`/exam/${res.attemptId}`, { replace: true });
      } catch (err) {
        console.error("No se pudo iniciar la racha:", err);
        setError(
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (err as any)?.response?.data?.message ||
            (err as Error).message ||
            "No se pudo iniciar la racha. Intenta de nuevo.",
        );
        setEstado("error");
      }
    },
    [materia, subjectId, navigate],
  );

  const handleSiguienteRacha = useCallback(() => {
    if (!materia) return;
    const next = rachaActualIndex + 1;
    setRachaActualIndex(next);

    if (next < materia.rachas.length) {
      // si la siguiente tiene preguntas, arrancamos; si no, mostramos racha-vacia
      const hasQs =
        materia.rachas[next]?.preguntas?.length &&
        materia.rachas[next].preguntas.length > 0;
      if (hasQs) startRachaByIndex(next);
      else setFase("racha-vacia");
    } else {
      setFase("fin-materia");
    }
  }, [materia, rachaActualIndex, startRachaByIndex]);

  // Timer de descanso para racha-vacia (lo mantenemos por si usas esta pantalla)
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
        <button onClick={() => navigate(-1)} className="mt-4 px-4 py-2 bg-blue-500 rounded">
          Volver
        </button>
      </div>
    );
  }

  const rachaActual = materia.rachas[rachaActualIndex];
  const hayPregs =
    rachaActual && Array.isArray(rachaActual.preguntas) && rachaActual.preguntas.length > 0;

  switch (fase) {
    case "bienvenida":
      return (
        <Bienvenida
          materiaId={materia.nombre || `Materia ${idMateria}`}
          onContinue={() => {
            // en lugar de entrar en el contenedor local, arrancamos /exam/:attemptId
            if (hayPregs) startRachaByIndex(rachaActualIndex);
            else setFase("racha-vacia");
          }}
          onBack={() => navigate(-1)}
        />
      );

    case "racha-vacia":
      return (
        <div className="min-h-[60vh] flex flex-col items-center justify-center text-white">
          <h2 className="text-2xl font-bold mb-2">Esta racha no tiene preguntas</h2>
          <p className="text-white/80 mb-6">Puedes continuar con la siguiente racha o volver.</p>
          <div className="flex gap-3">
            <button
              onClick={handleSiguienteRacha}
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

    case "fin-racha":
      // esta pantalla solo se usa si vuelves aquí entre rachas (por ahora el examen termina en resultados)
      return (
        <RachaIntermedia
          rachaActual={rachaActualIndex + 1}
          totalRachas={materia.rachas.length}
          onContinuar={handleSiguienteRacha}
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
