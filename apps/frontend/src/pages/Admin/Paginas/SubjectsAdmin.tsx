import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiMenu } from 'react-icons/fi';
import { escuelas, programas, materias } from '../../../types/mockData'; 

// Se importan los componentes de las vistas
import ResultadosMaterias from '@/components/Admin/SubjectsGrades'; 
import DefaultviewSubject from '@/components/Admin/DefaultviewSubjects'; 
import StudentRegistry from '@/components/Admin/StudentRegistry'; 


// --- COMPONENTE PRINCIPAL DE LA PÁGINA ---
const SubjectsAdmin = () => {
  const { idEscuela, idPrograma } = useParams<{ idEscuela: string, idPrograma: string }>();
  const navigate = useNavigate();

  const escuela = escuelas.find(e => e.id === Number(idEscuela));
  const programa = programas.find(p => p.id === Number(idPrograma));
  // Esta es la lista de materias que se pasará al componente hijo
  const materiasDelPrograma = materias.filter(m => m.programaId === Number(idPrograma));
  
  const [vista, setVista] = useState('inicio');

  if (!escuela || !programa || !idEscuela || !idPrograma) { 
    return ( 
      <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-8">
        <h1 className="text-4xl font-bold mb-4">Información no encontrada</h1>
        <p className="text-gray-400 mb-8">No pudimos encontrar el programa o la escuela que buscas.</p>
      </div> 
    ); 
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
        
        <div className="mb-8">
          <div className="text-sm text-gray-400 mb-2">
            <span className="cursor-pointer hover:text-cyan-400 transition-colors" onClick={() => navigate(`/escuela/${idEscuela}`)}> {escuela.nombre} </span>
            <span className="mx-2 text-gray-600">&gt;</span>
            <span className="text-white font-medium">{programa.nombre}</span>
          </div>
          
        </div>
        
        <div className="flex items-center gap-2 mb-8 p-1.5 bg-slate-800/60 rounded-xl max-w-2xl mx-auto">
          <button onClick={() => setVista('resultados')} className={`border-1 w-full px-6 py-3 font-bold text-md rounded-lg transition-all duration-300 ${vista === 'resultados' ? 'bg-[#006CF8] text-white shadow-lg shadow-cyan-500/20' : 'text-gray-400 hover:bg-slate-700/50'}`}>
            Ver Resultados
          </button>
          <button onClick={() => setVista('registro')} className={`border-1 w-full px-6 py-3 font-bold text-md rounded-lg transition-all duration-300 ${vista === 'registro' ? 'bg-[#006CF8] text-white shadow-lg shadow-cyan-500/20' : 'text-gray-400 hover:bg-slate-700/50'}`}>
            Registro Estudiante
          </button>
        </div>
        
        {vista === 'inicio' && ( 
          <DefaultviewSubject
            materiasDelPrograma={materiasDelPrograma}
            idEscuela={idEscuela}
            idPrograma={idPrograma}
          />
        )}

        {vista === 'registro' && <StudentRegistry />}

        {vista === 'resultados' && (
          <ResultadosMaterias 
            materiasDelPrograma={materiasDelPrograma}
            idEscuela={idEscuela}
            idPrograma={idPrograma}
          />
        )}
      </div>
    </div>
  );
};

export default SubjectsAdmin;
