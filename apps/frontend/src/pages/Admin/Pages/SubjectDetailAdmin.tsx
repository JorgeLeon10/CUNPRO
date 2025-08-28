// src/pages/Admin/Paginas/SubjectDetailAdmin.tsx
// Importa React y el hook `useMemo` para optimizar el rendimiento al memorizar valores calculados.
import React, { useMemo } from 'react';
// Importa `useParams` para leer parámetros de la URL y `useNavigate` para la navegación.
import { useParams, useNavigate } from 'react-router-dom';
// Importa los íconos necesarios para los botones y las tarjetas de estadísticas.
import { FiDownload, FiBarChart2, FiUsers, FiCheckCircle, FiXCircle } from 'react-icons/fi';
import { IoArrowBack } from 'react-icons/io5';

// Importa los datos de prueba de materias, estudiantes y resultados.
import { materias, estudiantes, resultados } from '../../../types/mockData';
// Importa el componente `StudentResultRow` que renderiza cada fila de la tabla.
import { StudentResultRow } from '../Components/StudentResultRow';

// Importa los tipos de datos para asegurar el tipado correcto.
import type { Estudiante, Resultado } from '../../../types/academico';

// --- TARJETA DE ESTADÍSTICA ---
// Componente reutilizable para mostrar una estadística con un ícono.
const StatCard = ({
  icon: Icon,
  label,
  value,
}: { icon: React.ElementType; label: string; value: string | number }) => (
  <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
    <div className="flex items-center gap-4">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-400/10 text-cyan-400">
        {/* Renderiza el ícono dinámicamente. */}
        <Icon size={20} />
      </div>
      <div>
        {/* Muestra el valor de la estadística. */}
        <p className="text-2xl font-bold text-white">{value}</p>
        {/* Muestra la etiqueta de la estadística. */}
        <p className="text-sm text-slate-400">{label}</p>
      </div>
    </div>
  </div>
);

// --- COMPONENTE PRINCIPAL ---
const SubjectDetailAdmin: React.FC = () => {
  // Obtiene el `idMateria` de la URL.
  const { idMateria } = useParams<{ idMateria: string }>();
  const navigate = useNavigate();

  // `useMemo` para normalizar y memorizar el ID de la materia.
  const idMat = useMemo(() => (idMateria ?? '').toString(), [idMateria]);

  // `useMemo` para buscar la materia correspondiente al ID.
  const materia = useMemo(
    () => materias.find((m) => String(m.id) === idMat),
    [idMat]
  );

  // `useMemo` para filtrar los estudiantes que tienen asignada esta materia.
  const estudiantesInscritos = useMemo<Estudiante[]>(
    () => estudiantes.filter((e) => (e.materiasAsignadas ?? []).includes(idMat)),
    [idMat]
  );

  // `useMemo` para filtrar los resultados de homologación que corresponden a esta materia.
  const resultadosDeMateria = useMemo<Resultado[]>(
    () => resultados.filter((r) => String(r.materiaId) === idMat),
    [idMat]
  );

  // --- Estadísticas ---
  // `useMemo` para calcular el promedio de notas de la materia.
  const promedio = useMemo(() => {
    if (!resultadosDeMateria.length) return 0;
    const total = resultadosDeMateria.reduce((sum, r) => sum + (r.nota ?? 0), 0);
    return Math.round(total / resultadosDeMateria.length);
  }, [resultadosDeMateria]);

  // `useMemo` para contar el número de estudiantes aprobados.
  const aprobados = useMemo(
    () => resultadosDeMateria.filter((r) => (r.nota ?? 0) >= 70).length,
    [resultadosDeMateria]
  );

  // Muestra una página de error si la materia no se encuentra.
  if (!materia) {
    return (
      <div className="p-8 text-white">
        Materia con ID "<span className="text-cyan-300">{idMat || '(vacío)'}</span>" no encontrada.
        <div className="mt-4">
          <button
            onClick={() => navigate(-1)}
            className="group inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-2.5 font-semibold text-slate-900 hover:bg-cyan-400"
          >
            <IoArrowBack /> Volver
          </button>
        </div>
      </div>
    );
  }

  // Manejador del clic para el botón de descarga.
  const handleDownload = () => {
    console.log('Descargando datos...', { materia, estudiantesInscritos, resultadosDeMateria });
    alert('Funcionalidad de descarga en desarrollo. Revisa la consola para ver los datos.');
  };

  // Retorna la estructura principal de la página.
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-[#02013A] to-[#000085] p-4 text-white">
      <div className="w-full max-w-screen-2xl rounded-3xl border border-slate-800 bg-slate-900/30 p-8 shadow-2xl backdrop-blur-xl">
        <header className="mb-8">
          {/* Botón para volver a la página anterior. */}
          <button
            onClick={() => navigate(-1)}
            className="group mb-4 flex items-center gap-2 text-slate-400 hover:text-cyan-400"
          >
            <IoArrowBack />
            <span>Volver a la Lista de Materias</span>
          </button>
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              {/* Título principal con el nombre de la materia. */}
              <h1 className="text-3xl font-bold">{materia.nombre}</h1>
              <p className="mt-1 text-slate-400">Resultados y estadísticas del curso.</p>
            </div>
            {/* Botón para descargar el reporte. */}
            <button
              onClick={handleDownload}
              className="group flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-2.5 font-semibold text-slate-900"
            >
              <FiDownload /> Descargar Reporte de Materia
            </button>
          </div>
        </header>

        {/* Sección de estadísticas. */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Tarjetas de estadísticas. */}
          <StatCard icon={FiUsers} label="Estudiantes Inscritos" value={estudiantesInscritos.length} />
          <StatCard icon={FiBarChart2} label="Promedio del Curso" value={`${promedio}%`} />
          <StatCard icon={FiCheckCircle} label="Aprobados" value={aprobados} />
          {/* Calcula los reprobados restando los aprobados del total. */}
          <StatCard icon={FiXCircle} label="Reprobados" value={resultadosDeMateria.length - aprobados} />
        </div>

        {/* Sección de la tabla de resultados. */}
        <main className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/50">
          <table className="w-full text-left">
            {/* Encabezado de la tabla. */}
            <thead className="border-b border-slate-800 text-sm uppercase text-slate-400">
              <tr>
                <th className="p-4">Estudiante</th>
                <th className="p-4">Correo</th>
                <th className="p-4">Nota Final</th>
                <th className="p-4">Estado</th>
              </tr>
            </thead>
            {/* Cuerpo de la tabla. */}
            <tbody className="divide-y divide-slate-800">
              {/* Mapea sobre la lista de estudiantes inscritos y renderiza un `StudentResultRow` para cada uno. */}
              {estudiantesInscritos.map((est) => {
                // Busca el resultado del estudiante actual para pasarlo al componente de la fila.
                const resultado = resultadosDeMateria.find((r) => String(r.studentId) === String(est.id));
                return <StudentResultRow key={est.id} estudiante={est} resultado={resultado} />;
              })}
            </tbody>
          </table>
        </main>
      </div>
    </div>
  );
};

export default SubjectDetailAdmin;