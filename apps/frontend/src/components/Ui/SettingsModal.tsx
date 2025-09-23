// src/components/Ui/SettingsModal.tsx
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiX,
  FiVolume2,
  FiVolumeX,
  FiMoon,
  FiSun,
  FiLogOut,
} from "react-icons/fi";
import { FaFont } from "react-icons/fa";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type NotificationsState = {
  general: boolean;
  grades: boolean;
  news: boolean;
};

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const [darkMode, setDarkMode] = useState(true);
  const [volume, setVolume] = useState(50);
  const [fontSize, setFontSize] = useState(16);
  const [notifications, setNotifications] = useState<NotificationsState>({
    general: true,
    grades: true,
    news: false,
  });

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setVolume(Number(e.target.value));
  };

  const handleFontSizeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFontSize(Number(e.target.value));
  };

  const toggleNotification = (key: keyof NotificationsState) => {
    setNotifications((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 bg-black/50 backdrop-blur-md flex items-center justify-center z-50 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Contenedor principal del modal */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 40 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 40 }}
            transition={{ duration: 0.3 }}
            className="relative text-white rounded-3xl shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] w-full max-w-4xl p-8 transform transition-all duration-300 border border-[#00D3F2]"
            style={{
              background:
                "linear-gradient(to top, rgba(2, 1, 58, 0.8), rgba(18, 44, 79, 0.8))",
            }}
          >
            {/* Botón cerrar */}
            <motion.button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-all duration-200"
              whileHover={{ rotate: 90 }} // Efecto de rotación al pasar el mouse
              whileTap={{ scale: 0.95 }} // Efecto de escala al hacer clic
            >
              <FiX size={24} className="text-white" />
            </motion.button>

            <h1 className="text-3xl font-extrabold mb-8 text-center bg-clip-text text-transparent bg-white">
              Configuración
            </h1>

            {/* Grid de opciones */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
              {/* Tema de la interfaz */}
              <div className="bg-white/5 backdrop-blur-sm p-6 rounded-2xl border border-white/10 flex flex-col justify-between hover:bg-white/10 transition-all duration-200">
                <div>
                  <h3 className="text-xl font-bold mb-1 flex items-center gap-2">
                    <FiMoon className="text-blue-300" /> Tema de la interfaz
                  </h3>
                  <p className="text-sm text-white/70">
                    Personaliza la apariencia de la plataforma.
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-center space-x-4">
                  <FiSun
                    className={`text-xl ${
                      !darkMode ? "text-amber-300" : "text-white/30"
                    }`}
                  />
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={darkMode}
                      onChange={() => setDarkMode(!darkMode)}
                    />
                    <div className="w-16 h-8 bg-white/20 rounded-full peer-checked:bg-gradient-to-r peer-checked:from-cyan-500 peer-checked:to-blue-600 transition-all duration-300 relative">
                      <motion.span
                        className="absolute left-1 top-1 w-6 h-6 bg-white rounded-full shadow-lg"
                        initial={{ x: darkMode ? "33px" : "0" }}
                        animate={{ x: darkMode ? "33px" : "0" }}
                        transition={{ duration: 0.3, ease: "easeInOut" }}
                      />
                    </div>
                  </label>
                  <FiMoon
                    className={`text-xl ${
                      darkMode ? "text-purple-300" : "text-white/30"
                    }`}
                  />
                </div>
              </div>

              {/* Control de audio */}
              <div className="bg-white/5 backdrop-blur-sm p-6 rounded-2xl border border-white/10 flex flex-col justify-between hover:bg-white/10 transition-all duration-200">
                <div>
                  <h3 className="text-xl font-bold mb-1 flex items-center gap-2">
                    <FiVolume2 className="text-green-300" /> Control de audio
                  </h3>
                  <p className="text-sm text-white/70">
                    Ajusta el volumen de la plataforma.
                  </p>
                </div>
                <div className="mt-4 flex items-center gap-4">
                  {/* Se ajusta el tamaño del icono */}
                  <FiVolumeX size={24} className="text-white/50" />
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={volume}
                    onChange={handleVolumeChange}
                    // Se hace la barra más delgada
                    className="w-full h-1 bg-white/20 rounded-full appearance-none [&::-webkit-slider-runnable-track]:h-1 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-blue-400 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:mt-[-4px] [&::-webkit-slider-thumb]:appearance-none transition-all duration-200"
                    style={{ backgroundSize: `${volume}% 100%` }}
                  />
                  {/* Se ajusta el tamaño del icono */}
                  <FiVolume2 size={24} className="text-white" />
                </div>
              </div>

              {/* Tamaño del texto */}
              <div className="bg-white/5 backdrop-blur-sm p-6 rounded-2xl border border-white/10 flex flex-col justify-between hover:bg-white/10 transition-all duration-200">
                <div>
                  <h3 className="text-xl font-bold mb-1 flex items-center gap-2">
                    <FaFont className="text-yellow-300" /> Tamaño del texto
                  </h3>
                  <p className="text-sm text-white/70">
                    Ajusta el tamaño de la fuente.
                  </p>
                </div>
                <div className="mt-4 flex items-center gap-4">
                  <span className="text-sm text-white/50">A</span>
                  <input
                    type="range"
                    min="12"
                    max="24"
                    value={fontSize}
                    onChange={handleFontSizeChange}
                    // Se hace la barra más delgada
                    className="w-full h-1 bg-white/20 rounded-full appearance-none [&::-webkit-slider-runnable-track]:h-1 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-blue-400 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:mt-[-4px] [&::-webkit-slider-thumb]:appearance-none transition-all duration-200"
                    style={{
                      backgroundSize: `${((fontSize - 12) / 12) * 100}% 100%`,
                    }}
                  />
                  <span className="text-xl font-bold text-white">A</span>
                </div>
              </div>

              {/* Preferencias de notificaciones */}
              <div className="bg-white/5 backdrop-blur-sm p-6 rounded-2xl border border-white/10 flex flex-col justify-between hover:bg-white/10 transition-all duration-200">
                <div>
                  <h3 className="text-xl font-bold mb-1 flex items-center gap-2">
                    <FiVolume2 className="text-red-300" /> Notificaciones
                  </h3>
                  <p className="text-sm text-white/70">
                    Gestiona qué notificaciones recibes.
                  </p>
                </div>
                <div className="mt-4 space-y-4">
                  {[
                    { key: "general", label: "Recibir notificaciones" },
                    {
                      key: "grades",
                      label: "Notificaciones de calificaciones",
                    },
                    { key: "news", label: "Anuncios y novedades" },
                  ].map(({ key, label }) => (
                    <label
                      key={key}
                      className="flex items-center justify-between cursor-pointer group"
                    >
                      <span className="text-white group-hover:text-blue-300 transition-colors duration-200">
                        {label}
                      </span>
                      <input
                        type="checkbox"
                        checked={notifications[key as keyof NotificationsState]}
                        onChange={() =>
                          toggleNotification(key as keyof NotificationsState)
                        }
                        className="hidden"
                      />
                      {/* Se cambia el color del toggle */}
                      <div
                        className={`w-12 h-6 rounded-full transition-all duration-300 relative ${
                          notifications[key as keyof NotificationsState]
                            ? "bg-gradient-to-r from-cyan-500 to-blue-600"
                            : "bg-white/20"
                        }`}
                      >
                        <motion.span
                          className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full shadow-lg"
                          initial={{
                            x: notifications[key as keyof NotificationsState]
                              ? "24px"
                              : "0",
                          }}
                          animate={{
                            x: notifications[key as keyof NotificationsState]
                              ? "24px"
                              : "0",
                          }}
                          transition={{ duration: 0.3, ease: "easeInOut" }}
                        />
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Botón de seguridad */}
            <div className="mt-8">
              {/* Se cambia el color del botón */}
              <button className="w-full py-4 relative overflow-hidden bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-semibold rounded-2xl shadow-lg shadow-cyan-500/20 focus:outline-none focus:ring-2 focus:ring-cyan-400/80 transition-all flex items-center justify-center gap-2">
                <FiLogOut />
                Cerrar sesión en todos los dispositivos
                <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none animate-[shine_1.6s_ease-in-out_infinite]" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SettingsModal;
