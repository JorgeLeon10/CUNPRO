import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaChevronDown } from 'react-icons/fa';
import { motion } from 'framer-motion';
import Lottie from 'lottie-react';
import RegisterAnimation from '../../assets/Animations/RegisterAnimation.json';
import Image from '../../assets/images/Feliz.svg';
import Logo from '../../assets/images/LogoCun.svg';

const Register: React.FC = () => {
  const [escuelaOpen, setEscuelaOpen] = useState<boolean>(false);
  const [carreraOpen, setCarreraOpen] = useState<boolean>(false);
  const navigate = useNavigate();

  const onSubmitHandler = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Navegación desactivada temporalmente
    navigate('/terms');
    console.log('Formulario enviado');
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] p-4">
      <div className="w-full max-w-6xl bg-white rounded-3xl shadow-2xl flex flex-col md:flex-row overflow-hidden">
        
        {/* Lado izquierdo - Formulario */}
        <div className="w-full md:w-1/2 p-10 relative">
          <img
            src={Image}
            alt="Personaje móvil"
            className="absolute top-5 right-10 w-20 h-auto object-contain md:hidden z-10"
          />
          
          {/* Logo */}
          <div className="mb-10">
            <img src={Logo} alt="Logo CUN" className="h-10" />
          </div>

          <form onSubmit={onSubmitHandler} className="space-y-6 font-sans">
            
            {/* Nombre */}
            <div>
              <label className="block text-base font-medium text-blue-900 mb-2">Nombre</label>
              <input
                type="text"
                placeholder="Tu nombre"
                className="w-full px-4 py-3 rounded-lg border border-indigo-900 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
              />
            </div>

            {/* Escuela */}
            <div>
              <label className="block text-base font-medium text-blue-900 mb-2">Seleccione su escuela</label>
              <div className="relative">
                <select
                  onClick={() => setEscuelaOpen(!escuelaOpen)}
                  className="w-full appearance-none px-4 py-3 rounded-lg border border-indigo-900 text-gray-600 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                >
                  <option value="">Selecciona una escuela</option>
                  <option value="Ingeniería">Ingeniería</option>
                  <option value="Administración">Administración</option>
                  <option value="Educación">Educación</option>
                  <option value="Comunicación">Comunicación</option>
                </select>
                <motion.div
                  animate={{ rotate: escuelaOpen ? 180 : 0 }}
                  transition={{ duration: 0.3 }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                >
                  <FaChevronDown className="text-indigo-800" />
                </motion.div>
              </div>
            </div>

            {/* Carrera */}
            <div>
              <label className="block text-base font-medium text-blue-900 mb-2">Seleccione su carrera</label>
              <div className="relative">
                <select
                  onClick={() => setCarreraOpen(!carreraOpen)}
                  className="w-full appearance-none px-4 py-3 rounded-lg border border-indigo-900 text-gray-600 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                >
                  <option value="">Selecciona una carrera</option>
                  <option value="Ingeniería de Sistemas">Ingeniería de Sistemas</option>
                  <option value="Administración de Empresas">Administración de Empresas</option>
                  <option value="Licenciatura en Educación">Licenciatura en Educación</option>
                  <option value="Comunicación Social">Comunicación Social</option>
                </select>
                <motion.div
                  animate={{ rotate: carreraOpen ? 180 : 0 }}
                  transition={{ duration: 0.3 }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                >
                  <FaChevronDown className="text-indigo-800" />
                </motion.div>
              </div>
            </div>

            {/* Cédula */}
            <div>
              <label className="block text-base font-medium text-blue-900 mb-2">Ingrese su cédula</label>
              <input
                type="text"
                placeholder="Digite su cédula"
                className="w-full px-4 py-3 rounded-lg border border-indigo-900 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
              />
            </div>

            {/* Botón */}
            <div className="pt-4">
              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-indigo-600 to-indigo-800 text-white text-base font-semibold rounded-lg hover:opacity-90 transition-all shadow-md"
              >
                Siguiente
              </button>
            </div>
          </form>
        </div>

        {/* Lado derecho - Personaje */}
        <div className="hidden md:flex w-1/2 bg-indigo-900 items-center justify-center">
          <Lottie 
            animationData={RegisterAnimation}
            loop
            autoplay
            style={{ width: '550px', height: '550px' }}
  />
        </div>
      </div>
    </div>
  );
};

export default Register;
