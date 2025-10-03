import React, { useEffect, useMemo, useRef, useState } from "react";
import ReactDOM from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { FiX, FiLogOut } from "react-icons/fi";
import Logo from "@/assets/images/LogoBlanco.svg";
import Banner from "@/assets/images/BannerPerfil.png";
import { useRive, Layout, Fit, Alignment } from "@rive-app/react-canvas";
import cunjrRiv from "@/assets/Rive/cunjr.riv";

type User = {
  displayName: string;
  fullName: string;
  email: string;
  phone: string;
  avatarUrl?: string;
};

type Props = { isOpen: boolean; onClose: () => void };

export default function UserProfileModalSplit({ isOpen, onClose }: Props) {
  const initialUser = useMemo<User>(
    () => ({
      displayName: "Alejo",
      fullName: "Nombre Apellido",
      email: "correo@universidad.edu",
      phone: "+57 3011 5251 410",
      avatarUrl: "",
    }),
    []
  );

  const [form, setForm] = useState<User>(initialUser);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const prevUrl = useRef<string | null>(null);

  const profileProgress = useMemo(() => {
    const fields = [
      Boolean(form.displayName?.trim()),
      Boolean(form.phone?.trim()),
      Boolean(form.avatarUrl),
      Boolean(form.email),
    ];
    const ok = fields.filter(Boolean).length;
    return Math.round((ok / fields.length) * 100);
  }, [form.displayName, form.phone, form.avatarUrl, form.email]);

  const onChange =
    (k: keyof User) => (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  const openFile = () => fileRef.current?.click();
  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (prevUrl.current) URL.revokeObjectURL(prevUrl.current);
    const url = URL.createObjectURL(f);
    prevUrl.current = url;
    setForm((x) => ({ ...x, avatarUrl: url }));
  };
  const clearAvatar = () => {
    if (prevUrl.current) URL.revokeObjectURL(prevUrl.current);
    prevUrl.current = null;
    setForm((x) => ({ ...x, avatarUrl: "" }));
  };

  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    return () => {
      if (prevUrl.current) URL.revokeObjectURL(prevUrl.current);
    };
  }, []);

  // Rive (siempre arriba; no condicional)
  const { RiveComponent: Cunjr, rive } = useRive({
    src: cunjrRiv,
    stateMachines: "State Machine 1",
    autoplay: isOpen,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
  });
        useEffect(() => {
        if (!rive) return;
        if (isOpen) {
            rive.play();
        } else {
            rive.pause();
        }
        }, [isOpen, rive]);

  if (!isOpen) return null;

  return ReactDOM.createPortal(
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[100] flex items-center justify-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <div onClick={onClose} className="absolute inset-0 bg-black/70 backdrop-blur-md" />

        <motion.div
          onClick={(e) => e.stopPropagation()}
          initial={{ y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 12, opacity: 0 }}
          transition={{ duration: 0.18 }}
          // Responsive: más alto en móvil, sin scroll interno
          className="relative w-[min(980px,94vw)] h-[88vh] md:h-[80vh] overflow-hidden rounded-3xl border border-[#52ECFF] bg-[#0B1152] backdrop-blur-xl shadow-2xl"
        >
          <button
            onClick={onClose}
            className="absolute top-2.5 right-2.5 z-30 p-2 rounded-full hover:bg-white/10 transition"
          >
            <FiX className="text-white" size={22} />
          </button>

          {/* grid -> 1 col en móvil, split en md+ */}
          <div className="grid grid-cols-1 md:grid-cols-[360px_1fr] h-full relative z-20">
            {/* Columna izquierda (en móvil actúa como header compacto) */}
            <div className="relative h-auto md:h-full p-4 md:p-6 flex flex-col bg-gradient-to-b from-indigo-900/40 to-cyan-900/20 md:border-r border-white/15">
              <div>
                <img src={Logo} alt="Logo" className="w-14 md:w-16 opacity-100 mb-3 md:mb-4" />

                {/* Banner compacto en móvil */}
                <div className="w-full rounded-xl ring-1 ring-white/10 overflow-hidden">
                  <div className="w-full aspect-[16/6] md:aspect-auto">
                    <img src={Banner} alt="Banner" className="w-full h-full object-cover" />
                  </div>
                </div>

                {/* Avatar */}
                <div className="grid place-items-center -mt-10 md:-mt-10 mb-3 md:mb-4">
                  <div className="h-20 w-20 md:h-24 md:w-24 rounded-full ring-4 ring-cyan-400 bg-slate-900 overflow-hidden grid place-items-center">
                    {form.avatarUrl ? (
                      <img src={form.avatarUrl} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-2xl md:text-3xl font-black text-cyan-300">
                        {(form.displayName?.[0] ?? "E").toUpperCase()}
                      </span>
                    )}
                  </div>
                </div>

                {/* Botones avatar (más compactos en móvil) */}
                <div className="flex gap-2 md:gap-3 justify-center">
                  <button
                    onClick={openFile}
                    className="px-3 md:px-4 py-2 rounded-md bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-xs md:text-sm"
                  >
                    Subir foto
                  </button>
                  <button
                    onClick={clearAvatar}
                    className="px-3 md:px-4 py-2 rounded-md bg-red-500/20 hover:bg-red-500/30 border border-red-400/40 text-xs md:text-sm"
                  >
                    Quitar
                  </button>
                  <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
                </div>

                {/* Rol */}
                <div className="mt-4 md:mt-6 text-center">
                  <p className="text-[11px] md:text-xs text-white/60">Rol</p>
                  <p className="font-semibold text-base md:text-lg">Estudiante</p>
                </div>
              </div>

              {/* Personaje Rive (más pequeño en móvil) */}
              <div className="mt-3 md:mt-4 flex items-center justify-center">
                <div className="w-28 h-28 sm:w-32 sm:h-32 md:w-44 md:h-44 rounded-xl overflow-hidden bg-black/10 ring-1 ring-white/10">
                  <Cunjr />
                </div>
              </div>

              {/* Bloque inferior: oculto en móvil para que no desborde */}
              <div className="hidden md:block mt-auto pt-6 border-t border-white/10 text-sm space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <p className="text-white/70">Progreso del Perfil</p>
                    <p className="font-semibold text-cyan-300">{profileProgress}%</p>
                  </div>
                  <div className="w-full bg-black/30 rounded-full h-1.5">
                    <div className="bg-cyan-400 h-1.5 rounded-full" style={{ width: `${profileProgress}%` }} />
                  </div>
                </div>

                <div className="flex justify-between text-xs">
                  <div className="text-center">
                    <p className="text-white/60">Miembro desde</p>
                    <p className="font-semibold">Oct 2025</p>
                  </div>
                  <div className="text-center">
                    <p className="text-white/60">Última conexión</p>
                    <p className="font-semibold">Hoy</p>
                  </div>
                </div>

                <button className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-red-400/80 hover:text-red-400 hover:bg-red-500/10 transition-colors">
                  <FiLogOut />
                  <span>Cerrar Sesión</span>
                </button>
              </div>
            </div>

            {/* Derecha (form) */}
            <div className="h-full p-4 md:p-8 flex flex-col">
              <h2 className="text-xl md:text-2xl font-bold text-white mb-3 md:mb-4">Perfil del estudiante</h2>

              {/* 1 col en móvil, 2 col en md+ */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5 text-[15px] md:text-sm">
                <div>
                  <label className="block text-white/70 mb-1">Nombre visible</label>
                  <input
                    value={form.displayName}
                    onChange={onChange("displayName")}
                    className="w-full rounded-lg bg-black/40 border border-white/10 px-3.5 md:px-4 py-2.5 outline-none focus:ring-2 focus:ring-cyan-400/60"
                  />
                </div>
                <div>
                  <label className="block text-white/70 mb-1">Teléfono</label>
                  <input
                    value={form.phone}
                    onChange={onChange("phone")}
                    className="w-full rounded-lg bg-black/40 border border-white/10 px-3.5 md:px-4 py-2.5 outline-none focus:ring-2 focus:ring-cyan-400/60"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-white/70 mb-1">Nombre completo</label>
                  <input
                    value={form.fullName}
                    readOnly
                    className="w-full rounded-lg bg-black/30 border border-white/10 px-3.5 md:px-4 py-2.5 text-white/80 cursor-not-allowed"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-white/70 mb-1">Correo</label>
                  <input
                    value={form.email}
                    readOnly
                    className="w-full rounded-lg bg-black/30 border border-white/10 px-3.5 md:px-4 py-2.5 text-white/80 cursor-not-allowed"
                  />
                </div>
              </div>

              {/* Acciones: full width en móvil */}
              <div className="mt-auto flex flex-col md:flex-row gap-3 md:gap-4 justify-center pt-4">
                <button
                  onClick={() => {
                    console.log("Guardar", form);
                    onClose();
                  }}
                  className="w-full md:w-auto bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-lg font-bold shadow-green-500/30 shadow-md"
                >
                  Guardar cambios
                </button>
                <button
                  onClick={() => {
                    setForm(initialUser);
                    onClose();
                  }}
                  className="w-full md:w-auto bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-lg font-semibold border border-white/10"
                >
                  Cancelar
                </button>

                {/* En móvil mostramos aquí un mini-chip con el progreso (opcional y compacto) */}
                <div className="md:hidden mt-1 flex justify-center">
                  <span className="text-xs text-white/70">
                    Progreso del perfil: <span className="text-cyan-300 font-semibold">{profileProgress}%</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>,
    document.body
  );
}
