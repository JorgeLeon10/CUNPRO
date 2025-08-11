import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Bienvenida from './Bienvenida';
import ContenedorPreguntas from './Preguntas/ContenedorPreguntas'; 

const MateriaView = () => {
  const { idMateria } = useParams();
  const navigate = useNavigate();
  const [fase, setFase] = useState<'bienvenida' | 'preguntas'>('bienvenida');

  const preguntas = [
    {
      id: '1',
      tipo: 'interactiva' as const,
      enunciado: 'Ordena el circuito económico correctamente',
      opciones: [
        { id: 'produccion', label: 'Producción', icon: '/icons/prod.svg' },
        { id: 'distribucion', label: 'Distribución', icon: '/icons/dist.svg' },
        { id: 'consumo', label: 'Consumo', icon: '/icons/cons.svg' },
      ],
      respuestaCorrecta: ['produccion', 'distribucion', 'consumo'],
    },
    {
      id: '2',
      tipo: 'multiple' as const,
      enunciado: '¿Cuál es el resultado de 2 + 2?',
      opciones: ['3', '4', '5'],
      respuestaCorrecta: '4',
    },
    {
      id: '3',
      tipo: 'caso' as const,
      enunciado: '¿Qué debe hacer el estudiante ante esta situación?',
      texto: 'Durante una reunión se presentan datos contradictorios sobre economía...',
      opciones: [
        'Aceptar todo sin cuestionar',
        'Interpretar críticamente los datos',
        'Ignorar la situación',
      ],
      respuestaCorrecta: 'Interpretar críticamente los datos',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0b0046] to-[#0a1a2f] text-white p-6">
      {fase === 'bienvenida' && (
        <Bienvenida
          materiaId={idMateria}
          onContinue={() => setFase('preguntas')}
          onBack={() => navigate(-1)}
        />
      )}

      {fase === 'preguntas' && <ContenedorPreguntas preguntas={preguntas} />}
    </div>
  );
};

export default MateriaView;