// src/pages/Admin/Paginas/dashboardAdmin.tsx
// Importa React y sus hooks useState y useEffect para manejar el estado y efectos secundarios.
import React, { useState, useEffect } from "react";
// Importa el hook useNavigate de react-router-dom para la navegación programática.
import { useNavigate } from "react-router-dom";
// Importa los íconos necesarios de react-icons.
import { FiMenu } from "react-icons/fi";
import { FaBriefcase, FaPalette, FaCog, FaBalanceScale } from "react-icons/fa";
// Importa la imagen del asistente Kun.
import Kun from "../../../assets/images/Feliz.svg";

// --- Tipos y Datos ---
// Define la estructura del tipo de dato 'Escuela'.
type Escuela = {
  id: number;
  nombre: string;
  // `React.ElementType` se utiliza para tipar el componente del ícono.
  icono: React.ElementType;
};

// Array de objetos con los datos de las escuelas.
const escuelas: Escuela[] = [
  { id: 1, nombre: "Transformación Empresarial", icono: FaBriefcase },
  { id: 2, nombre: "Diseño y Comunicación", icono: FaPalette },
  { id: 3, nombre: "Ingeniería", icono: FaCog },
  { id: 4, nombre: "Ciencias Sociales y Gobierno", icono: FaBalanceScale },
];

// --- Componente de Tarjeta de Escuela ---
// Este componente es una tarjeta individual para cada escuela.
const EscuelaCard = ({
  escuela,
  index,
}: {
  escuela: Escuela;
  index: number;
}) => {
  // Obtiene la función de navegación.
  const navigate = useNavigate();
  // Asigna el componente del ícono a una variable para renderizarlo.
  const Icono = escuela.icono;

  // Estado para controlar la animación de montaje del componente.
  const [isMounted, setIsMounted] = useState(false);
  // Usa useEffect para aplicar una animación de "fade-in" con retraso.
  useEffect(() => {
    // Establece un temporizador para que el componente se monte (y aparezca) después de un retraso.
    const timer = setTimeout(() => setIsMounted(true), 150 * index);
    return () => clearTimeout(timer); // Limpia el temporizador si el componente se desmonta.
  }, [index]);

  // Manejador de clic para la navegación.
  const handleNavigate = () => {
    // Navega a la ruta dinámica de la escuela usando su ID.
    navigate(`/admin/escuela/${escuela.id}`);
  };

  // Retorna el JSX de la tarjeta.
  return (
    <div
      onClick={handleNavigate}
      className={`
        group relative flex cursor-pointer flex-col items-center rounded-2xl 
        border border-slate-800 bg-slate-900/50 p-16 text-center
        transition-all duration-300 ease-in-out
        hover:-translate-y-2 hover:shadow-2xl hover:shadow-cyan-500/20 
        ${isMounted ? "translate-y-0 opacity-100" : "translate-y-10 opacity-0"}`}
      // Aplica un retraso en la transición para crear un efecto escalonado.
      style={{ transitionDelay: `${index * 100}ms` }}
    >
      {/* Borde decorativo que se ilumina al hacer hover. */}
      <div
        className="absolute left-0 top-0 h-full w-full rounded-2xl border-2 border-transparent 
                 opacity-0 transition-all duration-300 group-hover:border-cyan-400 group-hover:opacity-100"
      />
      {/* Contenedor del ícono. */}
      <div className="mb-5 rounded-full border border-slate-700 bg-slate-800 p-5">
        <Icono className="h-12 w-12 text-white transition-all duration-300 group-hover:text-white" />
      </div>

      {/* Título de la escuela. */}
      <h3 className="mb-4 flex-grow text-lg font-bold text-white">
        {escuela.nombre}
      </h3>

      {/* Botón de acción. */}
      <div
        className="mt-auto w-full rounded-lg bg-cyan-500 px-5 py-2.5 font-semibold text-slate-900 
                   transition-all duration-300 group-hover:bg-cyan-400 group-hover:shadow-lg 
                   group-hover:shadow-cyan-500/40"
      >
        Gestionar
      </div>
    </div>
  );
};

// --- Componente principal del Dashboard ---
// Componente principal de la página, exportado por defecto.
const DashboardAdmin = () => {
  // Datos de usuario de ejemplo.
  const userName = "López Caro";
  // Genera las iniciales del usuario.
  const userInitials = userName
    .split(" ")
    .map((n) => n[0])
    .join("");

  // Retorna la estructura principal de la página.
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-[#02013A] to-[#000085] p-4 font-sans text-gray-200">
      <div className="w-full max-w-screen-2xl rounded-3xl border border-slate-800 bg-slate-900/30 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
        {/* Encabezado del dashboard. */}
        <header className="mb-12 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* Contenedor para las iniciales del usuario. */}
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-tr from-cyan-400 to-blue-500 text-lg font-bold text-slate-900">
              {userInitials}
            </div>
            {/* Información del usuario. */}
            <div>
              <p className="text-sm text-gray-400">Administrador</p>
              <h1 className="text-lg font-semibold text-white">{userName}</h1>
            </div>
          </div>
          {/* Botón del menú (sin funcionalidad definida). */}
          <button className="rounded-full p-2 text-gray-400 transition-colors hover:bg-slate-800 hover:text-white">
            <FiMenu size={28} />
          </button>
        </header>

        {/* Sección principal del contenido. */}
        <main className="text-center">
          {/* Imagen del asistente. */}
          <img
            src={Kun}
            alt="Asistente KUN"
            className="mx-auto mb-4 h-28 w-28 drop-shadow-lg"
          />
          {/* Títulos principales. */}
          <h2 className="text-3xl font-bold text-white sm:text-4xl">
            Bienvenido de nuevo, Admin
          </h2>
          <p className="mt-2 text-lg font-medium text-cyan-400">
            Selecciona una escuela para gestionar su contenido
          </p>
          {/* Contenedor de las tarjetas de las escuelas. */}
          <div className="mx-auto mt-12 grid max-w-7xl grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {/* Mapea el array `escuelas` y renderiza un componente `EscuelaCard` por cada una. */}
            {escuelas.map((escuela, index) => (
              <EscuelaCard key={escuela.id} escuela={escuela} index={index} />
            ))}
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardAdmin;
