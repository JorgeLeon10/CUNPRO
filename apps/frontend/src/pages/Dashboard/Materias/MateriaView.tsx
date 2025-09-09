// src/pages/Dashboard/Materias/MateriaView.tsx
import React, { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import ContenedorPreguntas from "./ContenedorPreguntas";
import Bienvenida from "./Bienvenida";
import {
  getMateriaConfig,
  type MateriaConfig,
} from "../../../services/semestres.config";
import RachaIntermedia from "./Rachas/Rachaintermedia";
import RachaFinal from "./Rachas/Rachafinal";
import {
  TODOS_LOS_MINIJUEGOS,
  type TipoMinijuego,
} from "./Minijuegos/minijuego.registry";
import {
  RestTimerProvider,
  useRestTimer,
} from "@/pages/Dashboard/Materias/TimerGlobal/RestTimerContext";

const DURACION_DESCANSO = 5 * 60; // 5 minutos

function MateriaViewInner() {
  const { idMateria } = useParams();
  const navigate = useNavigate();

  const [materia, setMateria] = useState<MateriaConfig | null>(null);
  const [rachaActualIndex, setRachaActualIndex] = useState(0);
  const [fase, setFase] = useState<
    | "cargando"
    | "bienvenida"
    | "en-racha"
    | "fin-racha"
    | "fin-materia"
    | "error"
  >("cargando");

  const [juegosDisponibles, setJuegosDisponibles] =
    useState<TipoMinijuego[]>(TODOS_LOS_MINIJUEGOS);
  const [juegoDeEstaRacha, setJuegoDeEstaRacha] =
    useState<TipoMinijuego | null>(null);

  const { start, reset } = useRestTimer();

  useEffect(() => {
    if (!idMateria) {
      setFase("error");
      return;
    }
    const data = getMateriaConfig(idMateria);
    if (!data) {
      setFase("error");
      return;
    }
    setMateria(data);
    setFase("bienvenida");
  }, [idMateria]);

  const handleRachaCompleta = useCallback(() => {
    if (!materia) return;
    if (rachaActualIndex < materia.rachas.length - 1) {
      const pool = juegosDisponibles.length
        ? juegosDisponibles
        : TODOS_LOS_MINIJUEGOS;
      const idx = Math.floor(Math.random() * pool.length);
      const juego = pool[idx];
      setJuegosDisponibles(pool.filter((j) => j !== juego));
      setJuegoDeEstaRacha(juego);
      setFase("fin-racha"); // ← aquí solo cambiamos fase
    } else {
      setFase("fin-materia");
    }
  }, [materia, rachaActualIndex, juegosDisponibles]);

  // Arranca / limpia el contador SOLO por efecto de la fase
  useEffect(() => {
    if (fase === "fin-racha") {
      start(DURACION_DESCANSO, {
        warnAt: 10,
        onExpire: () => handleSiguienteRacha(),
      });
    } else {
      reset();
    }
  }, [fase, start, reset]);

  const handleSiguienteRacha = useCallback(() => {
    setRachaActualIndex((prev) => prev + 1);
    setFase("en-racha");
  }, []);

  const skipDescanso = useCallback(() => {
    reset();
    handleSiguienteRacha();
  }, [reset, handleSiguienteRacha]);

  if (fase === "cargando")
    return <div className="text-white text-center">Cargando materia...</div>;
  if (fase === "error" || !materia)
    return (
      <div className="text-white text-center">
        Error: Materia no encontrada.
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

// Export por defecto: SOLO envuelve con el Provider
export default function MateriaView() {
  return (
    <RestTimerProvider>
      <div className="min-h-screen bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] text-white p-6 flex flex-col">
        <MateriaViewInner />
      </div>
    </RestTimerProvider>
  );
}
