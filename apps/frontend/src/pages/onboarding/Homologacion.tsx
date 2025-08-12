// (ajusta la ruta si este archivo no está en src/pages/auth/)
import React from 'react';
import Lottie from 'lottie-react';
import CUNLogo from '../../assets/images/logoblanco.svg';
import { useNavigate } from 'react-router-dom';
import Animation_Guino from '../../assets/Animations/08_KUN_Animation_Guino.json';
import { useAudio } from '../audio/useAudio';

const WelcomeScreen: React.FC = () => {
  const navigate = useNavigate();
  const { play } = useAudio();

  const handleStart = () => {
    play('ui.continue');     // sonido de continuar
    navigate('/saludo');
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
        {/* PERSONAJE CON ANIMACIÓN */}
        <Lottie
          animationData={Animation_Guino}
          loop
          autoplay
          style={{ width: '800px', height: '800px', filter: 'drop-shadow(0px 5px 5px rgba(92, 100, 167, 0.58))' }}
        />

        {/* TEXTO Y BOTÓN */}
        <div className="text-center lg:text-left space-y-12 max-w-md">
          <h1 className="text-5xl font-bold tracking-tight">¿Cómo es el proceso de homologación?</h1>
          <p className="text-lg font-sans leading-relaxed">
            Selecciona la asignatura disponible a homologar y revisa el módulo interactivo asignado. 
            Realiza la prueba en un solo intento. El sistema evaluará si alcanzas el puntaje mínimo necesario. 
            Si alcanzas el nivel requerido, se considera que dominas la materia. 
            Si no lo logras, podrás reforzar los contenidos.
          </p>
          <div>
            <button
              onMouseDown={() => play('ui.click')}
              onClick={handleStart}
              className="bg-green-600 hover:bg-green-700 text-white px-20 py-2 mb-15 rounded-lg font-semibold text-lg transition shadow-lg"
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