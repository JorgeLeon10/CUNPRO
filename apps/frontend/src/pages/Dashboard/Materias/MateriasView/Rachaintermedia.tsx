// src/pages/Dashboard/Materias/Preguntas/RachaIntermedia.tsx
// Importa React y el hook `useState`.
import React, { useState } from "react";
// Importa `motion` y `AnimatePresence` de Framer Motion para manejar animaciones de entrada/salida.
import { motion, AnimatePresence } from "framer-motion";
// Importa los activos visuales (logo, robot, íconos).
import Logo from "@/assets/images/LogoBlanco.svg";
//import Robot from "@/assets/images/KunJR.svg";
import kunjr from "@/assets/Rive/cunjr.riv";
import { useRive, Layout, Fit, Alignment } from "@rive-app/react-canvas";
import { FaBook, FaGraduationCap, FaLaptopCode } from "react-icons/fa";
import { MdOutlineSchool } from "react-icons/md";
import { AiFillStar } from "react-icons/ai";
// Importa el componente que renderiza los minijuegos y el tipo de dato para el ID del minijuego.
import MinijuegoContenedor from "../Minijuegos/Minijuegocontenedor";
import { type TipoMinijuego } from "../Minijuegos/minijuego.registry";

// --- Definición de Tipos ---
// Define las propiedades que el componente principal `RachaIntermedia` recibe.
type RachaProps = {
  rachaActual: number; // El número de la racha recién completada.
  totalRachas: number; // El número total de rachas en la materia.
  onContinuar: () => void; // Función para pasar a la siguiente racha.
  minijuegoId: TipoMinijuego; // El ID del minijuego a jugar.
};

// Define las propiedades para el subcomponente `ResultadosView`.
type ResultadosViewProps = {
  rachaActual: number;
  totalRachas: number;
  onJugar: () => void; // Función para cambiar a la vista de minijuego.
  onContinuar: () => void; // Función para continuar a la siguiente racha de preguntas.
};

const RIVE_STATE_MACHINE = "State Machine 1";

const RiveCharacterAnimation = ({
  src,
  stateMachine,
}: {
  src: string;
  stateMachine: string;
}) => {
  const { RiveComponent } = useRive({
    src,
    stateMachines: stateMachine,
    autoplay: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
  });

  // Asegúrate de que este div contenedor tenga un tamaño definido en el layout principal.
  // Por ejemplo, className="w-48 h-48" o lo que necesites.
  return <RiveComponent className="w-full h-full" />;
};

// --- Subcomponentes ---
// `ResultadosView` es el componente que muestra la pantalla de felicitaciones y opciones.
const ResultadosView = ({
  rachaActual,
  totalRachas,
  onJugar,
  onContinuar,
}: ResultadosViewProps) => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-16 items-center">
    {/* Imagen del robot con animación de entrada. */}
    <div className="flex justify-center md:col-span-1">
      <div className="w-88 h-88">
        <RiveCharacterAnimation src={kunjr} stateMachine={RIVE_STATE_MACHINE} />
      </div>
    </div>
    <div className="md:col-span-2 text-center md:text-left">
      {/* Título de felicitaciones con animación. */}
      <motion.h1
        className="text-4xl sm:text-5xl md:text-6xl font-bold text-white mb-3 leading-tight"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        Felicitaciones
      </motion.h1>

      {/* Párrafo de texto con información y animación. */}
      <motion.p
        className="text-lg sm:text-xl text-white/80 max-w-xl mb-4"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        Has demostrado tus habilidades, ¡vamos por más!
        <br />
        <span className="font-semibold">Tiempo total: 03:45</span>
      </motion.p>

      {/* Información del progreso de las rachas. */}
      <motion.p
        className="text-xl sm:text-2xl font-semibold text-cyan-300 mb-2"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.35 }}
      >
        Racha: {rachaActual} / {totalRachas}
      </motion.p>

      {/* Condición para mostrar el mensaje de la siguiente ronda. */}
      {rachaActual < totalRachas && (
        <motion.p
          className="text-xl sm:text-2xl font-semibold text-cyan-300 mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          Siguiente Ronda: {rachaActual + 1}
        </motion.p>
      )}

      {/* Contenedor de botones con animación. */}
      <motion.div
        className="flex flex-col sm:flex-row justify-center md:justify-start gap-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
      >
        {/* Botón para continuar a la siguiente racha de preguntas. */}
        <button
          onClick={onContinuar}
          className="bg-green-500 hover:bg-green-600 text-white px-8 py-3 rounded-md font-bold text-md shadow-md hover:scale-105 transition-all"
        >
          Continuar
        </button>

        {/* Botón para iniciar el minijuego. */}
        <button
          onClick={onJugar}
          className="border-2 border-cyan-400 text-cyan-400 hover:bg-cyan-400/10 hover:text-cyan-300 px-8 py-3 rounded-md font-bold text-md shadow-md hover:scale-105 transition-all focus:outline-none focus:ring-2 focus:ring-cyan-400/40"
        >
          Jugar Minijuego
        </button>
      </motion.div>
    </div>
  </div>
);

