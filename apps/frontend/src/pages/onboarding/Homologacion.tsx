// src/pages/auth/WelcomeScreen.tsx
import React, { useState, useEffect } from "react";
import Lottie from "lottie-react";
import CUNLogo from "../../assets/images/logoblanco.svg";
import { useNavigate } from "react-router-dom";
import WelcomeAnimation from "../../assets/Animations/WelcomeAnimation.json";
import { useAudio } from "../audio/useAudio";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/useAuth";

const WelcomeScreen: React.FC = () => {
  const navigate = useNavigate();
  const { play } = useAudio();
  const { user } = useAuth();
  const userName = user?.name || "Estudiante";

  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  const handleNavigation = (
    path: string,
    sound: "ui.continue" | "ui.click"
  ) => {
    play(sound);
    navigate(path);
  };

  // Variantes para la animación de los textos
  const textVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        delay: 0.3,
      },
    },
  };

  // Variantes para la animación de los botones
  const buttonVariants = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.5,
        type: "spring",
        stiffness: 100,
        delay: 1.2,
      },
    },
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] text-white flex justify-center items-center p-6 relative overflow-hidden">
      {/* Fondo con "luces" radiales */}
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

      {/* Contenedor Principal con diseño de 2 columnas */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 max-w-6xl w-full items-center">
        {/* Lado de la animación */}
        <motion.div
          initial={{ opacity: 0, x: -100 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="order-2 lg:order-1 w-full flex justify-center lg:justify-start"
        >
          <div className="w-64 sm:w-96">
            <Lottie animationData={WelcomeAnimation} loop autoplay />
          </div>
        </motion.div>

        {/* Lado del contenido de texto y botones */}
        <div className="order-1 lg:order-2 flex flex-col items-center lg:items-start text-center lg:text-left">
          {/* Tarjeta de bienvenida con efecto de "glassmorphism" */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 shadow-lg max-w-lg w-full"
          >
            <h1 className="text-3xl md:text-4xl font-bold leading-tight mb-4 text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-indigo-500">
              ¡Hola, {userName}! 👋
            </h1>
            <AnimatePresence>
              {isVisible && (
                <motion.p
                  key="p1"
                  variants={textVariants}
                  initial="hidden"
                  animate="visible"
                  className="text-base md:text-lg text-white/80 leading-relaxed"
                >
                  Esta es la herramienta interactiva para tu proceso de
                  <strong className="text-teal-300"> Homologación CUN</strong>.
                  Elige la asignatura y completa el módulo interactivo. Si
                  alcanzas el puntaje mínimo, demostrarás tu dominio y podrás
                  continuar.
                </motion.p>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Contenedor de Botones */}
          <div className="flex flex-col sm:flex-row items-center gap-4 mt-8">
            <AnimatePresence>
              {isVisible && (
                <>
                  <motion.button
                    variants={buttonVariants}
                    initial="hidden"
                    animate="visible"
                    onMouseDown={() => play("ui.click")}
                    onClick={() =>
                      handleNavigation("/homologacion", "ui.continue")
                    }
                    className="bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white px-10 py-4 rounded-full font-bold text-lg shadow-lg shadow-emerald-500/30 transition-transform"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Continuar
                  </motion.button>
                  <motion.button
                    variants={buttonVariants}
                    initial="hidden"
                    animate="visible"
                    onMouseDown={() => play("ui.click")}
                    onClick={() => handleNavigation("/dashboard", "ui.click")}
                    className="bg-transparent border-2 border-white/40 hover:bg-white/10 text-white/70 hover:text-white px-8 py-3 rounded-full font-semibold text-base transition-colors"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Saltar Tutorial
                  </motion.button>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WelcomeScreen;
