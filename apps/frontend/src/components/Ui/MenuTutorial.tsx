import React from "react";
import { motion } from "framer-motion";
import Logo from "@/assets/images/LogoBlanco.svg";
import { FiUser, FiSettings, FiLogOut, FiX } from "react-icons/fi";
import { RiFlashlightLine } from "react-icons/ri";
import { MdOutlineAnalytics } from "react-icons/md";
import { BiMessageRoundedDetail } from "react-icons/bi";

type MenuTutorialProps = {
  isMenuOpen: boolean;
  setIsMenuOpen: (v: boolean) => void;
  user: {
    name: string;
    lastName: string;
    fullName: string;
  };
  /** Cuando true, deshabilita el cierre con overlay/X (usado por el tour) */
  lockClose?: boolean;
};

const listItemVariants = {
  hover: { x: 5, transition: { duration: 0.2 } },
};

const getInitials = (n?: string | null, l?: string | null) => {
  const a = (n ?? "").trim().charAt(0);
  const b = (l ?? "").trim().charAt(0);
  return (a && b ? `${a}${b}` : a || "A").toUpperCase();
};

const MenuTutorial: React.FC<MenuTutorialProps> = ({
  isMenuOpen,
  setIsMenuOpen,
  user,
  lockClose = false,
}) => {
  if (!isMenuOpen) return null;

  const initials = getInitials(user.name, user.lastName);

  return (
    <div className="fixed inset-0 z-[70] flex">
      {/* PANEL — le damos el id que usa el tour */}
      <motion.div
        id="menu-panel"
        initial={{ x: "-100%" }}
        animate={{ x: 0 }}
        exit={{ x: "-100%" }}
        transition={{ duration: 0.3, type: "tween" }}
        style={{
          background: "linear-gradient(to bottom, #001f4d, #0b0046, #0a1a2f)",
        }}
        className="w-80 max-w-[85vw] h-full text-white p-6 flex flex-col justify-between rounded-r-2xl shadow-lg border-r border-slate-700/50"
        aria-modal="true"
        role="dialog"
      >
        {/* HEADER */}
        <div className="flex justify-between items-center mb-10">
          <img src={Logo} alt="Logo" className="w-28 h-auto object-contain" />
          <motion.button
            onClick={() => !lockClose && setIsMenuOpen(false)}
            className={`p-2 rounded-full transition-all ${
              lockClose ? "opacity-40 cursor-not-allowed" : "hover:bg-white/10"
            }`}
            whileHover={!lockClose ? { rotate: 90 } : {}}
            whileTap={!lockClose ? { scale: 0.95 } : {}}
            aria-label="Cerrar menú"
            disabled={lockClose}
          >
            <FiX className="text-white" size={24} />
          </motion.button>
        </div>

        {/* LINKS */}
        <ul className="space-y-2">
          <motion.li
            variants={listItemVariants}
            whileHover="hover"
            onClick={() => {
              console.log("Abrir perfil (tutorial)");
              setIsMenuOpen(false);
            }}
            className="flex items-center gap-4 text-base font-medium p-3 rounded-lg hover:bg-white/10 cursor-pointer transition-colors"
          >
            <FiUser size={20} className="text-gray-400" />
            Perfil del estudiante
          </motion.li>

          <motion.li
            variants={listItemVariants}
            whileHover="hover"
            onClick={() => {
              console.log("Ir a Progreso Académico (tutorial)");
              setIsMenuOpen(false);
            }}
            className="flex items-center gap-4 text-base font-medium p-3 rounded-lg hover:bg-white/10 cursor-pointer transition-colors"
          >
            <RiFlashlightLine size={20} className="text-gray-400" />
            Progreso académico
          </motion.li>

          <motion.li
            variants={listItemVariants}
            whileHover="hover"
            onClick={() => {
              console.log("Ir a Estadísticas de curso (tutorial)");
              setIsMenuOpen(false);
            }}
            className="flex items-center gap-4 text-base font-medium p-3 rounded-lg hover:bg-white/10 cursor-pointer transition-colors"
          >
            <MdOutlineAnalytics size={20} className="text-gray-400" />
            Estadísticas de cursos
          </motion.li>

          <motion.li
            variants={listItemVariants}
            whileHover="hover"
            onClick={() => {
              console.log("Ir a Centro de mensajes (tutorial)");
              setIsMenuOpen(false);
            }}
            className="flex items-center gap-4 text-base font-medium p-3 rounded-lg hover:bg-white/10 cursor-pointer transition-colors"
          >
            <BiMessageRoundedDetail size={20} className="text-gray-400" />
            Centro de mensajes
          </motion.li>

          <motion.li
            variants={listItemVariants}
            whileHover="hover"
            onClick={() => {
              console.log("Abrir Configuración (tutorial)");
              setIsMenuOpen(false);
            }}
            className="flex items-center gap-4 text-base font-medium p-3 rounded-lg hover:bg-white/10 cursor-pointer transition-colors"
          >
            <FiSettings size={20} className="text-gray-400" />
            Configuración
          </motion.li>
        </ul>

        {/* FOOTER */}
        <div className="space-y-4 mt-auto">
          <hr className="border-slate-700/50" />
          <motion.button
            onClick={() => {
              console.log("Cerrar sesión (tutorial)");
              setIsMenuOpen(false);
            }}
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
              <p className="text-sm font-semibold">{user.fullName}</p>
              <p className="text-xs text-gray-400">Estudiante CUN</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* OVERLAY */}
      <div
        className={`flex-1 bg-black/70 backdrop-blur-sm ${
          lockClose ? "cursor-not-allowed" : "cursor-pointer"
        }`}
        onClick={() => !lockClose && setIsMenuOpen(false)}
        aria-hidden="true"
      />
    </div>
  );
};

export default MenuTutorial;
