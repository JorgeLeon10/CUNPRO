import React from "react";
import Lottie from "lottie-react";
import CUNLogo from "../../assets/images/logoblanco.svg";
import { useNavigate } from "react-router-dom";
import Animation_Guino from "../../assets/Animations/08_KUN_Animation_Guino.json";
import { useAudio } from "../audio/useAudio";
import { motion } from "framer-motion";

const WelcomeScreenHomologacion: React.FC = () => {
  const navigate = useNavigate();
  const { play } = useAudio();

  const handleStart = () => {
    play("ui.continue");
    navigate("/saludo");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] text-white flex flex-col justify-center items-center p-6 relative overflow-hidden">
      {/* Elementos decorativos de fondo */}
      <div className="absolute top-20 left-40 w-72 h-72 bg-indigo-500 rounded-full filter blur-3xl opacity-30 animate-blob animate-pulse "></div>
      <div className="absolute bottom-20 right-20 w-72 h-72 bg-orange-500 rounded-full filter blur-3xl opacity-30 animate-blob animation-delay-2000 animate-pulse"></div>

      {/* LOGO CUN */}
      <motion.img
        src={CUNLogo}
        alt="Logo CUN"
        className="absolute top-8 left-8 w-24 sm:w-32 z-20"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      />

      {/* Contenedor Principal */}
      <div className="relative z-10 flex flex-col lg:flex-row items-center justify-center gap-8 md:gap-20 max-w-6xl w-full">
        {/* Animación Lottie */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{
            duration: 0.7,
            delay: 0.2,
            type: "spring",
            stiffness: 100,
          }}
          className="w-64 sm:w-96"
        >
          <Lottie animationData={Animation_Guino} loop autoplay />
        </motion.div>

        {/* Contenedor de Texto y Botón */}
        <motion.div
          className="flex flex-col items-center lg:items-start max-w-lg"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          {/* Cuadro de texto con efecto Glassmorphism */}
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 shadow-lg text-center lg:text-left">
            <h1 className="text-3xl md:text-4xl font-bold leading-tight mb-4">
              ¿Cómo es el proceso de homologación?
            </h1>
            <p className="text-base md:text-lg text-white/80 leading-relaxed">
              Selecciona la asignatura a homologar y completa el módulo
              interactivo. Si alcanzas el puntaje mínimo, ¡demostrarás tu
              dominio! De lo contrario, podrás reforzar los contenidos.
            </p>
          </div>

          {/* Botón */}
          <motion.button
            onMouseDown={() => play("ui.click")}
            onClick={handleStart}
            className="mt-8 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white px-10 py-3 rounded-full font-semibold text-lg transition shadow-lg shadow-green-500/30"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Continuar
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
};

// Renombra el componente para evitar conflictos si tienes otro 'WelcomeScreen'
export default WelcomeScreenHomologacion;