// --- Componente Principal ---
const RachaIntermedia = ({
  rachaActual,
  totalRachas,
  onContinuar,
  minijuegoId,
}: RachaProps) => {
  // Estado para alternar entre la vista de resultados y la del minijuego.
  const [view, setView] = useState<"results" | "minigame">("results");

  return (
    <div className="fixed inset-0 overflow-hidden bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] flex items-center justify-center text-white font-sans px-4">
      {/* Fondo decorativo con efectos de animación (`animate-pulse`, `animate-float-slow`). */}
      <div className="absolute w-[250px] h-[250px] bg-cyan-400 opacity-5 rounded-full blur-xl top-0 left-0 animate-pulse pointer-events-none z-0" />
      <div className="absolute w-[180px] h-[180px] bg-purple-500 opacity-5 rounded-full blur-md bottom-0 right-0 animate-pulse pointer-events-none z-0" />
      <FaBook className="absolute text-white/10 text-[clamp(2rem,6vw,5rem)] top-[12%] right-[22%] animate-float-slow z-0 pointer-events-none" />
      <FaGraduationCap className="absolute text-white/10 text-[clamp(1.5rem,5vw,3.5rem)] bottom-[7%] left-[30%] animate-float-slow delay-100 z-0 pointer-events-none" />
      <FaLaptopCode className="absolute text-white/10 text-[clamp(2rem,5vw,4rem)] top-[50%] left-[8%] animate-float-slow delay-200 z-0 pointer-events-none" />
      <MdOutlineSchool className="absolute text-white/10 text-[clamp(2rem,5vw,4rem)] top-[20%] right-[10%] animate-float-slow delay-300 z-0 pointer-events-none" />
      <AiFillStar className="absolute text-yellow-300/10 text-[clamp(1rem,3vw,2rem)] bottom-[25%] right-[15%] animate-ping-slow z-0 pointer-events-none" />

      {/* Contenedor principal de la tarjeta. */}
      <div className="max-w-7xl w-full relative border-2 border-cyan-400 rounded-[1.5rem] p-6 sm:p-12 bg-[#02013a]/80 backdrop-blur-sm z-10">
        <img src={Logo} alt="Logo" className="absolute top-5 left-5 w-20" />

        {/* `AnimatePresence` para animar el cambio entre las vistas. */}
        <AnimatePresence mode="wait">
          {view === "results" ? (
            // Vista de resultados.
            <motion.div key="results" exit={{ opacity: 0, scale: 0.95 }}>
              <ResultadosView
                rachaActual={rachaActual}
                totalRachas={totalRachas}
                onJugar={() => setView("minigame")}
                onContinuar={onContinuar}
              />
            </motion.div>
          ) : (
            // Vista del minijuego.
            <motion.div
              key="minigame"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <MinijuegoContenedor
                minijuegoId={minijuegoId}
                onJuegoTerminado={onContinuar} // Llama a `onContinuar` después de que el minijuego termina.
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default RachaIntermedia;
