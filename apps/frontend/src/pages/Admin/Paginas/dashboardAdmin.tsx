import React from 'react';
// Importa los iconos que necesites. Usaremos react-icons como en tu ejemplo.
import { FiMenu } from 'react-icons/fi';
import Kun from '../../../assets/images/Feliz.svg';
import { FaBriefcase, FaPalette, FaCog, FaBalanceScale } from 'react-icons/fa';

// 1. Definimos el tipo de dato para cada escuela
type Escuela = {
  id: number;
  nombre: string;
  icono: React.ElementType; // Usamos ElementType para pasar componentes de icono
  destacada?: boolean; // Para marcar la tarjeta amarilla
};

// 2. Creamos los datos de las escuelas (esto podría venir de una API en el futuro)
const escuelas: Escuela[] = [
  { id: 1, nombre: 'Transformación empresarial', icono: FaBriefcase, destacada: true },
  { id: 2, nombre: 'Diseño y Comunicación', icono: FaPalette },
  { id: 3, nombre: 'Ingeniería', icono: FaCog },
  { id: 4, nombre: 'Ciencias Sociales Jurídicas y Gobierno', icono: FaBalanceScale },
];

// 3. Componente para la tarjeta de la escuela (lo definimos aquí mismo por simplicidad)
const EscuelaCard = ({ escuela }: { escuela: Escuela }) => {
  const Icono = escuela.icono; // El componente del icono se asigna a una variable con mayúscula

  // Clases condicionales para el estilo destacado
  const cardClasses = escuela.destacada
    ? 'bg-yellow-500 text-black'
    : 'bg-indigo-900/50 hover:bg-indigo-900/80';
  
  const buttonClasses = escuela.destacada
    ? 'bg-black text-white'
    : 'bg-indigo-600 hover:bg-indigo-500';

  return (
    <div className={`p-6 rounded-2xl flex flex-col justify-between items-center text-center shadow-lg transition-transform transform hover:scale-105 ${cardClasses}`}>
      <div className="mb-4">
        <p className="text-xs font-bold uppercase tracking-wider">{escuela.destacada ? 'Escuela' : ''}</p>
        <h3 className="text-lg font-semibold">{escuela.nombre}</h3>
      </div>
      <Icono size={48} className="my-4" />
      <button className={`w-full py-2 mt-4 rounded-lg font-semibold transition-colors ${buttonClasses}`}>
        Continuar
      </button>
    </div>
  );
};


// 4. Componente principal del Dashboard del Admin
const DashboardAdmin = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#001f4d] to-[#0a1a2f] text-white font-sans p-8">
      {/* Header */}
      <header className="flex justify-between items-center mb-16">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-yellow-500 flex items-center justify-center font-bold text-black">
            LC {/* Iniciales de Lopez Caro */}
          </div>
          <div>
            <p className="text-sm">Admin</p>
            <h1 className="font-bold text-lg">Lopez Caro</h1>
          </div>
        </div>
        <button className="p-2">
          <FiMenu size={28} />
        </button>
      </header>

      {/* Contenido Principal */}
      <main className="text-center">
        <img src={Kun} alt="Logo" className="w-24 h-24 mx-auto mb-6" />
        <h2 className="text-4xl font-bold mb-2">Bienvenido de nuevo Admin</h2>
        <p className="text-indigo-200">Selecciona una escuela</p>

        {/* Grid de Escuelas */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mt-12 max-w-6xl mx-auto">
          {escuelas.map((escuela) => (
            <EscuelaCard key={escuela.id} escuela={escuela} />
          ))}
        </div>
      </main>
    </div>
  );
};

export default DashboardAdmin;
