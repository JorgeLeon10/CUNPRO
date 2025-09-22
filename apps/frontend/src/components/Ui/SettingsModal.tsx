// src/components/Ui/SettingsModal.tsx
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiX } from "react-icons/fi";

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
  const [darkMode, setDarkMode] = useState(false);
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
          className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Contenedor */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 40 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 40 }}
            transition={{ duration: 0.25 }}
            className="bg-[#0a1a2f]/90 border border-white/20 text-white rounded-2xl shadow-2xl w-[90%] max-w-3xl p-6 relative"
          >
            {/* Botón cerrar */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/10 transition"
            >
              <FiX size={22} />
            </button>

            {/* Grid de opciones */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Tema */}
              <div className="bg-white/5 p-4 rounded-xl border border-white/20">
                <h3 className="text-lg font-bold">Tema de la interfaz</h3>
                <p className="text-sm text-white/70 mb-4">
                  Personaliza tu experiencia dentro de la plataforma.
                </p>
                <div className="flex items-center justify-between">
                  <span>Claro</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={darkMode}
                      onChange={() => setDarkMode(!darkMode)}
                    />
                    <div className="w-14 h-7 bg-gray-400 rounded-full peer-checked:bg-indigo-500 transition" />
                    <span className="absolute left-1 top-1 w-5 h-5 bg-white rounded-full transition peer-checked:translate-x-7" />
                  </label>
                  <span>Dark</span>
                </div>
              </div>

              {/* Audio */}
              <div className="bg-white/5 p-4 rounded-xl border border-white/20">
                <h3 className="text-lg font-bold">Control de audio</h3>
                <p className="text-sm text-white/70 mb-4">
                  Ajusta el volumen de la plataforma.
                </p>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={volume}
                  onChange={handleVolumeChange}
                  className="w-full accent-indigo-500"
                />
              </div>

              {/* Texto */}
              <div className="bg-white/5 p-4 rounded-xl border border-white/20">
                <h3 className="text-lg font-bold">Tamaño del texto</h3>
                <p className="text-sm text-white/70 mb-4">
                  Ajusta el tamaño de fuente de la app.
                </p>
                <div className="flex items-center gap-3">
                  <span className="text-sm">A</span>
                  <input
                    type="range"
                    min="12"
                    max="24"
                    value={fontSize}
                    onChange={handleFontSizeChange}
                    className="w-full accent-indigo-500"
                  />
                  <span className="text-xl">A</span>
                </div>
              </div>

              {/* Notificaciones */}
              <div className="bg-white/5 p-4 rounded-xl border border-white/20">
                <h3 className="text-lg font-bold">
                  Preferencias de notificaciones
                </h3>
                <div className="mt-3 space-y-3">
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
                      className="flex items-center justify-between cursor-pointer"
                    >
                      <span>{label}</span>
                      <input
                        type="checkbox"
                        checked={notifications[key as keyof NotificationsState]}
                        onChange={() =>
                          toggleNotification(key as keyof NotificationsState)
                        }
                        className="hidden"
                      />
                      <div
                        className={`w-12 h-6 rounded-full transition ${
                          notifications[key as keyof NotificationsState]
                            ? "bg-indigo-500"
                            : "bg-gray-400"
                        }`}
                      >
                        <div
                          className={`w-5 h-5 bg-white rounded-full shadow transform transition ${
                            notifications[key as keyof NotificationsState]
                              ? "translate-x-6"
                              : "translate-x-1"
                          }`}
                        />
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Botón de seguridad */}
            <div className="mt-6">
              <button className="w-full py-3 bg-green-600 hover:bg-green-700 rounded-xl font-semibold shadow">
                Cerrar sesión en todos los dispositivos
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SettingsModal;
