// src/pages/Dashboard/Materias/MateriaView.tsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import ContenedorPreguntas from './ContenedorPreguntas';
import Bienvenida from './Bienvenida';
import { getMateriaConfig, type MateriaConfig } from '../../../services/semestres.config';

// --- Vistas de Transición  ---
const FinDeRachaView = ({ rachaActual, totalRachas, onContinuar }: { rachaActual: number; totalRachas: number; onContinuar: () => void; }) => (
  <div className="text-center text-white p-10 flex flex-col items-center justify-center h-full">
    <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}>
      <h1 className="text-4xl font-bold mb-4">¡Racha {rachaActual} de {totalRachas} completada!</h1>
      <p className="mb-2 text-lg text-white/80">Te demoraste: 3 minutos y 45 segundos.</p>
      <p className="mb-8 text-lg text-white/80">¡Prepárate para el siguiente desafío!</p>
      <button 
        onClick={onContinuar} 
        className="bg-green-500 px-8 py-3 rounded-full font-bold text-lg hover:bg-green-600 transition-transform hover:scale-105"
      >
        Siguiente Racha
      </button>
    </motion.div>
  </div>
);

const FinDeMateriaView = () => (
    <div className="text-center text-white p-10 flex flex-col items-center justify-center h-full">
      <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}>
        <h1 className="text-5xl font-bold mb-4">¡Felicidades!</h1>
        <p className="text-xl text-white/80">Has completado todas las rachas de esta materia.</p>
      </motion.div>
    </div>
);

// --- Componente Principal  ---
export default function MateriaView() {
  const { idMateria } = useParams();
  const navigate = useNavigate();
  
  const [materia, setMateria] = useState<MateriaConfig | null>(null);
  const [rachaActualIndex, setRachaActualIndex] = useState(0);
  const [fase, setFase] = useState<'cargando' | 'bienvenida' | 'en-racha' | 'fin-racha' | 'fin-materia' | 'error'>('cargando');

  useEffect(() => {
    if (!idMateria) {
      setFase('error');
      return; // Detenemos la ejecución si no hay ID
    }

    const materiaData = getMateriaConfig(idMateria);
    if (materiaData) {
      setMateria(materiaData);
      setFase('bienvenida');
    } else {
      setFase('error');
    }
  }, [idMateria]);

  const handleRachaCompleta = () => {
    if (materia && rachaActualIndex < materia.rachas.length - 1) {
      setFase('fin-racha');
    } else {
      setFase('fin-materia');
    }
  };

  const handleSiguienteRacha = () => {
    setRachaActualIndex(prev => prev + 1);
    setFase('en-racha');
  };

  const renderContent = () => {
    if (fase === 'cargando') return <div className="text-white text-center">Cargando materia...</div>;
    if (fase === 'error' || !materia) return <div className="text-white text-center">Error: Materia no encontrada.</div>;

    const rachaActual = materia.rachas[rachaActualIndex];

    switch (fase) {
      case 'bienvenida':
        return (
          <Bienvenida
            materiaId={idMateria}
            onContinue={() => setFase('en-racha')}
            onBack={() => navigate(-1)}
          />
        );
      case 'en-racha':
        return (
          <ContenedorPreguntas
            key={rachaActual.id}
            preguntas={rachaActual.preguntas}
            onRachaCompleta={handleRachaCompleta}
          />
        );
      case 'fin-racha':
        return (
          <FinDeRachaView
            rachaActual={rachaActualIndex + 1}
            totalRachas={materia.rachas.length}
            onContinuar={handleSiguienteRacha}
          />
        );
      case 'fin-materia':
        return <FinDeMateriaView />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] text-white p-6">
      {renderContent()}
    </div>
  );
}
