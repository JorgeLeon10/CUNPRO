// src/pages/Dashboard/Materias/MateriaView.tsx
import React from 'react';
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ContenedorPreguntas from '../ContenedorPreguntas';
import Bienvenida from '../Bienvenida';
import { getMateriaConfig, type MateriaConfig } from '../../../../services/semestres.config';
import RachaIntermedia from './Rachaintermedia';
import RachaFinal from './Rachafinal';
import { TODOS_LOS_MINIJUEGOS, type TipoMinijuego } from '../Minijuegos/minijuego.registry';

export default function MateriaView() {
  const { idMateria } = useParams();
  const navigate = useNavigate();
  
  const [materia, setMateria] = useState<MateriaConfig | null>(null);
  const [rachaActualIndex, setRachaActualIndex] = useState(0);
  const [fase, setFase] = useState<'cargando' | 'bienvenida' | 'en-racha' | 'fin-racha' | 'fin-materia' | 'error'>('cargando');

  // CAMBIO 2: Se añaden los estados para gestionar los minijuegos
  const [juegosDisponibles, setJuegosDisponibles] = useState<TipoMinijuego[]>(TODOS_LOS_MINIJUEGOS);
  const [juegoDeEstaRacha, setJuegoDeEstaRacha] = useState<TipoMinijuego | null>(null);

  useEffect(() => {
    if (!idMateria) {
      setFase('error');
      return;
    }
    const materiaData = getMateriaConfig(idMateria);
    if (materiaData) {
      setMateria(materiaData);
      setFase('bienvenida');
    } else {
      setFase('error');
    }
  }, [idMateria]);

  // CAMBIO 3: Se implementa la lógica inteligente para seleccionar un minijuego
  const handleRachaCompleta = () => {
    if (materia && rachaActualIndex < materia.rachas.length - 1) {
      let juegosNoJugados = [...juegosDisponibles];
      // Si ya se jugaron todos, se reinicia la lista para la siguiente vuelta
      if (juegosNoJugados.length === 0) {
        juegosNoJugados = TODOS_LOS_MINIJUEGOS;
      }
      
      // Elige un juego al azar de los que quedan disponibles
      const randomIndex = Math.floor(Math.random() * juegosNoJugados.length);
      const proximoJuego = juegosNoJugados[randomIndex];
      
      // Actualiza la lista de juegos disponibles para la próxima vez
      setJuegosDisponibles(juegosNoJugados.filter(j => j !== proximoJuego));
      setJuegoDeEstaRacha(proximoJuego);
      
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
        // CAMBIO 4: Se pasa el ID del minijuego seleccionado a la vista intermedia
        return (
          <RachaIntermedia
            rachaActual={rachaActualIndex + 1}
            totalRachas={materia.rachas.length}
            onContinuar={handleSiguienteRacha}
            minijuegoId={juegoDeEstaRacha!} // El '!' asegura a TypeScript que no será null
          />
        );
      case 'fin-materia':
        return <RachaFinal />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] text-white p-6 flex flex-col">
      {renderContent()}
    </div>
  );
}
