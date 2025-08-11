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
      enunciado: '¿Qué debe tener en cuenta un estudiante de economía ante esta situación?',
      contexto:
        'Durante una campaña electoral, un informe oficial dice que bajó el desempleo, pero otra fuente muestra aumento del empleo informal. ¿Cómo abordar las cifras?',
      opciones: [
        'La interpretación crítica de los datos…',
        'Confiar en cifras oficiales si se reconoce su origen…',
        'Los datos deben analizarse como construcción técnica…',
        'El desempleo puede verse menos prioritario con crecimiento del PIB…',
      ],
      respuestaCorrecta: 'La interpretación crítica de los datos…',
    },
    {
      id: '3',
      tipo: 'caso' as const,
      enunciado: '¿Qué debe hacer el estudiante ante esta situación?',
      texto: 'Durante una sesión del concejo municipal, se presenta un informe que afirma que gracias a nuevas políticas públicas, el nivel educativo de la ciudad ha mejorado considerablemente. Sin embargo, un análisis independiente revela que aunque ha aumentado la cobertura,  la calidad de la educación en muchas instituciones sigue siendo baja. Ante estos datos contradictorios, un grupo de estudiantes se propone investigar el verdadero impacto de las políticas educativas.',
      contextoAmpliado:
        'En economía, las cifras pueden ser interpretadas de distintas formas dependiendo de su contexto político, técnico y social. Es importante no solo confiar en los números, sino también analizar qué variables se están considerando, cómo se han recolectado los datos, y qué intereses pueden estar influyendo en la forma en que se comunican. Esta situación invita a reflexionar sobre la necesidad de un pensamiento crítico y la capacidad de análisis de fuentes diversas.',
      opciones: [
        'Verificar si el informe considera tanto cobertura como calidad educativa.',
        'Aceptar los datos del concejo como válidos, ya que provienen de una fuente oficial.',
        'Considerar que más estudiantes matriculados siempre significa mejor educación.',
        'Confiar en la prensa como única fuente de información objetiva sobre educación.',
      ],
      respuestaCorrecta: 'Interpretar críticamente los datos',
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] text-white p-6">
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