import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiMenu } from 'react-icons/fi';
import { FaBriefcase, FaPalette, FaCog, FaBalanceScale } from 'react-icons/fa';
import Kun from '../../../assets/images/Feliz.svg'; 


type Escuela = {
  id: number;
  nombre: string;
  icono: React.ElementType;
};

const escuelas: Escuela[] = [
  { id: 1, nombre: 'Transformación Empresarial', icono: FaBriefcase },
  { id: 2, nombre: 'Diseño y Comunicación', icono: FaPalette },
  { id: 3, nombre: 'Ingeniería', icono: FaCog },
  { id: 4, nombre: 'Ciencias Sociales Jurídicas y Gobierno', icono: FaBalanceScale },
];

// --- Componente de Tarjeta de Escuela (Corregido) ---
const EscuelaCard = ({ escuela, index }: { escuela: Escuela, index: number }) => {
  const navigate = useNavigate();
  const Icono = escuela.icono;
  
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setIsMounted(true), 100 * (index + 1));
    return () => clearTimeout(timer);
  }, [index]);

  const handleNavigate = () => {
    navigate(`/escuela/${escuela.id}`);
  };

  return (
    <div
      onClick={handleNavigate}
      className={`
        group relative p-8 rounded-2xl flex flex-col items-center text-center cursor-pointer 
        transition-all duration-300 ease-in-out
        bg-slate-800/50 border border-slate-700
        hover:-translate-y-2 hover:shadow-xl hover:shadow-cyan-500/20
        ${isMounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}
      `}
      // 👆 NOTA: Se quitó 'overflow-hidden'
      style={{ transitionDelay: `${index * 100}ms` }}
    >
      <div className="absolute top-0 left-0 w-full h-full border-2 rounded-2xl border-transparent 
                     group-hover:border-cyan-400 transition-all duration-300 ease-in-out"></div>

      <div className="mb-6 bg-slate-700/50 p-6 rounded-full border border-slate-600">
        <Icono className="w-16 h-16 text-white transition-all duration-300 group-hover:text-white" />
      </div>
      
      <h3 className="text-xl font-bold mb-4 flex-grow">{escuela.nombre}</h3>
      
      {/* 👇 CAMBIO: Se añadió un botón para una mejor experiencia de usuario */}
      <button 
        className="w-full py-3 mt-4 rounded-lg font-semibold text-white transition-all duration-300
                   bg-[#006CF8] from-blue-600 to-cyan-500
                   hover:from-blue-500 hover:to-cyan-400 hover:shadow-lg hover:shadow-cyan-500/50"
      >
        Continuar
      </button>
    </div>
  );
};

// --- Componente principal del Dashboard (Corregido) ---
// 👇 CAMBIO: El nombre del componente ahora empieza con mayúscula
const DashboardAdmin = () => {
  const userName = "Lopez Caro";
  const userInitials = userName.split(' ').map(n => n[0]).join('');

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#000085] to-[#02013A] text-gray-200 font-sans p-4 sm:p-6 lg:p-8">
      <div className="min-h-[95vh] rounded-3xl p-6 sm:p-8 border border-slate-800 
                     bg-slate-800/30 backdrop-blur-lg">
        
        <header className="flex justify-between items-center mb-12">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-cyan-400 to-blue-500 flex items-center justify-center font-bold text-slate-900 text-lg">
              {userInitials}
            </div>
            <div>
              <p className="text-sm text-gray-400">Admin</p>
              <h1 className="text-lg font-semibold">{userName}</h1>
            </div>
          </div>
          <button className="p-2 text-gray-400 hover:text-white transition-colors">
            <FiMenu size={28} />
          </button>
        </header>

        <main className="text-center">
          <img src={Kun} alt="Avatar animado" className="w-24 h-24 mx-auto mb-4" />
          <h2 className="text-3xl sm:text-4xl font-bold mb-2">Bienvenido de nuevo, Admin</h2>
          <p className="text-lg text-cyan-400 font-medium">Selecciona una escuela para comenzar</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mt-12 max-w-7xl mx-auto">
            {escuelas.map((escuela, index) => (
              <EscuelaCard key={escuela.id} escuela={escuela} index={index} />
            ))}
          </div>
        </main>
      </div>
    </div>
  );
};

// 👇 CAMBIO: El export ahora usa el nombre correcto del componente
export default DashboardAdmin;
