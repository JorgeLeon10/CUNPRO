// src/pages/auth/Login.tsx
import React, { useState } from 'react';
import Lottie from 'lottie-react';
import { useNavigate } from 'react-router-dom';
import { FaUser, FaEnvelope, FaLock } from 'react-icons/fa';
import LoginAnimation from '../../assets/Animations/LoadingAnimation.json';
import Logo from '../../assets/images/LogoCun.svg';
import { useAudio } from '../audio/useAudio';

const Login: React.FC = () => {
  const [currentState, setCurrentState] = useState<'login' | 'signup'>('login');
  const navigate = useNavigate();
  const { play } = useAudio(); // Sonidos UI

  const onSubmitHandler = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    play('ui.continue');            // Sfx “continuar”
    navigate('/register');
  };

  const handleToggleMode = (mode: 'login' | 'signup') => {
    play('misc.transition1');       // Sfx de transición
    setCurrentState(mode);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f]">
      <div className="relative flex w-[90%] max-w-6xl h-[700px] bg-white rounded-3xl overflow-hidden shadow-xl">
        {/* Personaje en móvil */}
        <Lottie
          animationData={LoginAnimation}
          loop
          autoplay
          style={{ width: '135px', height: '135px', filter: 'drop-shadow(0px 5px 5px rgba(92, 100, 167, 0.58))' }}
          className={`absolute ${currentState === 'login' ? ' left-50 top-5' : 'top-10 left-60'} w-50 h-28 object-contain md:hidden z-10 transition-all duration-300`}
        />

        {/* Lado izquierdo: Formulario */}
        <div className="flex flex-col justify-center items-start w-full md:w-1/2 px-8 md:px-12">
          <div className="mb-20 -mt-10">
            <img src={Logo} alt="Logo CUN" className="w-[110px] mt-6" />
          </div>

          <h2 className="text-4xl font-bold text-indigo-900 mb-10">
            {currentState === 'login' ? 'Iniciar Sesión' : 'Crear cuenta'}
          </h2>

          <form onSubmit={onSubmitHandler} className="w-full flex flex-col gap-6">
            {currentState === 'signup' && (
              <div>
                <label className="text-indigo-900 font-medium text-lg">Nombre completo</label>
                <div className="relative mt-1">
                  <FaUser className="absolute left-3 top-3 text-indigo-500" />
                  <input
                    type="text"
                    placeholder="Tu nombre"
                    required
                    className="w-full pl-10 pr-4 py-2.5 border border-indigo-900 rounded-lg text-gray-900 placeholder-violet-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="text-indigo-900 font-medium text-lg">Correo</label>
              <div className="relative mt-1">
                <FaEnvelope className="absolute left-3 top-3 text-violet-500" />
                <input
                  type="email"
                  placeholder="tu@cun.edu.co"
                  required
                  className="w-full pl-10 pr-4 py-2.5 border border-indigo-900 rounded-lg text-gray-900 placeholder-violet-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="text-indigo-900 font-medium text-lg">Clave</label>
              <div className="relative mt-1">
                <FaLock className="absolute left-3 top-3 text-indigo-500" />
                <input
                  type="password"
                  placeholder="Ingresa tu contraseña"
                  required
                  className="w-full pl-10 pr-4 py-2.5 border border-indigo-900 rounded-lg text-gray-900 placeholder-violet-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="flex flex-col items-center w-full gap-4 mt-4">
              {currentState === 'login' && (
                <p className="text-indigo-900 text-sm hover:underline cursor-pointer">
                  ¿Olvidaste tu contraseña?
                </p>
              )}

              <button
                type="submit"
                onMouseEnter={() => play('ui.hover')} // Sfx hover del botón
                className="w-full max-w-xs bg-gradient-to-r from-indigo-600 to-indigo-800 text-white text-base sm:text-lg py-3 rounded-xl shadow-lg hover:opacity-90 transition"
              >
                {currentState === 'login' ? 'Ingresar' : 'Registrarse'}
              </button>
            </div>

            <div className="mt-6 text-center text-sm text-indigo-900">
              {currentState === 'login' ? (
                <>
                  ¿No tienes cuenta?{' '}
                  <span
                    className="font-semibold underline cursor-pointer"
                    onClick={() => handleToggleMode('signup')}
                  >
                    Crear cuenta
                  </span>
                </>
              ) : (
                <>
                  ¿Ya tienes una cuenta?{' '}
                  <span
                    className="font-semibold underline cursor-pointer"
                    onClick={() => handleToggleMode('login')}
                  >
                    Iniciar sesión
                  </span>
                </>
              )}
            </div>
          </form>
        </div>

        {/* Lado derecho */}
        <div className="hidden md:flex top-200 w-1/2 bg-indigo-900 rounded-r-3xl items-center justify-center">
          <Lottie animationData={LoginAnimation} loop autoplay style={{ width: '1200px', height: '1200px' }} />
        </div>
      </div>
    </div>
  );
};

export default Login;