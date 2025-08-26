// src/pages/Dashboard/Materias/Preguntas/RachaFinal.tsx
import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import IconRegistry from '@/components/Ui/IconRegistry'; // Asegúrate que la ruta sea correcta

// CAMBIO: El nombre del componente ahora es RachaFinal
const RachaFinal = () => {
  const navigate = useNavigate();

  return (
    <div className="w-full h-full flex items-center justify-center p-4">
      <motion.div
        className="w-full max-w-2xl bg-slate-900/30 backdrop-blur-xl border border-orange-500/30 rounded-3xl p-8 text-center shadow-2xl"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, type: 'spring' }}
      >
        <motion.div 
          initial={{ scale: 0 }} 
          animate={{ scale: 1 }} 
          transition={{ delay: 0.2, type: 'spring', stiffness: 150 }}
        >
          <IconRegistry name="FaTrophy" className="text-7xl text-amber-400 mx-auto mb-4" />
        </motion.div>
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">¡Felicidades!</h1>
        <p className="text-lg text-white/70 mb-8">Has completado con éxito todas las rachas de esta materia.</p>

        <motion.button
          onClick={() => navigate('/dashboard')}
          className="bg-gradient-to-r from-orange-500 to-amber-600 text-white px-10 py-3 rounded-full font-bold text-lg shadow-lg shadow-orange-500/30"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          Volver al Dashboard
        </motion.button>
      </motion.div>
    </div>
  );
};

export default RachaFinal;
