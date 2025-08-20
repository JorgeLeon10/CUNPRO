import React, { useEffect, useState } from 'react';
import Lottie from 'lottie-react';
import SaludoAnimation from '../../assets/Animations/Saludo.json';
import CUNLogo from '../../assets/images/logoblanco.svg';
import Cuadro from '../../assets/images/Cuadrotexto.svg';
import { useNavigate } from 'react-router-dom';
import { useAudio } from '../audio/useAudio';
import {useAuth} from '../../context/AuthContext';

const WelcomeScreen = () => {
  const navigate = useNavigate();
  const {user} = useAuth();
  const { play } = useAudio(); // 👈 sonidos

  useEffect(() => {
    const stored = localStorage.getItem('cun_registration');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
      } catch (error) {
        console.error('Error leyendo el registro:', error);
      }
    }
  }, []);

  const handleStart = () => {
    play('ui.continue');         // sonido de continuar
    navigate('/tutorial');
  };
   
  const userName = user?.name || 'Estudiante';

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] text-white flex flex-col justify-center items-center px-6 relative">
      {/* LOGO CUN */}
      <img src={CUNLogo} alt="Logo CUN" className="absolute top-10 left-10 w-20 sm:w-28" />

      {/* PERSONAJE + CUADRO DE TEXTO */}
      <div className="flex flex-col items-center mt-32 space-y-8">
        <div className="flex flex-col sm:flex-row items-center gap-10 relative">
          {/* Animación */}
          <Lottie
            animationData={SaludoAnimation}
            className="w-48 sm:w-60 drop-shadow-lg scale-x-[-1]"
            loop
            autoplay
            style={{ width: '500px', height: '500px' }}
          />

          {/* Cuadro de texto PC */}
          <div className="relative w-64 sm:w-90 mb-60 hidden sm:block ">
            <img src={Cuadro} alt="cuadro de texto" className="w-full h-auto" />
            <div className="absolute inset-0 flex flex-col justify-center items-center px-4 py-2 text-black text-center">
              <p className="text-base font-semibold leading-tight mb-2">Hola {userName}</p>
              <p className="text-base leading-tight">Te acompañaré en esta aventura</p>
            </div>
          </div>

          {/* Cuadro de texto móvil */}
          <div className="block sm:hidden absolute -top-24 w-64 z-10 bg-white rounded-xl px-4 py-3 text-black text-center shadow-md">
            <p className="text-base font-sans leading-tight">Hola {userName}</p>
            <p className="text-base font-sans leading-tight">Te acompañaré en esta aventura</p>
          </div>
        </div>

        {/* BOTÓN CONTINUAR */}
        <div>
          <button
            onMouseDown={() => play('ui.click')}   // 👈 click down
            onClick={handleStart}                  // 👈 continuar + navegar
            className="bg-green-600 hover:bg-green-700 text-white px-20 py-2 rounded-lg font-semibold text-lg transition shadow-lg mb-20"
          >
            Continuar
          </button>
        </div>
      </div>
    </div>
  );
};

export default WelcomeScreen;
