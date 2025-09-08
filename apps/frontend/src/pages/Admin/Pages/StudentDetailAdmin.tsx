// src/pages/Admin/Paginas/StudentDetailAdmin.tsx
// Importa React y el hook `useMemo` para optimizar el rendimiento.
import React, { useMemo } from 'react';
// Importa los hooks de React Router para acceder a los parámetros de la URL y la navegación.
import { useParams, useNavigate } from 'react-router-dom';
// Importa los íconos de descarga y de flecha hacia atrás.
import { FiDownload } from 'react-icons/fi';
import { IoArrowBack } from 'react-icons/io5';
// Importa los datos de prueba de estudiantes, materias y resultados.
import { estudiantes, materias, resultados } from '../../../types/mockData';
// Importa el tipo de dato `Materia` para garantizar la tipado correcto.
import type { Materia } from '../../../types/academico';

// Define el componente principal `StudentDetailAdmin`.
const StudentDetailAdmin = () => {
  // `useParams` extrae el `idEstudiante` de la URL.
  const { idEstudiante } = useParams<{ idEstudiante: string }>();
  // `useNavigate` obtiene la función de navegación para volver a la página anterior.
  const navigate = useNavigate();

  // --- Lógica de Datos ---
  // Busca el objeto del estudiante en los datos de prueba usando el ID de la URL.
  const estudiante = estudiantes.find(e => String(e.id) === idEstudiante);

  // `useMemo` para memorizar los resultados de homologación del estudiante.
  // Solo se recalcula si cambia el objeto `estudiante`.
  const resultadosDelEstudiante = useMemo(() =>
    resultados.filter(r => String(r.studentId) === estudiante?.id), [estudiante]
  );
  
  // `useMemo` para memorizar las materias asignadas al estudiante.
  // Se filtra la lista de materias para incluir solo las que están en el array `materiasAsignadas` del estudiante.
  const materiasAsignadas = useMemo(() =>
    materias.filter(m => estudiante?.materiasAsignadas.includes(m.id)), [estudiante]
  );

  // Agrupa las materias asignadas por semestre usando `reduce`.
  // El resultado es un objeto donde las claves son los números de semestre y los valores son arrays de materias.
  const materiasAgrupadas = materiasAsignadas.reduce((acc, materia) => {
    const semestre = materia.semestre;
    // Crea un array para el semestre si no existe.
    if (!acc[semestre]) acc[semestre] = [];
    // Agrega la materia al array del semestre correspondiente.
    acc[semestre].push(materia);
    return acc;
  }, {} as Record<number, Materia[]>);

  // Muestra un mensaje de error si el estudiante no se encuentra.
  if (!estudiante) {
    return <div className="p-8 text-white">Estudiante con ID "{idEstudiante}" no encontrado.</div>;
  }

  // Manejador del clic para el botón de descarga.
  const handleDownload = () => { 
    // Muestra en consola los datos que se descargarían (simulado).
    console.log("Descargando reporte para:", estudiante.nombre, { materiasAsignadas, resultadosDelEstudiante });
    // Alerta al usuario que la funcionalidad está en desarrollo.
    alert("Funcionalidad de descarga en desarrollo."); 
  };

  // Retorna el JSX para la interfaz de usuario.
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-[#02013A] to-[#000085] p-4 text-white">
      <div className="w-full max-w-screen-2xl rounded-3xl border border-slate-800 bg-slate-900/30 p-8 shadow-2xl backdrop-blur-xl">
        <header className="mb-8">
          {/* Botón para volver a la página anterior. */}
          <button onClick={() => navigate(-1)} className="group mb-4 flex items-center gap-2 text-slate-400 hover:text-cyan-400">
            <IoArrowBack /><span>Volver a la Lista de Estudiantes</span>
          </button>
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              {/* Muestra el nombre del estudiante. */}
              <h1 className="text-3xl font-bold">{estudiante.nombre} {estudiante.apellido}</h1>
              <p className="mt-1 text-slate-400">Reporte de Proceso de Homologación</p>
            </div>
            {/* Botón de descarga. */}
            <button onClick={handleDownload} className="group flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-2.5 font-semibold text-slate-900">
              <FiDownload /> Descargar Reporte
            </button>
          </div>
        </header>

        <main className="space-y-6">
          {/* Mapea sobre los semestres agrupados para crear una sección por cada uno. */}
          {Object.entries(materiasAgrupadas).map(([semestre, materias]) => (
            <div key={semestre}>
              {/* Título del semestre. */}
              <h2 className="mb-3 text-xl font-bold text-cyan-400">Semestre {semestre}</h2>
              <div className="space-y-3">
                {/* Mapea sobre las materias de cada semestre. */}
                {materias.map(materia => {
                  // Busca el resultado de la materia actual para el estudiante.
                  const resultado = resultadosDelEstudiante.find(r => r.materiaId === materia.id);
                  // Determina la nota y el estado. Si no hay nota, se considera 'Pendiente'.
                  const nota = resultado?.nota ?? 'N/A';
                  const estado = typeof nota === 'number' ? (nota >= 70 ? 'Aprobado' : 'Reprobado') : 'Pendiente';
                  
                  return (
                    // Fila de la materia con su nota y estado.
                    <div key={materia.id} className="grid grid-cols-3 items-center rounded-lg bg-slate-800/50 p-4">
                      <span className="font-medium text-white">{materia.nombre}</span>
                      {/* Muestra la nota. */}
                      <span className={`text-center font-bold ${estado === 'Aprobado' ? 'text-green-400' : 'text-red-400'}`}>{typeof nota === 'number' ? `${nota}%` : 'N/A'}</span>
                      {/* Muestra el estado. */}
                      <span className={`text-right font-semibold ${estado === 'Aprobado' ? 'text-green-400' : 'text-red-400'}`}>{estado}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </main>
      </div>
    </div>
  );
};
export default StudentDetailAdmin;