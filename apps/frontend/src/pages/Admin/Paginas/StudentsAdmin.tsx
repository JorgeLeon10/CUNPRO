import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiMenu, FiDownload } from 'react-icons/fi';
// 👇 CAMBIO: Se importan todos los datos desde el archivo central
import { escuelas, programas, materias, estudiantes } from '../../../types/mockData'; // Asegúrate que la ruta sea correcta

// --- COMPONENTE DE FILA DE ESTUDIANTE ---
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const EstudianteRow = ({ estudiante, index }: { estudiante: any, index: number }) => {
    const [isMounted, setIsMounted] = useState(false);
    useEffect(() => {
        const timer = setTimeout(() => setIsMounted(true), 50 * index);
        return () => clearTimeout(timer);
    }, [index]);

    return (
        <>
            <div className={`p-4 transition-opacity duration-500 ${isMounted ? 'opacity-100' : 'opacity-0'}`}>{estudiante.id}</div>
            <div className={`p-4 transition-opacity duration-500 ${isMounted ? 'opacity-100' : 'opacity-0'}`}>{estudiante.nombre}</div>
            <div className={`p-4 transition-opacity duration-500 ${isMounted ? 'opacity-100' : 'opacity-0'}`}>{estudiante.correo}</div>
            <div className={`p-4 transition-opacity duration-500 ${isMounted ? 'opacity-100' : 'opacity-0'}`}>{estudiante.semestre}</div>
            <div className={`p-4 transition-opacity duration-500 ${isMounted ? 'opacity-100' : 'opacity-0'}`}>{estudiante.codigoMateria}</div>
            <div className={`p-4 flex justify-center items-center transition-opacity duration-500 ${isMounted ? 'opacity-100' : 'opacity-0'}`}>
                <button className="flex w-full md:w-auto py-3 px-6 rounded-lg font-semibold text-white transition-all duration-300 bg-[#006CF8] hover:from-white hover:to-cyan-400 hover:shadow-lg hover:shadow-cyan-500/50">
                    <FiDownload />
                    <span><span>Descargar</span></span>
                </button>
            </div>
        </>
    );
};

// --- COMPONENTE PRINCIPAL DE LA PÁGINA ---
const StudentsAdmin = () => {
    const { idEscuela, idPrograma, idMateria } = useParams<{ idEscuela: string, idPrograma: string, idMateria: string }>();
    const navigate = useNavigate();

    const escuela = escuelas.find(e => e.id === Number(idEscuela));
    const programa = programas.find(p => p.id === Number(idPrograma));
    const materia = materias.find(m => m.id === idMateria);

    if (!escuela || !programa || !materia) {
        return <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">Error: Datos no encontrados.</div>;
    }

    const userName = "Lopez Caro";
    const userInitials = userName.split(' ').map(n => n[0]).join('');

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#000085] to-[#02013A] text-gray-200 font-sans p-4 sm:p-6 lg:p-8">
            <div className="min-h-[95vh] rounded-3xl p-6 sm:p-8 border border-slate-800 bg-slate-800/30 backdrop-blur-lg">
                <header className="flex justify-between items-center mb-6">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-cyan-400 to-blue-500 flex items-center justify-center font-bold text-slate-900 text-lg">
                            {userInitials}
                        </div>
                        <div>
                            <p className="text-sm text-gray-400">Admin</p>
                            <h1 className="text-lg font-semibold">{userName}</h1>
                        </div>
                    </div>
                    <button className="p-2 text-gray-400 hover:text-white transition-colors"> <FiMenu size={28} /> </button>
                </header>

                <div className="mb-10">
                    <div className="text-sm text-gray-400 mb-2">
                        <span className="cursor-pointer hover:text-cyan-400" onClick={() => navigate(`/escuela/${idEscuela}`)}>{escuela.nombre}</span>
                        <span className="mx-2">&gt;</span>
                        <span className="cursor-pointer hover:text-cyan-400" onClick={() => navigate(`/escuela/${idEscuela}/programa/${idPrograma}`)}>{programa.nombre}</span>
                    </div>
                    <h2 className="text-4xl font-bold text-white text-center">{materia.nombre}</h2>
                </div>

                <main>
                    <div className="bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden">
                        <div className="grid grid-cols-[1fr_2.5fr_2.5fr_1fr_1fr_auto] items-center text-sm">
                            <div className="p-4 font-bold text-gray-400 border-b border-slate-600">ID</div>
                            <div className="p-4 font-bold text-gray-400 border-b border-slate-600">Nombre</div>
                            <div className="p-4 font-bold text-gray-400 border-b border-slate-600">Correo</div>
                            <div className="p-4 font-bold text-gray-400 border-b border-slate-600">Semestre</div>
                            <div className="p-4 font-bold text-gray-400 border-b border-slate-600">Código</div>
                            <div className="p-4 font-bold text-gray-400 border-b border-slate-600 text-center">Acción</div>

                            {estudiantes.map((estudiante, index) => (
                                <EstudianteRow key={estudiante.id} estudiante={estudiante} index={index} />
                            ))}
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default StudentsAdmin;
