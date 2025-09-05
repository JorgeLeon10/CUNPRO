// apps/frontend/src/pages/Admin/Paginas/SubjectDetailAdmin.tsx
import React, { useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiDownload, FiBarChart2, FiUsers, FiCheckCircle, FiXCircle } from 'react-icons/fi';
import { IoArrowBack } from 'react-icons/io5';

import { materias, estudiantes, resultados } from '../../../types/mockData';

import type { ProgramCode, Estudiante, Resultado } from '../../../types/academico';

import { exportMateriaReporteXLSX } from '@/types/exportExcel';

// --- TARJETA DE ESTADÍSTICA ---
const StatCard = ({
  icon: Icon,
  label,
  value,
}: { icon: React.ElementType; label: string; value: string | number }) => (
  <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
    <div className="flex items-center gap-4">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-400/10 text-cyan-400">
        <Icon size={20} />
      </div>
      <div>
        <p className="text-2xl font-bold text-white">{value}</p>
        <p className="text-sm text-slate-400">{label}</p>
      </div>
    </div>
  </div>
);

const SubjectDetailAdmin: React.FC = () => {
  type Row = {
    id: string;
    nombre: string;
    apellido: string;
    email: string;
    programCode: ProgramCode | '';
    notaFinal: number | null;
    estado: 'Aprobado' | 'Reprobado' | 'Pendiente';
  };

  const { idMateria } = useParams<{ idMateria: string }>();
  const navigate = useNavigate();
  const idMat = useMemo(() => (idMateria ?? '').toString(), [idMateria]);

  const materia = useMemo(
    () => materias.find((m) => String(m.id) === idMat),
    [idMat]
  );

  const estudiantesInscritos = useMemo<Estudiante[]>(
    () =>
      estudiantes.filter((e) =>
        (e.materiasAsignadas ?? []).some((mid) => String(mid) === idMat)
      ),
    [idMat]
  );

  const resultadosDeMateria = useMemo<Resultado[]>(
    () => resultados.filter((r) => String(r.materiaId) === idMat),
    [idMat]
  );

  const rows = useMemo<Row[]>(() => {
    return estudiantesInscritos.map((st) => {
      const r = resultadosDeMateria.find((x) => x.studentId === st.id);
      const nota = typeof r?.nota === 'number' ? Math.round(r!.nota) : null;
      const estado: Row['estado'] =
        nota === null ? 'Pendiente' : nota >= 70 ? 'Aprobado' : 'Reprobado';

      return {
        id: st.id,
        nombre: st.nombre,
        apellido: st.apellido,
        email: st.email,
        programCode: (st.programCode ?? '') as Row['programCode'],
        notaFinal: nota,
        estado,
      };
    });
  }, [estudiantesInscritos, resultadosDeMateria]);

  const promedio = useMemo(() => {
    if (!resultadosDeMateria.length) return 0;
    const total = resultadosDeMateria.reduce((sum, r) => sum + (r.nota ?? 0), 0);
    return Math.round(total / resultadosDeMateria.length);
  }, [resultadosDeMateria]);

  const aprobados = useMemo(
    () => resultadosDeMateria.filter((r) => (r.nota ?? 0) >= 70).length,
    [resultadosDeMateria]
  );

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

  const handleDownloadXlsx = async () => {
    await exportMateriaReporteXLSX(materia, estudiantes, resultados);
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-[#02013A] to-[#000085] p-4 text-white">
      <div className="w-full max-w-screen-2xl rounded-3xl border border-slate-800 bg-slate-900/30 p-8 shadow-2xl backdrop-blur-xl">
        <header className="mb-8">
          <button
            onClick={() => navigate(-1)}
            className="group mb-4 flex items-center gap-2 text-slate-400 hover:text-cyan-400"
          >
            <IoArrowBack />
            <span>Volver a la Lista de Materias</span>
          </button>
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-3xl font-bold">{materia.nombre}</h1>
              <p className="mt-1 text-slate-400">Resultados y estadísticas del curso.</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={handleDownloadXlsx}
                className="group flex items-center gap-2 rounded-lg bg-emerald-500 px-5 py-2.5 font-semibold text-slate-900 hover:bg-emerald-400"
              >
                <FiDownload /> Descargar XLSX
              </button>
            </div>
          </div>
        </header>

        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={FiUsers} label="Estudiantes Inscritos" value={estudiantesInscritos.length} />
          <StatCard icon={FiBarChart2} label="Promedio del Curso" value={`${promedio}%`} />
          <StatCard icon={FiCheckCircle} label="Aprobados" value={aprobados} />
          <StatCard icon={FiXCircle} label="Reprobados" value={resultadosDeMateria.length - aprobados} />
        </div>

        <main className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/50">
          <table className="w-full text-sm">
            <thead className="border-b border-white/10">
              <tr>
                <th className="py-3 px-4 text-left">Estudiante</th>
                <th className="py-3 px-4 text-left">Correo</th>
                <th className="py-3 px-4 text-left">Nivel</th>
                <th className="py-3 px-4 text-left">Nota final</th>
                <th className="py-3 px-4 text-left">Estado</th>
              </tr>
            </thead>

            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-white/60">
                    Sin inscritos
                  </td>
                </tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.id} className="border-b border-white/5">
                    <td className="py-3 px-4">
                      {r.nombre} {r.apellido}
                    </td>
                    <td className="py-3 px-4">{r.email}</td>
                    <td className="py-3 px-4">
                      {r.programCode === '1TC01'
                        ? 'Técnico'
                        : r.programCode === '1GC01'
                        ? 'Tecnólogo'
                        : 'Profesional'}
                    </td>
                    <td className="py-3 px-4">
                      {r.notaFinal === null ? '—' : `${r.notaFinal}%`}
                    </td>
                    <td className="py-3 px-4">
                      {r.estado === 'Aprobado' && (
                        <span className="inline-flex items-center rounded-full bg-emerald-600/10 text-emerald-400 px-2 py-0.5">
                          Aprobado
                        </span>
                      )}
                      {r.estado === 'Reprobado' && (
                        <span className="inline-flex items-center rounded-full bg-rose-600/10 text-rose-400 px-2 py-0.5">
                          Reprobado
                        </span>
                      )}
                      {r.estado === 'Pendiente' && (
                        <span className="inline-flex items-center rounded-full bg-amber-600/10 text-amber-400 px-2 py-0.5">
                          Pendiente
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </main>
      </div>
    </div>
  );
};

export default SubjectDetailAdmin;
