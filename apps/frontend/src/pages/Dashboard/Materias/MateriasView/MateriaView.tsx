// src/pages/Dashboard/Materias/MateriaView.tsx
import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";

import ContenedorPreguntas from "../ContenedorPreguntas";
import Bienvenida from "../Bienvenida";
import RachaIntermedia from "../Rachas/Rachaintermedia";
import RachaFinal from "../Rachas/Rachafinal";

import {
  TODOS_LOS_MINIJUEGOS,
  type TipoMinijuego,
} from "../Minijuegos/minijuego.registry";

import {
  RestTimerProvider,
  useRestTimer,
} from "@/pages/Dashboard/Materias/TimerGlobal/RestTimerContext";

import { useMateriaFromQuestions } from "../../../../services/useMateriaFromQuestions";
import {
  getMateriaConfig,
  type MateriaConfig,
} from "../../../../services/semestres.config";

const DURACION_DESCANSO = 5 * 60; // 5 minutos
const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

function MateriaViewInner() {
  const { idMateria } = useParams(); // puede ser numérico o un "code" si usas mock
  const navigate = useNavigate();

  const [rachaActualIndex, setRachaActualIndex] = useState(0);
  const [fase, setFase] = useState<
    "cargando" | "bienvenida" | "en-racha" | "fin-racha" | "fin-materia" | "error"
  >("cargando");

  // Minijuegos (solo lista disponible; no guardamos el elegido para evitar warning)
  const [juegosDisponibles, setJuegosDisponibles] =
    useState<TipoMinijuego[]>(TODOS_LOS_MINIJUEGOS);

  const { start, reset } = useRestTimer();

  // ===== CARGA DE MATERIA =====
  const numericId =
    idMateria && !Number.isNaN(Number(idMateria)) ? Number(idMateria) : undefined;

  const { materia: materiaBE, estado: estadoBE } = useMateriaFromQuestions(
    !USE_MOCK ? numericId : undefined
  );

  const [materiaMock, setMateriaMock] = useState<MateriaConfig | null>(null);
  const materia: MateriaConfig | null = USE_MOCK ? materiaMock : materiaBE;

  // Efecto: modo MOCK
  useEffect(() => {
    if (!USE_MOCK) return;

    if (!idMateria) {
      setFase("error");
      return;
    }
    const m = getMateriaConfig(idMateria);
    if (m) {
      setMateriaMock(m);
      setFase("bienvenida");
    } else {
      setFase("error");
    }
  }, [USE_MOCK, idMateria]);

  // Efecto: modo BACKEND
  useEffect(() => {
    if (USE_MOCK) return;

    if (!numericId) {
      setFase("error");
      return;
    }
    if (estadoBE === "cargando") setFase("cargando");
    if (estadoBE === "ok") setFase("bienvenida");
    if (estadoBE === "error") setFase("error");
  }, [USE_MOCK, numericId, estadoBE]);

  // ===== LÓGICA RACHAS / TIMER =====
  const handleSiguienteRacha = useCallback(() => {
    setRachaActualIndex((prev) => prev + 1);
    setFase("en-racha");
  }, []);

  const handleRachaCompleta = useCallback(() => {
    if (!materia) return;

    if (rachaActualIndex < materia.rachas.length - 1) {
      const pool = juegosDisponibles.length ? juegosDisponibles : TODOS_LOS_MINIJUEGOS;
      const idx = Math.floor(Math.random() * pool.length);
      const juego = pool[idx];
      setJuegosDisponibles(pool.filter((j) => j !== juego));
      setFase("fin-racha");
    } else {
      setFase("fin-materia");
    }
  }, [materia, rachaActualIndex, juegosDisponibles]);

  // Timer gobernado por fase (añadimos handleSiguienteRacha en deps)
  useEffect(() => {
    if (fase === "fin-racha") {
      start(DURACION_DESCANSO, {
        warnAt: 10,
        onExpire: () => handleSiguienteRacha(),
      });
    } else {
      reset();
    }
  }, [fase, start, reset, handleSiguienteRacha]);

  // ===== RENDER =====
  if (fase === "cargando")
    return <div className="text-white text-center">Cargando materia...</div>;

  if (fase === "error" || !materia)
    return (
      <div className="text-white text-center">
        Error: Materia no encontrada o id inválido.
      </div>
    );

  const rachaActual = materia.rachas[rachaActualIndex];

  switch (fase) {
    case "bienvenida":
      return (
        <Bienvenida
          materiaId={idMateria}
          onContinue={() => setFase("en-racha")}
          onBack={() => navigate(-1)}
        />
      );

    case "en-racha":
      return (
        <ContenedorPreguntas
          key={rachaActual.id}
          preguntas={rachaActual.preguntas}
          onRachaCompleta={handleRachaCompleta}
        />
      );

    case "fin-racha":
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
