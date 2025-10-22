// src/components/Ui/Profile.tsx
import { cloneElement } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { FiMail, FiCreditCard, FiBriefcase, FiAward, FiGrid, FiX } from "react-icons/fi";
import { useAuth } from "@/context/useAuth";

// Deriva el tipo del hook y lo EXTIENDE con campos opcionales
type UserProfile = NonNullable<ReturnType<typeof useAuth>["user"]> & {
  idNumber?: string;
  mayaVersion?: string;
  avatarUrl?: string;
  school?: string;
  program?: string;
  fullName?: string;
  email?: string;
};

interface UserProfilePopoverProps {
  user: UserProfile | null;
  isOpen: boolean;
  onClose: () => void;
}

/** Helper: toma el primer valor “no vacío” entre varias llaves posibles */
function pick(u: Record<string, unknown> | null | undefined, ...keys: string[]) {
  for (const k of keys) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const v = (u as any)?.[k];
    if (v !== undefined && v !== null && String(v).trim() !== "") return String(v);
  }
  return undefined;
}

/* ========= Framer Motion: usa cubic-bezier en lugar de strings "easeIn/Out" ========= */
const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];
const EASE_IN:  [number, number, number, number] = [0.4, 0, 1, 1];

const popoverVariants: Variants = {
  hidden:  { opacity: 0, scale: 0.95, y: 20 },
  visible: { opacity: 1, scale: 1,    y: 0, transition: { duration: 0.20, ease: EASE_OUT } },
  exit:    { opacity: 0, scale: 0.95, y: 0, transition: { duration: 0.15, ease: EASE_IN } },
};

const backdropVariants: Variants = {
  hidden:  { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.20 } },
  exit:    { opacity: 0, transition: { duration: 0.15 } },
};
/* ===================================================================== */

export const UserProfilePopover: React.FC<UserProfilePopoverProps> = ({ user, isOpen, onClose }) => {
  if (!user) return null;

  // Adaptadores por si tu backend usa otros nombres
  const email   = pick(user, "email", "mail", "correo");
  const idDoc   = pick(user, "idNumber", "document", "dni", "cedula", "cedulaCiudadania");
  const school  = pick(user, "school", "schoolName", "faculty", "escuela");
  const program = pick(user, "program", "programName", "career", "programa");
  const malla   = pick(user, "mayaVersion", "mallaVersion", "curriculum", "plan");
  const full    = pick(user, "fullName", "displayName", "name") ?? "Usuario";
  const avatar  =
    pick(user, "avatarUrl", "avatar", "photoUrl", "picture") ||
    `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(full)}`;

  const userInfoItems = [
    { icon: <FiMail />,       label: "Correo",   value: email },
    { icon: <FiCreditCard />, label: "Cédula",   value: idDoc },
    { icon: <FiBriefcase />,  label: "Escuela",  value: school },
    { icon: <FiAward />,      label: "Programa", value: program },
    { icon: <FiGrid />,       label: "Malla",    value: malla },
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
          <motion.div
            variants={popoverVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-2xl border border-blue-400/30 bg-[#0A1931]/80 p-8 text-white shadow-2xl overflow-hidden"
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
                src={avatar}
                alt={`Avatar de ${full}`}
                className="h-24 w-24 rounded-full border-4 border-yellow-400 bg-slate-500 shadow-lg"
              />
              <h3 className="mt-4 text-2xl font-bold">{full}</h3>
              <p className="text-sm text-blue-300">{program || "Estudiante"}</p>
            </div>

            <ul className="mt-6 space-y-3">
              {userInfoItems.map((item, index) => (
                <li
                  key={index}
                  className="flex items-center gap-4 border-b border-slate-700/60 py-3 last:border-none"
                >
                  <div className="text-blue-400">{cloneElement(item.icon, { size: 20 })}</div>
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold text-slate-400">{item.label}</span>
                    <span className="text-base font-medium">{item.value || "No disponible"}</span>
                  </div>
                </li>
              ))}
            </ul>

            <img
              src="/path/a/tu/mascota.png" // <-- ajusta esta ruta
              alt="Asistente Virtual"
              className="absolute -bottom-4 -right-2 w-24 h-auto pointer-events-none scale-x-[-1]"
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
