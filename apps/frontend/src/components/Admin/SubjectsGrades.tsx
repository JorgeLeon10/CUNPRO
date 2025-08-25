import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiChevronDown } from 'react-icons/fi';
import type { Materia } from '../../types/mockData'; // Asegúrate que la ruta sea correcta

// --- COMPONENTE DE FILA (HIJO) ---
const MateriaRow = ({ materia, index, idEscuela, idPrograma }: { materia: Materia, index: number, idEscuela: string, idPrograma: string }) => {
    const navigate = useNavigate();
    const [isMounted, setIsMounted] = useState(false);
    useEffect(() => { const timer = setTimeout(() => setIsMounted(true), 50 * index); return () => clearTimeout(timer); }, [index]);
    
    const handleContinue = (e: React.MouseEvent) => { 
        e.stopPropagation(); 
        navigate(`/escuela/${idEscuela}/programa/${idPrograma}/materia/${materia.id}`);
    };

    const stats = [ { label: "Malla", value: materia.malla }, { label: "Código", value: materia.codigo }, { label: "Créditos", value: materia.creditos }, { label: "Preguntas", value: materia.preguntas }, ];
    
    return ( 
        <div className={`group relative flex flex-col lg:flex-row lg:items-center justify-between p-5 rounded-2xl transition-all duration-300 ease-in-out bg-slate-800/50 border border-slate-700 hover:-translate-y-1 hover:shadow-xl hover:shadow-cyan-500/10 ${isMounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
            <h3 className="text-lg font-semibold text-white mb-4 lg:mb-0 lg:flex-1">{materia.nombre}</h3>
            <div className="flex items-center gap-4">
                <div className="hidden md:flex items-center gap-3 text-sm">
                    {stats.map(stat => (
                        <div key={stat.label} className="text-center bg-[#006CF8]/15 rounded-full px-4 py-2">
                            <span className="font-bold text-white">{stat.value}</span>
                            <span className="text-white ml-1.5">{stat.label}</span>
                        </div>
                    ))}
                </div>
                <button onClick={handleContinue} className="w-full md:w-auto py-3 px-6 rounded-lg font-semibold text-white transition-all duration-300 bg-[#006CF8]/60 hover:from-blue-500 hover:to-cyan-400 hover:shadow-lg hover:shadow-cyan-500/50">
                    Continuar
                </button>
            </div>
        </div> 
    );
};


// --- COMPONENTE PRINCIPAL DE LA VISTA DE RESULTADOS ---
interface ResultadosMateriasProps {
    materiasDelPrograma: Materia[];
    idEscuela: string;
    idPrograma: string;
}

const ResultadosMaterias = ({ materiasDelPrograma, idEscuela, idPrograma }: ResultadosMateriasProps) => {
    const [semestreSeleccionado, setSemestreSeleccionado] = useState('');

    if (!materiasDelPrograma) {
        return (
            <div className="text-center py-16 px-6 rounded-2xl bg-slate-800/50 border border-slate-700">
                <h3 className="text-2xl font-semibold text-white">Cargando materias...</h3>
            </div>
        );
    }

    const semestresDisponibles = [...new Set(materiasDelPrograma.map(m => m.semestre))].sort((a, b) => a - b);
    
    const materiasFiltradas = semestreSeleccionado 
        ? materiasDelPrograma.filter(m => m.semestre === Number(semestreSeleccionado)) 
        : materiasDelPrograma;

    return (
        <main>
            <div className="relative mb-6 w-full max-w-xs">
                <select 
                    value={semestreSeleccionado}
                    onChange={(e) => setSemestreSeleccionado(e.target.value)}
                    className="w-full appearance-none bg-slate-800/80 border border-slate-700 rounded-lg py-3 pl-4 pr-10 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all"
                >
                    <option value="">Todos los semestres</option>
                    {semestresDisponibles.map(sem => ( <option key={sem} value={sem}>Semestre {sem}</option>))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-400">
                    <FiChevronDown className="w-5 h-5" />
                </div>
            </div>

            <div className="space-y-4">
                {materiasFiltradas.length > 0 ? (
                    materiasFiltradas.map((materia, index) => (
                        <MateriaRow 
                            key={materia.id} 
                            materia={materia} 
                            index={index} 
                            idEscuela={idEscuela}
                            idPrograma={idPrograma}
                        />
                    ))
                ) : (
                    <div className="text-center py-16 px-6 rounded-2xl bg-slate-800/50 border border-slate-700">
                        <h3 className="text-2xl font-semibold text-white">Sin Materias</h3>
                        <p className="text-gray-400 mt-2">
                            {semestreSeleccionado ? "No se encontraron materias para este semestre." : "No hay materias registradas para este programa."}
                        </p>
                    </div>
                )}
            </div>
        </main>
    );
};

export default ResultadosMaterias;
