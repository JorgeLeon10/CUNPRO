// src/pages/auth/WelcomeScreen.tsx
import React from 'react';
import Lottie from 'lottie-react';
import CUNLogo from '../../assets/images/logoblanco.svg';
import { useNavigate } from 'react-router-dom';
import WelcomeAnimation from '../../assets/Animations/WelcomeAnimation.json';
import { useAudio } from '../audio/useAudio'; 

const WelcomeScreen: React.FC = () => {
  const navigate = useNavigate();
  const { play } = useAudio();

  const handleStart = () => {
    play('ui.continue');      // sonido de “continuar”
    navigate('/homologacion'); // siguiente pantalla
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] text-white flex flex-col justify-center items-center px-6 relative">
      {/* LOGO CUN */}
      <img
        src={CUNLogo}
        alt="Logo CUN"
        className="absolute top-10 left-10 w-20 sm:w-28"
      />

      {/* CONTENIDO PRINCIPAL */}
      <div className="flex flex-col lg:flex-row items-center justify-center gap-5 lg:gap-40 max-w-5xl w-full mt-10 lg:mt-0">
        {/* PERSONAJE */}
        <Lottie
          animationData={WelcomeAnimation}
          loop
          autoplay
          className="w-48 sm:w-60 drop-shadow-lg"
          style={{ width: '400px', height: '400px' }}
        />

        {/* TEXTO Y BOTÓN */}
        <div className="text-center lg:text-left space-y-12 max-w-md">
          <h1 className="text-5xl font-bold tracking-tight">BIENVENIDOS</h1>
          <p className="text-lg font-sans leading-relaxed">
            Resolución de problemas interactiva, eficaz y divertida,
            para el proceso de Homologación para Corporación Unificada
            Nacional de Educación Superior.
          </p>
          <div>
            <button
              onMouseDown={() => play('ui.click')}   // click-down
              onClick={handleStart}                  // continuar + navegar
              className="bg-green-600 hover:bg-green-700 text-white px-20 py-2 rounded-lg font-semibold text-lg transition shadow-lg"
            >
              Continuar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WelcomeScreen;
