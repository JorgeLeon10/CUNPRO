// apps/frontend/src/pages/Admin/Paginas/StudentDetailAdmin.tsx
// Importa React y el hook `useMemo` para memorizar valores.
import React, { useMemo } from "react";
// Importa `useParams` para obtener el ID de la URL y `useNavigate` para la navegación.
import { useParams, useNavigate } from "react-router-dom";
// Importa íconos.
import { FiDownload } from "react-icons/fi";
import { IoArrowBack } from "react-icons/io5";

// Importa datos de prueba para simular una base de datos.
import {
  estudiantes,
  materias,
  resultados,
  admins,
} from "../../../types/mockData";
// Importa el tipo de dato `Materia` y las etiquetas de los programas.
import {
  PROGRAM_LABEL,
  type Materia as TMateria,
} from "../../../types/academico";
// Importa funciones utilitarias.
import { sumCreditsByMateriaId } from "@/types/credits";
import { exportEstudianteReporteXLSX } from "@/types/exportExcel";

// Define el componente principal de la página.
const StudentDetailAdmin: React.FC = () => {
  // Obtiene el `idEstudiante` de los parámetros de la URL.
  const { idEstudiante } = useParams<{ idEstudiante: string }>();
  // Hook para manejar la navegación programática.
  const navigate = useNavigate();

  // Usa `useMemo` para encontrar al estudiante.
  // Esto previene que se busque al estudiante en cada re-renderizado, a menos que el `idEstudiante` cambie.
  const estudiante = useMemo(
    () => estudiantes.find((e) => String(e.id) === idEstudiante),
    [idEstudiante], // Dependencia: se ejecuta solo si el ID de la URL cambia.
  );

  // Busca al administrador que creó el estudiante. Se memoriza para optimización.
  const creador = useMemo(
    () =>
      estudiante
        ? (admins.find((a) => a.id === estudiante.createdByUserId) ?? null)
        : null,
    [estudiante], // Dependencia: se ejecuta solo si el objeto `estudiante` cambia.
  );

  // Calcula el total de créditos del estudiante.
  // Usa `useMemo` para evitar recalcular los créditos en cada render.
  const totalCreditos = useMemo(() => {
    if (!estudiante) return 0;
    return (
      estudiante.totalCredits ??
      sumCreditsByMateriaId(estudiante.materiasAsignadas ?? [], materias)
    );
  }, [estudiante]); // Dependencia: se ejecuta solo si el objeto `estudiante` cambia.

  // Filtra los resultados de las materias que corresponden al estudiante. Se memoriza.
  const resultadosDelEstudiante = useMemo(() => {
    if (!estudiante) return [];
    return resultados.filter(
      (r) => String(r.studentId) === String(estudiante.id),
    );
  }, [estudiante]);

  // Filtra las materias asignadas al estudiante. Se memoriza.
  const materiasAsignadas = useMemo(() => {
    if (!estudiante) return [] as TMateria[];
    return materias.filter((m) =>
      (estudiante.materiasAsignadas ?? []).includes(m.id),
    );
  }, [estudiante]);

  // Agrupa las materias asignadas por semestre.
  // `reduce` se usa para iterar sobre el array y crear un objeto con las materias agrupadas.
  const materiasAgrupadas = useMemo(() => {
    return materiasAsignadas.reduce(
      (acc, m) => {
        (acc[m.semestre] ||= []).push(m);
        return acc;
      },
      {} as Record<number, TMateria[]>,
    );
  }, [materiasAsignadas]); // Dependencia: se ejecuta solo si las materias asignadas cambian.

  // Formatea la fecha de creación del estudiante de forma legible.
  const fechaCreacionLegible = useMemo(() => {
    if (!estudiante?.createdAt) return "—";
    try {
      const d = new Date(estudiante.createdAt);
      return d.toLocaleString();
    } catch {
      return String(estudiante.createdAt);
    }
  }, [estudiante]);

  // Función para manejar la descarga del reporte en formato XLSX.
  // Se llama cuando el usuario hace clic en el botón.
  const handleDownloadXlsx = async () => {
    if (!estudiante) return;
    await exportEstudianteReporteXLSX(estudiante, materias, resultados, admins);
  };

  // Renderizado condicional: muestra un mensaje de error si el estudiante no se encuentra.
  if (!estudiante) {
    return (
      <div className="p-8 text-white">
        Estudiante con ID "{idEstudiante}" no encontrado.
      </div>
    );
  }

  // Renderiza la interfaz de usuario con los datos del estudiante.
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
            <span>Volver a la Lista de Estudiantes</span>
          </button>

          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              {/* Muestra el nombre completo del estudiante. */}
              <h1 className="text-3xl font-bold">
                {estudiante.nombre} {estudiante.apellido}
              </h1>

              {/* Muestra detalles del estudiante como programa y créditos. */}
              <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-slate-300">
                <span className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1">
                  <strong className="font-semibold text-cyan-300">
                    Programa:
                  </strong>
                  <span className="font-mono">
                    {estudiante.programCode ?? "—"}
                  </span>
                  {estudiante.programCode && (
                    <span className="opacity-80">
                      ({PROGRAM_LABEL[estudiante.programCode]})
                    </span>
                  )}
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1">
                  <strong className="font-semibold text-emerald-300">
                    Créditos:
                  </strong>
                  <span>{totalCreditos}</span>
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-slate-600/50 bg-slate-800/60 px-3 py-1">
                  <strong className="font-semibold text-slate-200">
                    Creado por:
                  </strong>
                  <span>{creador?.name ?? "—"}</span>
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-slate-600/50 bg-slate-800/60 px-3 py-1">
                  <strong className="font-semibold text-slate-200">
                    Fecha:
                  </strong>
                  <span>{fechaCreacionLegible}</span>
                </span>
              </div>
              <p className="mt-2 text-slate-400">
                Reporte de Proceso de Homologación
              </p>
            </div>

            {/* Botón para descargar el reporte. */}
            <button
              onClick={handleDownloadXlsx}
              className="group inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-5 py-2.5 font-semibold text-slate-900 hover:bg-emerald-400"
            >
              <FiDownload />
              Descargar XLSX
            </button>
          </div>
        </header>

        <main className="space-y-6">
          {/* Mapea sobre los semestres agrupados para crear secciones. */}
          {Object.entries(materiasAgrupadas).map(([semestre, ms]) => (
            <section key={semestre}>
              <h2 className="mb-3 text-xl font-bold text-cyan-400">
                Semestre {semestre}
              </h2>
              <div className="space-y-3">
                {ms.map((materia) => {
                  const resultado = resultadosDelEstudiante.find(
                    (r) => r.materiaId === materia.id,
                  );
                  const nota = resultado?.nota ?? null;
                  const estado =
                    typeof nota === "number"
                      ? nota >= 70
                        ? "Aprobado"
                        : "Reprobado"
                      : "Pendiente";

                  return (
                    // Fila de la materia
                    <div
                      key={materia.id}
                      className="grid grid-cols-1 gap-3 rounded-lg bg-slate-800/50 p-4 sm:grid-cols-5"
                    >
                      {/* Detalles de la materia */}
                      <div className="sm:col-span-2">
                        <div className="font-medium text-white">
                          {materia.nombre}
                        </div>
                        <div className="mt-1 text-xs text-slate-400">
                          Código:{" "}
                          <span className="text-slate-300">
                            {materia.codigo}
                          </span>
                          {" • "}Malla:{" "}
                          <span className="text-slate-300">
                            {materia.malla}
                          </span>
                          {" • "}Créditos:{" "}
                          <span className="text-slate-300">
                            {materia.creditos}
                          </span>
                        </div>
                      </div>
                      {/* Nota de la materia */}
                      <div className="flex items-center justify-center text-sm font-bold">
                        {typeof nota === "number" ? `${nota}%` : "N/A"}
                      </div>
                      {/* Estado de la materia (aprobado, reprobado, etc.) */}
                      <div
                        className={`flex items-center justify-center text-sm font-semibold ${
                          estado === "Aprobado"
                            ? "text-emerald-400"
                            : estado === "Reprobado"
                              ? "text-red-400"
                              : "text-slate-300"
                        }`}
                      >
                        {estado}
                      </div>
                      <div className="flex items-center justify-end" />
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </main>
      </div>
    </div>
  );
};

export default StudentDetailAdmin;
