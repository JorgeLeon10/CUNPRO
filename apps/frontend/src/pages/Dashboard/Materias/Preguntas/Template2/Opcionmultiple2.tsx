// src/pages/Dashboard/Materias/Preguntas/Plantilla2/OpcionMultipleV2.tsx
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useRive, Layout, Fit, Alignment } from '@rive-app/react-canvas';
import barraTiempoRiv from '@/assets/Rive/barradetiempo.riv';
import alejito from '@/assets/Rive/RiveTransversal/07_alejito_template2_casoEstudio.riv.riv'

// CAMBIO: Se añade 'enunciado' a las props
type Props = {
  enunciado: string; // Título principal
  contexto: string;  // Descripción larga
  pregunta: string;  // Pregunta directa
  opciones: string[];
  onChange: (value: string | null) => void;
  onValidityChange: (ok: boolean) => void;
};

// CAMBIO: Se actualiza la firma del componente
export default function OpcionMultipleV2({
  enunciado,
  contexto,
  pregunta,
  opciones,
  onChange,
  onValidityChange,
}: Props) {
  const [seleccion, setSeleccion] = useState<string | null>(null);

  const { RiveComponent: RiveBarraTiempo } = useRive({
    src: barraTiempoRiv,
    stateMachines: 'State Machine 1',
    autoplay: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
  });
  const { RiveComponent: RivePersonaje, rive: rivePersonajeInstance } = useRive({
    src: alejito,
    stateMachines: 'State Machine 1', // El nombre de tu máquina de estados
    autoplay: true, // Para que la animación de 'Intro' se reproduzca al cargar
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
  });

  const handleClickPersonaje = () => {
    // Buscamos los inputs de nuestra máquina de estados
    const inputs = rivePersonajeInstance?.stateMachineInputs('State Machine 1');
    if (inputs) {
      // Encontramos el trigger específico por su nombre ('Click')
      const trigger = inputs.find((input) => input.name === 'Click');
      // ¡Lo disparamos!
      trigger?.fire();
    }
  };

  useEffect(() => {
    onChange(seleccion);
    onValidityChange(!!seleccion);
  }, [seleccion, onChange, onValidityChange]);

  const opcionesIzquierda = opciones.slice(0, 2);
  const opcionesDerecha = opciones.slice(2, 4);

  return (
    <div className="w-full max-w-7xl mx-auto p-4 md:p-6 text-white font-inter flex flex-col">
      {/* 1. Barra de Progreso Rive */}
      <div className="w-full max-w-2xl mx-auto h-6 mb-6">
        <RiveBarraTiempo />
      </div>

      {/* CAMBIO: Se añade el enunciado como título principal */}
      <motion.h1 
        className="text-2xl md:text-4xl font-bold text-center mb-6 text-balance"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {enunciado}
      </motion.h1>

      {/* 2. Contexto Principal */}
      <motion.div
        className="w-full bg-white/10 border border-white/10 rounded-xl p-4 md:p-5 text-sm md:text-base text-white/90 text-pretty mb-4"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <p>{contexto}</p>
      </motion.div>

      {/* 3. Pregunta */}
      <motion.div
        className="w-full rounded-xl border border-blue-400/40 bg-blue-900/40 shadow-[0_0_40px_rgba(59,130,246,0.25)] p-4 md:p-6 mb-6"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <h2 className="text-center text-base md:text-xl font-bold text-blue-100 text-balance">
          {pregunta}
        </h2>
      </motion.div>

      {/* 4. Área de Interacción Responsiva */}
      <div className="w-full grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-stretch gap-5 md:gap-8">
        {/* Columna Izquierda de Respuestas */}
        <div className="flex flex-col gap-5 w-full">
          {opcionesIzquierda.map((op, i) => {
            const isSelected = seleccion === op;
            return (
              <motion.button
                key={`op-izq-${i}`}
                onClick={() => setSeleccion(op)}
                className={`relative flex-1 flex items-center justify-center rounded-xl p-4 text-center font-semibold border-2 transition-all duration-300 w-full text-sm ${
                  isSelected
                    ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white border-transparent shadow-lg shadow-orange-500/30'
                    : 'bg-white/5 border-white/10 text-white hover:bg-white/10'
                }`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.4 + i * 0.1 }}
                whileHover={{ scale: isSelected ? 1 : 1.03 }}
                whileTap={{ scale: 0.98 }}
              >
                <span className="text-pretty">{op}</span>
              </motion.button>
            );
          })}
        </div>

        {/* Personaje Central (oculto en móvil) */}
        <motion.div
          
        >
          <div 
            className="w-40 h-80 cursor-pointer" // Añadimos cursor-pointer para feedback visual
            onClick={handleClickPersonaje}
          >
            <RivePersonaje />
          </div>
        </motion.div>

        {/* Columna Derecha de Respuestas */}
        <div className="flex flex-col gap-5 w-full">
          {opcionesDerecha.map((op, i) => {
            const isSelected = seleccion === op;
            return (
              <motion.button
                key={`op-der-${i}`}
                onClick={() => setSeleccion(op)}
                className={`relative flex-1 flex items-center justify-center rounded-xl p-4 text-center font-semibold border-2 transition-all duration-300 w-full text-sm ${
                  isSelected
                    ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white border-transparent shadow-lg shadow-orange-500/30'
                    : 'bg-white/5 border-white/10 text-white hover:bg-white/10'
                }`}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.5 + i * 0.1 }}
                whileHover={{ scale: isSelected ? 1 : 1.03 }}
                whileTap={{ scale: 0.98 }}
              >
                <span className="text-pretty">{op}</span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}