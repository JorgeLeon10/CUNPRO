// src/pages/Dashboard/Materias/Preguntas/Bienvenida.tsx
// Importa React.
import React from "react";
// Importa los íconos decorativos de `react-icons`.
import { FaBook, FaGraduationCap, FaLaptopCode } from "react-icons/fa";
import { MdOutlineSchool } from "react-icons/md";
import { AiFillStar } from "react-icons/ai";
// Importa los assets (imágenes) del robot y el logo.
import Robot from "../../../assets/images/PersonajePose2.svg";
import Logo from "../../../assets/images/LogoBlanco.svg";

// Define el componente funcional `Bienvenida` y las propiedades que recibe.
const Bienvenida = ({
  materiaId = "la materia", // ID de la materia con un valor por defecto.
  onContinue, // Función para continuar a la siguiente fase (la prueba).
  onBack, // Función para retroceder a la página anterior.
}: {
  materiaId?: string;
  onContinue: () => void;
  onBack?: () => void;
}) => {
  // Retorna el JSX que define la interfaz de la pantalla de bienvenida.
  return (
    <div className="fixed inset-0 overflow-hidden bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] flex items-center justify-center text-white font-sans px-4">

      {/* Círculos de fondo decorativos con efectos de animación 'pulse' y 'blur'. */}
      <div className="absolute w-[250px] h-[250px] bg-cyan-400 opacity-5 rounded-full blur-xl top-0 left-0 animate-pulse pointer-events-none z-0" />
      <div className="absolute w-[180px] h-[180px] bg-purple-500 opacity-5 rounded-full blur-md bottom-0 right-0 animate-pulse pointer-events-none z-0" />
      <div className="absolute w-[100px] h-[100px] bg-white opacity-5 rounded-full blur-md top-[5%] left-[90%] animate-pulse pointer-events-none z-0" />
      <div className="absolute w-[90px] h-[90px] bg-pink-500 opacity-5 rounded-full blur-md bottom-[10%] left-[10%] animate-pulse pointer-events-none z-0" />

      {/* Íconos flotantes decorativos con animación 'float-slow' y 'ping-slow'. */}
      <FaBook className="absolute text-white/10 text-[clamp(2rem,6vw,5rem)] top-[12%] right-[22%] animate-float-slow z-0 pointer-events-none" />
      <FaGraduationCap className="absolute text-white/10 text-[clamp(1.5rem,5vw,3.5rem)] bottom-[7%] left-[30%] animate-float-slow delay-100 z-0 pointer-events-none" />
      <FaLaptopCode className="absolute text-white/10 text-[clamp(2rem,5vw,4rem)] top-[50%] left-[8%] animate-float-slow delay-200 z-0 pointer-events-none" />
      <MdOutlineSchool className="absolute text-white/10 text-[clamp(2rem,5vw,4rem)] top-[20%] right-[10%] animate-float-slow delay-300 z-0 pointer-events-none" />
      <AiFillStar className="absolute text-yellow-300/10 text-[clamp(1rem,3vw,2rem)] bottom-[25%] right-[15%] animate-ping-slow z-0 pointer-events-none" />

      {/* Contenedor principal de la tarjeta. */}
      <div className="max-w-7xl w-full relative border-2 border-cyan-400 rounded-[1.5rem] p-6 sm:p-40 bg-[#02013a] z-10">
        <img src={Logo} alt="Logo" className="absolute top-5 left-5 w-20" />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-25 items-center">
          {/* Columna de la izquierda con la imagen del robot. */}
          <div className="flex justify-center md:col-span-1">
            <img
              src={Robot}
              alt="Asistente"
              className="w-32 sm:w-60 animate-float" // Animación 'float' para un efecto de movimiento suave.
            />
          </div>

          {/* Columna de la derecha con el texto y los botones. */}
          <div className="md:col-span-2 text-center md:text-left">
            <h2 className="text-lg sm:text-xl font-medium mb-1 text-white">
              Bienvenidos a la prueba de
            </h2>
            {/* Título de la materia, con el nombre pasado como prop. */}
            <h1 className="text-2xl sm:text-4xl md:text-4xl font-bold text-white mb-5 leading-tight">
              <span className="text-cyan-300 capitalize">{materiaId}</span>
            </h1>
            <p className="text-sm sm:text-base text-white/80 max-w-xl mb-6">
              Este es un examen interactivo diseñado para evaluar tus conocimientos
              y validar la homologación de la materia. Responde cuidadosamente cada
              pregunta antes de continuar. ¡Éxitos!
            </p>
            {/* Contenedor de los botones de acción. */}
            <div className="flex justify-center md:justify-start gap-6">
              {/* Botón para comenzar el examen. */}
              <button
                onClick={onContinue}
                className="bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-md font-bold text-md shadow-md hover:scale-105 transition-all"
              >
                Comenzar
              </button>
              {/* Botón para volver a la página anterior. */}
              <button
                onClick={onBack}
                className="bg-green-500 hover:bg-green-600 text-white px-10 py-3 rounded-md font-bold text-md shadow-md hover:scale-105 transition-all"
              >
                Volver
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Bienvenida;