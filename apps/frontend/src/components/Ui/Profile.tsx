import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMail, FiCreditCard, FiBriefcase, FiAward, FiGrid, FiX } from 'react-icons/fi';
import type { UserProfile } from '@/context/useAuth';
// Asegúrate de que la ruta a tu config sea la correcta


// Definimos las props que recibirá el componente
interface UserProfilePopoverProps {
  user: UserProfile | null;
  isOpen: boolean;
  onClose: () => void;
}

// Variantes de animación para una entrada y salida suave
const popoverVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 20 },
  visible: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.2, ease: 'easeOut' } },
  exit: { opacity: 0, scale: 0.95, y: 0, transition: { duration: 0.15, ease: 'easeIn' } },
};

const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.2 } },
  exit: { opacity: 0, transition: { duration: 0.15 } },
};

export const UserProfilePopover: React.FC<UserProfilePopoverProps> = ({ user, isOpen, onClose }) => {
  // Si no hay datos de usuario, no se muestra nada.
  if (!user) return null;

  // Mapeo de datos para generar la lista de información de forma limpia
  const userInfoItems = [
    { icon: <FiMail />, label: 'Correo', value: user.email },
    { icon: <FiCreditCard />, label: 'Cédula', value: user.idNumber },
    { icon: <FiBriefcase />, label: 'Escuela', value: user.school },
    { icon: <FiAward />, label: 'Programa', value: user.program },
    { icon: <FiGrid />, label: 'Maya', value: user.mayaVersion },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          variants={backdropVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
          {/* Contenedor Principal del Popover con todos los estilos */}
          <motion.div
            variants={popoverVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-2xl border border-blue-400/30 bg-[#0A1931]/80 p-8 text-white shadow-2xl overflow-hidden"
            // ESTILOS CLAVE QUE AÑADIMOS:
            // max-w-md -> Aumenta el ancho.
            // p-8 -> Aumenta el padding.
            // overflow-hidden -> Recorta al personaje.
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors z-10"
              aria-label="Cerrar perfil"
            >
              <FiX size={24} />
            </button>
            
            <div className="flex flex-col items-center text-center -mt-20">
              <img
                src={user.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(user.fullName || 'User')}`}
                alt={`Avatar de ${user.fullName}`}
                className="h-24 w-24 rounded-full border-4 border-yellow-400 bg-slate-500 shadow-lg"
              />
              <h3 className="mt-4 text-2xl font-bold">{user.fullName}</h3>
              <p className="text-sm text-blue-300">{user.program || 'Estudiante'}</p>
            </div>

            <ul className="mt-6 space-y-3">
              {userInfoItems.map((item, index) => (
                <li
                  key={index}
                  className="flex items-center gap-4 border-b border-slate-700/60 py-3 last:border-none"
                >
                  <div className="text-blue-400">{React.cloneElement(item.icon, { size: 20 })}</div>
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold text-slate-400">{item.label}</span>
                    <span className="text-base font-medium">{item.value || 'No disponible'}</span>
                  </div>
                </li>
              ))}
            </ul>

            <img 
              src="/path/a/tu/mascota.png" // ¡Recuerda poner la ruta correcta a tu mascota!
              alt="Asistente Virtual" 
              className="absolute -bottom-4 -right-2 w-24 h-auto pointer-events-none transform rotate-y-180"
              // ESTILOS CLAVE QUE AÑADIMOS:
              // transform rotate-y-180 -> Efecto espejo.
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};