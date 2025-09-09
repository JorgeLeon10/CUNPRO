// src/pages/WelcomeScreen.tsx

// Importaciones de React y bibliotecas de terceros
import React, { useEffect } from "react";
// Importa `Lottie` para reproducir la animación de saludo.
import Lottie from "lottie-react";
// Importa la animación y la imagen del logo.
import SaludoAnimation from "../../assets/Animations/Saludo.json";
import CUNLogo from "../../assets/images/logoblanco.svg";
// Importa `useNavigate` de React Router para la navegación.
import { useNavigate } from "react-router-dom";
// Importa los hooks de audio y autenticación.
import { useAudio } from "../audio/useAudio";
import { useAuth } from "../../context/AuthContext";
// Importa `motion` de Framer Motion para animaciones.
import { motion } from "framer-motion";

// --- COMPONENTE PRINCIPAL ---
const WelcomeScreen = () => {
  // Inicializa el hook de navegación.
  const navigate = useNavigate();
  // Obtiene el usuario del contexto de autenticación.
  const { user } = useAuth();
  // Inicializa el hook de audio.
  const { play } = useAudio();

  // Efecto que se ejecuta al montar el componente.
  // Revisa el almacenamiento local para un registro previo.
  useEffect(() => {
    const stored = localStorage.getItem("cun_registration");
    if (stored) {
      try {
        // Intenta analizar el JSON para verificar su validez.
        JSON.parse(stored);
      } catch (error) {
        console.error("Error leyendo el registro:", error);
      }
    }
  }, []);

  // Función para manejar el clic en el botón "Continuar".
  const handleStart = () => {
    // Reproduce un sonido.
    play("ui.continue");
    // Navega a la ruta del tutorial.
    navigate("/tutorial");
  };

  // Función para manejar el clic en el botón "Saltar Tutorial".
  const handleSkip = () => {
    // Reproduce un sonido.
    play("ui.click");
    // Navega a la ruta del dashboard.
    navigate("/dashboard");
  };

  // Obtiene el nombre del usuario o usa 'Estudiante' como valor por defecto.
  const userName = user?.name || "Estudiante";

  // Renderizado del componente.
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] text-white flex flex-col justify-center items-center p-6 relative overflow-hidden">
      {/* Elementos decorativos (círculos difuminados) */}
      <div className="absolute top-0 left-90 w-72 h-72 bg-indigo-500 rounded-full filter blur-3xl opacity-40 animate-blob animate-pulse"></div>
      <div className="absolute top-30 right-30 w-72 h-72 bg-orange-500 rounded-full filter blur-3xl opacity-40 animate-blob animation-delay-1000 animate-pulse"></div>
      <div className="absolute bottom-20 left-10 w-72 h-72 bg-green-500 rounded-full filter blur-3xl opacity-40 animate-blob animation-delay-2000 animate-pulse"></div>

      {/* LOGO CUN */}
      <motion.img
        src={CUNLogo}
        alt="Logo CUN"
        className="absolute top-8 left-8 w-24 sm:w-32 z-20"
        // Animaciones de Framer Motion para la entrada del logo.
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      />

      {/* Contenedor Principal */}
      <div className="relative z-10 flex flex-col lg:flex-row items-center justify-center gap-8 md:gap-16">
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
        >
          <Lottie
            animationData={SaludoAnimation}
            className="w-64 sm:w-80 drop-shadow-lg scale-x-[-1]"
            loop
            autoplay
          />
        </motion.div>

        {/* Contenedor de Texto y Botones */}
        <motion.div
          className="flex flex-col items-center lg:items-start"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          {/* Cuadro de texto con efecto Glassmorphism */}
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 shadow-lg text-center lg:text-left">
            <h1 className="text-3xl md:text-4xl font-bold leading-tight mb-2">
              ¡Hola, {userName}!
            </h1>
            <p className="text-lg md:text-xl text-white/80">
              Te acompañaré en esta aventura.
            </p>
          </div>

          {/* Contenedor de Botones */}
          <div className="flex flex-col sm:flex-row items-center gap-4 mt-8">
            <motion.button
              onMouseDown={() => play("ui.click")}
              onClick={handleStart}
              className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white px-10 py-3 rounded-full font-semibold text-lg transition shadow-lg shadow-green-500/30"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Continuar
            </motion.button>

            <motion.button
              onMouseDown={() => play("ui.click")}
              onClick={handleSkip}
              className="bg-transparent border-2 border-white/50 hover:bg-white/10 text-white/80 hover:text-white px-8 py-3 rounded-full font-semibold text-base transition"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Saltar Tutorial
            </motion.button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default WelcomeScreen;
