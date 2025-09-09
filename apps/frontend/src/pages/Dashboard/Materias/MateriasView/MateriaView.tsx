// src/pages/Dashboard/Materias/MateriaView.tsx
// Importa React y los hooks `useState` y `useEffect`.
import React from "react";
import { useState, useEffect } from "react";
// Importa los hooks de React Router para obtener parámetros de la URL y navegar.
import { useParams, useNavigate } from "react-router-dom";
// Importa los componentes hijos que se renderizan en cada fase.
import ContenedorPreguntas from "../ContenedorPreguntas";
import Bienvenida from "../Bienvenida";
// Importa la función y el tipo de configuración de la materia.
import {
  getMateriaConfig,
  type MateriaConfig,
} from "../../../../services/semestres.config";
import RachaIntermedia from "./Rachaintermedia";
import RachaFinal from "./Rachafinal";
// Importa la lista de minijuegos y su tipo.
import {
  TODOS_LOS_MINIJUEGOS,
  type TipoMinijuego,
} from "../Minijuegos/minijuego.registry";

// Define el componente principal `MateriaView`.
export default function MateriaView() {
  // Obtiene el `idMateria` de los parámetros de la URL.
  const { idMateria } = useParams();
  const navigate = useNavigate();

  // Estado para la configuración de la materia cargada.
  const [materia, setMateria] = useState<MateriaConfig | null>(null);
  // Estado para rastrear el índice de la racha actual.
  const [rachaActualIndex, setRachaActualIndex] = useState(0);
  // Estado para controlar la fase actual del flujo de la materia.
  const [fase, setFase] = useState<
    | "cargando"
    | "bienvenida"
    | "en-racha"
    | "fin-racha"
    | "fin-materia"
    | "error"
  >("cargando");

  // CAMBIO 2: Añade estados para gestionar los minijuegos.
  // `juegosDisponibles`: una lista de minijuegos que aún no se han jugado.
  const [juegosDisponibles, setJuegosDisponibles] =
    useState<TipoMinijuego[]>(TODOS_LOS_MINIJUEGOS);
  // `juegoDeEstaRacha`: el minijuego seleccionado para la racha actual.
  const [juegoDeEstaRacha, setJuegoDeEstaRacha] =
    useState<TipoMinijuego | null>(null);

  // `useEffect` para cargar la configuración de la materia cuando el componente se monta o el `idMateria` cambia.
  useEffect(() => {
    if (!idMateria) {
      setFase("error");
      return;
    }
    const materiaData = getMateriaConfig(idMateria);
    if (materiaData) {
      setMateria(materiaData);
      setFase("bienvenida");
    } else {
      setFase("error");
    }
  }, [idMateria]);

  // CAMBIO 3: Lógica inteligente para seleccionar un minijuego de forma aleatoria.
  // Se ejecuta cuando el usuario completa una racha de preguntas.
  const handleRachaCompleta = () => {
    // Comprueba si hay más rachas por jugar.
    if (materia && rachaActualIndex < materia.rachas.length - 1) {
      let juegosNoJugados = [...juegosDisponibles];
      // Si todos los juegos disponibles se han jugado, reinicia la lista.
      if (juegosNoJugados.length === 0) {
        juegosNoJugados = TODOS_LOS_MINIJUEGOS;
      }

      // Elige un minijuego al azar de la lista de disponibles.
      const randomIndex = Math.floor(Math.random() * juegosNoJugados.length);
      const proximoJuego = juegosNoJugados[randomIndex];

      // Actualiza el estado para que el juego seleccionado no se repita en la siguiente racha.
      setJuegosDisponibles(juegosNoJugados.filter((j) => j !== proximoJuego));
      // Guarda el juego seleccionado para esta racha.
      setJuegoDeEstaRacha(proximoJuego);

      // Cambia la fase a la pantalla intermedia de fin de racha.
      setFase("fin-racha");
    } else {
      // Si no hay más rachas, cambia la fase a la pantalla final de la materia.
      setFase("fin-materia");
    }
  };

  // Manejador para pasar a la siguiente racha.
  const handleSiguienteRacha = () => {
    setRachaActualIndex((prev) => prev + 1);
    setFase("en-racha");
  };

  // Función que renderiza el componente adecuado según la fase actual.
  const renderContent = () => {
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
          // Muestra la pantalla de bienvenida.
          <Bienvenida
            materiaId={idMateria}
            onContinue={() => setFase("en-racha")}
            onBack={() => navigate(-1)}
          />
        );
      case "en-racha":
        return (
          // Muestra el contenedor de preguntas.
          <ContenedorPreguntas
            key={rachaActual.id}
            preguntas={rachaActual.preguntas}
            onRachaCompleta={handleRachaCompleta}
          />
        );
      case "fin-racha":
        // CAMBIO 4: Pasa el ID del minijuego seleccionado al componente `RachaIntermedia`.
        return (
          <RachaIntermedia
            rachaActual={rachaActualIndex + 1}
            totalRachas={materia.rachas.length}
            onContinuar={handleSiguienteRacha}
            minijuegoId={juegoDeEstaRacha!} // El '!' le dice a TypeScript que el valor no será null.
          />
        );
      case "fin-materia":
        return <RachaFinal />;
      default:
        return null;
    }
  };

  // Retorna el contenedor principal con el contenido renderizado dinámicamente.
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] text-white p-6 flex flex-col">
      {renderContent()}
    </div>
  );
}
