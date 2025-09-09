// src/pages/Dashboard/Materias/Preguntas/RachaFinal.tsx
// Importa React.
import React from "react";
// Importa `motion` de Framer Motion para animaciones de la interfaz.
import { motion } from "framer-motion";
// Importa `useNavigate` de React Router para la navegación programática.
import { useNavigate } from "react-router-dom";
// Importa el logo.
import Logo from "@/assets/images/LogoBlanco.svg";

// Íconos decorativos importados de `react-icons`.
import { FaBook, FaGraduationCap, FaLaptopCode } from "react-icons/fa";
import { MdOutlineSchool } from "react-icons/md";
import { AiFillStar } from "react-icons/ai";

// Íconos de trofeo y corona de laurel.
import { PiTrophyBold } from "react-icons/pi";
import { GiLaurelCrown } from "react-icons/gi";

// Define el componente `RachaFinal`.
const RachaFinal = () => {
  const navigate = useNavigate();
  // Función que se llama al hacer clic en el botón, redirige al dashboard.
  const handleFinish = () => {
    navigate("/dashboard");
  };

  // Retorna la estructura visual de la pantalla final.
  return (
    // Contenedor principal con fondo degradado y animaciones.
    <div className="fixed inset-0 overflow-hidden bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] flex items-center justify-center text-white font-sans px-4">
      {/* Elementos decorativos de fondo, como "blobs" y íconos, con clases para posicionamiento y efectos. */}
      <div className="absolute w-[250px] h-[250px] bg-cyan-400/20 opacity-30 rounded-full blur-3xl top-0 left-0 pointer-events-none z-0" />
      <div className="absolute w-[200px] h-[200px] bg-purple-500/30 opacity-30 rounded-full blur-2xl bottom-6 right-4 pointer-events-none z-0" />
      <FaBook className="absolute text-white/10 text-[clamp(2rem,6vw,5rem)] top-[12%] right-[22%] z-0 pointer-events-none" />
      <FaGraduationCap className="absolute text-white/10 text-[clamp(1.5rem,5vw,3.5rem)] bottom-[7%] left-[30%] z-0 pointer-events-none" />
      <FaLaptopCode className="absolute text-white/10 text-[clamp(2rem,5vw,4rem)] top-[50%] left-[8%] z-0 pointer-events-none" />
      <MdOutlineSchool className="absolute text-white/10 text-[clamp(2rem,5vw,4rem)] top-[20%] right-[10%] z-0 pointer-events-none" />
      <AiFillStar className="absolute text-yellow-300/10 text-[clamp(1rem,3vw,2rem)] bottom-[25%] right-[15%] z-0 pointer-events-none" />

      {/* Confeti estático con efecto de sombra. */}
      <span className="absolute top-[18%] left-[18%] w-1 h-1 bg-cyan-300 rounded-full shadow-[0_0_8px_2px_rgba(34,211,238,0.5)]" />
      <span className="absolute top-[30%] right-[28%] w-1 h-1 bg-fuchsia-400 rounded-full shadow-[0_0_8px_2px_rgba(232,121,249,0.45)]" />
      <span className="absolute bottom-[22%] left-[26%] w-1 h-1 bg-amber-300 rounded-full shadow-[0_0_8px_2px_rgba(251,191,36,0.5)]" />

      {/* Tarjeta principal con animación y diseño de 'glassmorphism'. */}
      <motion.div
        // Animación de entrada con un rebote suave.
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.45, type: "spring" }}
        className="relative z-10 w-full max-w-2xl p-[2px] rounded-[20px] bg-gradient-to-r from-cyan-400 via-fuchsia-500 to-cyan-400 shadow-[0_0_40px_rgba(56,189,248,0.25)]"
      >
        {/* Panel interior con fondo translúcido y efecto de desenfoque. */}
        <div className="relative rounded-[18px] bg-[#02013a]/80 backdrop-blur-md px-10 sm:px-16 py-14 min-h-[500px]">
          {/* Efecto de halo suave. */}
          <div className="pointer-events-none absolute -inset-1 rounded-[22px] bg-gradient-to-b from-white/5 to-transparent blur-xl opacity-40" />

          <div className="flex flex-col items-center text-center relative">
            {/* Logo de la aplicación. */}
            <img
              src={Logo}
              alt="Logo"
              className="w-20 sm:w-24 mb-4 opacity-95"
            />

            {/* Título de felicitación con texto degradado y sombra. */}
            <h1 className="text-[clamp(1.8rem,3.5vw,2.4rem)] font-extrabold tracking-wide bg-clip-text text-transparent bg-gradient-to-r from-cyan-300 via-teal-200 to-cyan-300 drop-shadow-[0_0_20px_rgba(34,211,238,0.25)]">
              ¡FELICITACIONES!
            </h1>
            <p className="mt-2 text-white/80 text-[clamp(0.95rem,1.6vw,1.05rem)] mb-10">
              Has completado todas las preguntas de esta racha.
            </p>

            {/* Emblema central de logro con animaciones. */}
            <motion.div
              initial={{ scale: 0.7, rotate: -6, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              transition={{
                delay: 0.12,
                type: "spring",
                stiffness: 160,
                damping: 12,
              }}
              className="relative mt-8 mb-2"
            >
              {/* Anillo de luz alrededor del trofeo. */}
              <div className="absolute inset-0 -translate-y-1 scale-110 blur-2xl rounded-full bg-amber-300/20" />
              {/* Ícono de corona de laurel. */}
              <GiLaurelCrown className="absolute -top-8 left-1/2 -translate-x-1/2 text-[6rem] sm:text-[7rem] text-emerald-300/25 drop-shadow-[0_0_20px_rgba(16,185,129,0.25)]" />
              {/* Ícono principal del trofeo. */}
              <PiTrophyBold className="relative text-[5.5rem] sm:text-[6.5rem] text-amber-300 drop-shadow-[0_0_22px_rgba(251,191,36,0.55)]" />
            </motion.div>

            {/* Línea de acento decorativa. */}
            <div className="mt-6 h-px w-32 bg-gradient-to-r from-transparent via-cyan-400/60 to-transparent" />

            {/* Botón de finalización con animaciones de hover y click. */}
            <motion.button
              onClick={handleFinish}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              className="group mt-7 inline-flex items-center gap-2 rounded-xl px-10 py-3 font-semibold
                         bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400
                         shadow-[0_10px_30px_rgba(16,185,129,0.35)] transition-all"
            >
              <span className="relative">
                Terminar
                <span className="absolute -bottom-0.5 left-0 w-0 group-hover:w-full h-[2px] bg-white/70 transition-all" />
              </span>
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default RachaFinal;
