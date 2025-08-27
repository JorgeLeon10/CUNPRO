// src/pages/Dashboard/Materias/Preguntas/RachaFinal.tsx
import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import Logo from '@/assets/images/LogoBlanco.svg';

// Importaciones de los íconos decorativos
import { FaBook, FaGraduationCap, FaLaptopCode,FaTrophy} from "react-icons/fa";
import { MdOutlineSchool } from "react-icons/md";
import { AiFillStar } from "react-icons/ai";

const RachaFinal = () => {
  const navigate = useNavigate();

  const handleFinish = () => {
    // Aquí podrías añadir lógica de sonido si lo deseas
    navigate('/dashboard'); // Navega de vuelta al dashboard principal
  };

  return (
    <div className="fixed inset-0 overflow-hidden bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] flex items-center justify-center text-white font-sans px-4">
      {/* Elementos decorativos de fondo (reutilizados de RachaIntermedia) */}
      <div className="absolute w-[250px] h-[250px] bg-cyan-400 opacity-5 rounded-full blur-xl top-0 left-0 animate-pulse pointer-events-none z-0" />
      <div className="absolute w-[180px] h-[180px] bg-purple-500 opacity-5 rounded-full blur-md bottom-0 right-0 animate-pulse pointer-events-none z-0" />
      <FaBook className="absolute text-white/10 text-[clamp(2rem,6vw,5rem)] top-[12%] right-[22%] animate-float-slow z-0 pointer-events-none" />
      <FaGraduationCap className="absolute text-white/10 text-[clamp(1.5rem,5vw,3.5rem)] bottom-[7%] left-[30%] animate-float-slow delay-100 z-0 pointer-events-none" />
      <FaLaptopCode className="absolute text-white/10 text-[clamp(2rem,5vw,4rem)] top-[50%] left-[8%] animate-float-slow delay-200 z-0 pointer-events-none" />
      <MdOutlineSchool className="absolute text-white/10 text-[clamp(2rem,5vw,4rem)] top-[20%] right-[10%] animate-float-slow delay-300 z-0 pointer-events-none" />
      <AiFillStar className="absolute text-yellow-300/10 text-[clamp(1rem,3vw,2rem)] bottom-[25%] right-[15%] animate-ping-slow z-0 pointer-events-none" />

      {/* Contenido principal */}
      <motion.div
        className="max-w-md w-full relative border-2 border-cyan-400 rounded-[1.5rem] p-8 sm:p-12 bg-[#02013a]/80 backdrop-blur-sm z-10 flex flex-col items-center text-center"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, type: 'spring' }}
      >
        <img src={Logo} alt="Logo" className="w-24 mb-6" />

        <h1 className="text-4xl sm:text-4xl font-bold text-cyan-300 mb-2 tracking-wider">
          FELICITACIONES
        </h1>
        <p className="text-base sm:text-lg text-white/80 mb-8">
          Has completado todas las preguntas de esta racha.
        </p>

        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 150 }}
          className="my-4"
        >
          <FaTrophy className="text-8xl text-amber-400 drop-shadow-[0_0_15px_rgba(251,191,36,0.5)]" />
        </motion.div>

        <motion.button
          onClick={handleFinish}
          className="mt-8 bg-green-500 hover:bg-green-600 text-white px-10 py-3 rounded-md font-bold text-md shadow-md hover:scale-105 transition-all"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          Terminar
        </motion.button>
      </motion.div>
    </div>
  );
};

export default RachaFinal;
