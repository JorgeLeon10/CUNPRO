// src/pages/Admin/Paginas/StudentSearchAdmin.tsx
// Importa React y sus hooks `useState` y `useMemo` para manejar el estado y la memorización de datos.
import React, { useState, useMemo } from 'react';
// Importa el hook `useNavigate` de React Router para la navegación programática.
import { useNavigate } from 'react-router-dom';
// Importa los íconos de búsqueda y de archivo de texto.
import { FiSearch, FiFileText } from 'react-icons/fi';
// Importa el ícono de flecha para el botón de retroceso.
import { IoArrowBack } from 'react-icons/io5';

// Importa los datos de prueba de estudiantes.
import { estudiantes as todosLosEstudiantes } from '../../../types/mockData';
// Importa el tipo de dato `Estudiante` para asegurar el tipado.
import type { Estudiante } from '../../../types/academico';

// Define el componente principal `StudentSearchAdmin`.
const StudentSearchAdmin: React.FC = () => {
  const navigate = useNavigate();
  // `useState` para guardar el valor del campo de búsqueda.
  const [searchTerm, setSearchTerm] = useState('');

  // `useMemo` para filtrar la lista de estudiantes de forma eficiente.
  // La lista filtrada solo se recalcula cuando `searchTerm` cambia.
  const estudiantesFiltrados = useMemo<Estudiante[]>(() => {
    const lista = (todosLosEstudiantes as Estudiante[]) ?? [];

    // Si no hay término de búsqueda, retorna la lista completa.
    if (!searchTerm) return lista;

    const q = searchTerm.toLowerCase();
    // Filtra la lista de estudiantes.
    // Incluye un estudiante si su nombre, apellido, correo o ID coincide con el término de búsqueda.
    return lista.filter((est) =>
      est.nombre.toLowerCase().includes(q) ||
      est.apellido.toLowerCase().includes(q) ||
      est.email.toLowerCase().includes(q) ||
      String(est.id).includes(searchTerm)
    );
  }, [searchTerm]);

  // Retorna el JSX que compone la interfaz de la página.
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-[#02013A] to-[#000085] p-4 text-white">
      <div className="w-full max-w-screen-2xl rounded-3xl border border-slate-800 bg-slate-900/30 p-8 shadow-2xl backdrop-blur-xl">
        <header className="mb-8">
          {/* Botón para volver a la página anterior. */}
          <button onClick={() => navigate(-1)} className="group mb-4 flex items-center gap-2 text-slate-400 hover:text-cyan-400">
            <IoArrowBack />
            <span>Volver</span>
          </button>
          <h1 className="text-3xl font-bold">Búsqueda de Estudiantes y Reportes</h1>
          <p className="mt-1 text-slate-400">Encuentra a un estudiante para ver su proceso de homologación.</p>
        </header>

        {/* Barra de Búsqueda */}
        <div className="relative mb-8">
          {/* Ícono de búsqueda dentro del campo de entrada. */}
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Buscar por nombre, correo o ID..."
            value={searchTerm}
            // Actualiza el estado `searchTerm` cada vez que el usuario escribe.
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-800 py-3 pl-12 pr-4 text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
          />
        </div>

        {/* Tabla de Resultados de Búsqueda */}
        <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/50">
          <table className="w-full text-left">
            {/* Encabezado de la tabla. */}
            <thead className="border-b border-slate-800 text-sm uppercase text-slate-400">
              <tr>
                <th className="p-4">Nombre</th>
                <th className="p-4">Correo</th>
                <th className="p-4 text-center">Acción</th>
              </tr>
            </thead>
            {/* Cuerpo de la tabla. */}
            <tbody className="divide-y divide-slate-800">
              {/* Mapea sobre la lista de estudiantes filtrados para renderizar las filas. */}
              {estudiantesFiltrados.map((est) => (
                <tr key={est.id} className="transition-colors hover:bg-slate-800/50">
                  <td className="p-4 font-medium text-white">{est.nombre} {est.apellido}</td>
                  <td className="p-4 text-slate-300">{est.email}</td>
                  <td className="p-4 text-center">
                    {/* Botón para navegar a la página de detalles del estudiante. */}
                    <button
                      onClick={() => navigate(`/admin/student/${est.id}`)}
                      className="inline-flex items-center gap-2 rounded-lg bg-cyan-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-cyan-500"
                    >
                      <FiFileText />
                      Ver Reporte
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default StudentSearchAdmin;