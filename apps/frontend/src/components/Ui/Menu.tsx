// apps/frontend/src/components/Ui/Menu.tsx
import React, { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/useAuth";
import Logo from "@/assets/images/LogoBlanco.svg";
import { FiUser, FiSettings, FiLogOut, FiX } from "react-icons/fi";
import { RiFlashlightLine } from "react-icons/ri";
import { MdOutlineAnalytics } from "react-icons/md";
import { BiMessageRoundedDetail } from "react-icons/bi";
import SettingsModal from "./SettingsModal"; // Modal importado

type MenuProps = {
  isMenuOpen: boolean;
  setIsMenuOpen: (isOpen: boolean) => void;
};

const getInitials = (n?: string | null, l?: string | null) => {
  const nameInitial = (n ?? "").trim().charAt(0);
  const lastNameInitial = (l ?? "").trim().charAt(0);
  if (nameInitial && lastNameInitial) {
    return `${nameInitial}${lastNameInitial}`.toUpperCase();
  }
  return nameInitial.toUpperCase() || "A";
};

const listItemVariants = {
  hover: { x: 5, transition: { duration: 0.2 } },
  initial: { x: 0 },
};

const Menu: React.FC<MenuProps> = ({ isMenuOpen, setIsMenuOpen }) => {
  const { user, isLoading } = useAuth();
  const navigate = useNavigate();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false); // Estado modal

  if (isLoading || !user) return null;

  const initials = getInitials(user?.name, user?.lastName);

  const goToRoute = (path: string) => {
    navigate(path);
    setIsMenuOpen(false);
  };

  const handleLogout = () => {
    console.log("Cerrando sesión...");
    setIsMenuOpen(false);
  };

  return (
    <>
      {/* Sidebar visible solo si isMenuOpen está true */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-50 flex">
          {/* Panel lateral */}
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ duration: 0.3, type: "tween" }}
            style={{
              background:
                "linear-gradient(to bottom, #001f4d, #0b0046, #0a1a2f)",
            }}
            className="w-80 h-full text-white p-6 flex flex-col justify-between rounded-r-2xl shadow-lg border-r border-slate-700/50"
          >
            <div>
              {/* Header */}
              <div className="flex justify-between items-center mb-10">
                <img
                  src={Logo}
                  alt="Logo"
                  className="w-28 h-auto object-contain"
                />
                <motion.button
                  onClick={() => setIsMenuOpen(false)}
                  className="p-2 rounded-full hover:bg-white/10 transition-all"
                  whileHover={{ rotate: 90 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <FiX className="text-white" size={24} />
                </motion.button>
              </div>

              {/* Links */}
              <ul className="space-y-2">
                <motion.li
                  variants={listItemVariants}
                  whileHover="hover"
                  onClick={() => goToRoute("/dashboard/perfil")}
                  className="flex items-center gap-4 text-base font-medium p-3 rounded-lg hover:bg-white/10 cursor-pointer transition-colors"
                >
                  <FiUser size={20} className="text-gray-400" />
                  Perfil del estudiante
                </motion.li>

                <motion.li
                  variants={listItemVariants}
                  whileHover="hover"
                  onClick={() => goToRoute("/dashboard/ProgressAcademic")}
                  className="flex items-center gap-4 text-base font-medium p-3 rounded-lg hover:bg-white/10 cursor-pointer transition-colors"
                >
                  <RiFlashlightLine size={20} className="text-gray-400" />
                  Progreso académico
                </motion.li>

                <motion.li
                  variants={listItemVariants}
                  whileHover="hover"
                  onClick={() => goToRoute("/dashboard/ResultadosHomologacion")}
                  className="flex items-center gap-4 text-base font-medium p-3 rounded-lg hover:bg-white/10 cursor-pointer transition-colors"
                >
                  <MdOutlineAnalytics size={20} className="text-gray-400" />
                  Estadísticas de cursos
                </motion.li>

                <motion.li
                  variants={listItemVariants}
                  whileHover="hover"
                  onClick={() => goToRoute("/dashboard/mensajes")}
                  className="flex items-center gap-4 text-base font-medium p-3 rounded-lg hover:bg-white/10 cursor-pointer transition-colors"
                >
                  <BiMessageRoundedDetail size={20} className="text-gray-400" />
                  Centro de mensajes
                </motion.li>

                {/* Configuración abre modal */}
                <motion.li
                  variants={listItemVariants}
                  whileHover="hover"
                  onClick={() => {
                    setIsSettingsOpen(true); // Abre modal
                    setIsMenuOpen(false); // Cierra menú, pero modal sigue activo
                  }}
                  className="flex items-center gap-4 text-base font-medium p-3 rounded-lg hover:bg-white/10 cursor-pointer transition-colors"
                >
                  <FiSettings size={20} className="text-gray-400" />
                  Configuración
                </motion.li>
              </ul>
            </div>

            {/* Footer */}
            <div className="space-y-4">
              <hr className="border-slate-700/50" />
              <motion.button
                onClick={handleLogout}
                className="flex items-center gap-3 text-base font-medium text-red-400 hover:text-red-500 transition-colors p-3 rounded-lg hover:bg-white/10 w-full"
                whileHover={{ x: 5 }}
                whileTap={{ scale: 0.98 }}
              >
                <FiLogOut size={20} /> Cerrar sesión
              </motion.button>

              <div className="flex items-center gap-3 mt-4 p-3 rounded-lg bg-white/10">
                <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold text-lg">
                  {initials}
                </div>
                <div className="flex flex-col">
                  <p className="text-sm font-semibold">
                    {user?.fullName || "Estudiante"}
                  </p>
                  <p className="text-xs text-gray-400">Estudiante CUN</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Overlay (cierra al click) */}
          <div
            className="flex-1 bg-black/70 backdrop-blur-sm"
            onClick={() => setIsMenuOpen(false)}
          />
        </div>
      )}

      {/* Modal de configuración (independiente del menú) */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </>
  );
};

export default Menu;
