// src/pages/auth/Login.tsx
import React, { useEffect, useRef, useState } from 'react';
import Lottie from 'lottie-react';
import { useNavigate } from 'react-router-dom';
import { FaUser, FaEnvelope, FaLock } from 'react-icons/fa';
import LoginAnimation from '../../assets/Animations/LoadingAnimation.json';
import Logo from '../../assets/images/LogoCun.svg';
import { useAudio } from '../audio/useAudio';

const ALLOWED_EMAILS = ['ana.admin@cun.edu.co']; // 🔒 Gate temporal
const API_BASE = 'http://localhost:3000/api';

const Login: React.FC = () => {
  const [currentState, setCurrentState] = useState<'login' | 'signup'>('login');
  const [ambientOn, setAmbientOn] = useState(true);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { enabled, toggleEnabled, play, stop, volumes, setVolume } = useAudio();

  const initVolDone = useRef(false);

  // 1) Normaliza volúmenes una sola vez cuando el audio está ON
  useEffect(() => {
    if (!enabled || initVolDone.current) return;
    if (volumes.master === 0) setVolume('master', 1);
    if (volumes.ambient === 0) setVolume('ambient', 0.6);
    initVolDone.current = true;
  }, [enabled, volumes.master, volumes.ambient, setVolume]);

  // 2) Controla el ambiente SOLO con el toggle (sin dependencias de volumes)
  useEffect(() => {
    if (!enabled) return;
    if (ambientOn) {
      play('ambient.2', { loop: true, fadeInMs: 600, volume: 1 });
    } else {
      stop('ambient.2', { fadeOutMs: 400 });
    }
  }, [enabled, ambientOn, play, stop]);

  // 3) Apaga el ambiente al desmontar la pantalla (no en cada toggle)
  useEffect(() => {
    return () => {
      stop('ambient.2', { fadeOutMs: 300 });
    };
  }, [stop]);

  const onSubmitHandler = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;

    play('ui.continue');

    const email = (event.currentTarget.elements.namedItem('email') as HTMLInputElement)?.value
      ?.trim()
      ?.toLowerCase();
    const password = (event.currentTarget.elements.namedItem('password') as HTMLInputElement)?.value;

    // 🔒 Gate temporal: solo este correo puede avanzar
    if (!ALLOWED_EMAILS.includes(email)) {
      alert('Este acceso está temporalmente habilitado solo para ana.admin@cun.edu.co');
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        alert(error?.message || 'Credenciales inválidas');
        return; // ❌ No navega si falla
      }

      const data = await res.json();

      // Guarda el perfil para el flujo (register → tutorial → dashboard)
      localStorage.setItem('user', JSON.stringify(data.user));

      // ✅ Solo si el login fue OK avanzamos al siguiente paso del flujo
      navigate('/register');
    } catch (err) {
      console.error(err);
      alert('Error de conexión con el servidor');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleMode = (mode: 'login' | 'signup') => {
    // (Opcional) Bloquear signup por ahora
    if (mode === 'signup') {
      alert('El registro estará disponible más adelante.');
      return;
    }
    play('misc.transition1');
    setCurrentState(mode);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f]">
      {/* Controles de audio */}
      <div className="absolute top-4 right-4 flex gap-2">
        <button
          onClick={() => toggleEnabled()}
          className={`px-3 py-1 rounded text-xs ${enabled ? 'bg-green-600' : 'bg-gray-600'} text-white`}
          title="Audio global ON/OFF"
        >
          {enabled ? 'Audio ON' : 'Audio OFF'}
        </button>
        <button
          onClick={() => setAmbientOn((v) => !v)}
          className={`px-3 py-1 rounded text-xs ${ambientOn ? 'bg-emerald-600' : 'bg-slate-600'} text-white`}
          title="Ambiente de esta pantalla ON/OFF"
        >
          {ambientOn ? 'Ambiente ON' : 'Ambiente OFF'}
        </button>
      </div>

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
            {/* Bloque signup desactivado temporalmente */}
            {false && currentState === 'signup' && (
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
                  name="email" // ← necesario para leer en onSubmitHandler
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
                  name="password" // ← necesario para leer en onSubmitHandler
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
                disabled={loading}
                onMouseEnter={() => play('ui.hover')}
                className="w-full max-w-xs bg-gradient-to-r from-indigo-600 to-indigo-800 text-white text-base sm:text-lg py-3 rounded-xl shadow-lg hover:opacity-90 transition disabled:opacity-60"
              >
                {loading ? 'Validando...' : (currentState === 'login' ? 'Ingresar' : 'Registrarse')}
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
