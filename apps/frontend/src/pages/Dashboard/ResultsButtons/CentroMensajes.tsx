// src/pages/Dashboard/CentroMensajes.tsx

// React y hooks necesarios
import React, { useState } from "react";
// Animaciones con Framer Motion
import { motion } from "framer-motion";
// Navegación SPA
import { useNavigate } from "react-router-dom";
// Imagen del personaje (decorativo)
import Personaje from "@/assets/images/Personaje2.svg";
// Íconos
import {
  FiMail,
  FiChevronDown,
  FiMessageSquare,
  FiArrowLeft,
  FiUser,
  FiLoader,
} from "react-icons/fi";

/* --------- Tipado del formulario ---------
   Mantiene las claves exactas de los inputs/select/textarea.
   'tipo' se restringe a 4 opciones para evitar valores no válidos. */
type FormState = {
  nombre: string;
  email: string;
  asunto: string;
  tipo:
    | "Consulta académica"
    | "Reporte de error técnico"
    | "Sugerencia de mejora"
    | "Otro";
  mensaje: string;
};

/* Estado inicial del formulario.
   Útil para “limpiar” luego de un envío exitoso. */
const initialState: FormState = {
  nombre: "",
  email: "",
  asunto: "",
  tipo: "Consulta académica",
  mensaje: "",
};

const CentroMensajes: React.FC = () => {
  const navigate = useNavigate();

  // Estado controlado del formulario
  const [data, setData] = useState<FormState>(initialState);
  // Flags de envío: loading, ok, y mensaje de error
  const [loading, setLoading] = useState(false);
  const [ok, setOk] = useState<null | boolean>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  /* onChange genérico: actualiza el campo que cambió.
     Soporta <input>, <textarea> y <select> (por eso el tipo union). */
  const onChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    setData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  /* Validación mínima antes de enviar:
     - Campos requeridos
     - Regex simple para email (no perfecto, pero suficiente para front) */
  const validate = () => {
    if (!data.nombre.trim()) return "Por favor ingresa tu nombre.";
    if (!data.email.trim()) return "Por favor ingresa tu correo.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))
      return "El correo no tiene un formato válido.";
    if (!data.asunto.trim()) return "Por favor ingresa un asunto.";
    if (!data.mensaje.trim()) return "Por favor describe tu solicitud.";
    return null;
  };

  /* onSubmit:
     1) Previene recarga
     2) Resetea flags
     3) Valida
     4) Envía a Web3Forms (servicio de formularios sin backend propio)
        - Requiere una access_key en .env (VITE_WEB3FORMS_KEY)
        - Se envía JSON con los campos
     5) Maneja éxito/error y UI (ok, loading, errorMsg) */
  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setOk(null);
    setErrorMsg(null);

    const v = validate();
    if (v) {
      setOk(false);
      setErrorMsg(v);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          access_key: import.meta.env.VITE_WEB3FORMS_KEY, // <- clave de Web3Forms desde .env
          nombre: data.nombre,
          email: data.email,
          asunto: data.asunto,
          tipo: data.tipo,
          mensaje: data.mensaje,
        }),
      });

      const result = await res.json();
      console.log(result); // Para inspección en consola

      if (result.success) {
        setOk(true); // Muestra alerta de éxito
        setData(initialState); // Limpia formulario
      } else {
        throw new Error(result.message || "No se pudo enviar el mensaje");
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setOk(false);
      setErrorMsg(err.message || "Ocurrió un error inesperado.");
    } finally {
      setLoading(false); // Quita spinner del botón
    }
  };

  /* --------- Animaciones (Framer Motion) ----------
     - container: orquesta el “stagger” (retraso) entre hijos
     - item: entrada suave para cada bloque */
  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.08 } },
  };
  const item = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } };

  return (
    // Lienzo principal: fondo con degradado y halos decorativos
    <div className="min-h-screen w-full bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] text-white font-inter flex items-center justify-center p-4 sm:p-6 lg:p-10 relative overflow-hidden">
      {/* Halos decorativos en las esquinas (no interactúan) */}
      <div className="pointer-events-none absolute -top-32 -left-32 h-80 w-80 rounded-full bg-cyan-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl" />

      {/* Botón “Volver” en la esquina superior izquierda */}
      <motion.button
        onClick={() => navigate("/dashboard")}
        className="absolute top-6 left-6 z-20 inline-flex items-center gap-2 text-white/80 hover:text-white transition-colors"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <FiArrowLeft className="text-lg" />
        <span className="font-medium">Volver</span>
      </motion.button>

      {/* Grid principal: izquierda (texto + personaje) / derecha (formulario) */}
      <motion.div
        className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-10 items-center"
        variants={container}
        initial="hidden"
        animate="show"
      >
        {/* -------- Columna izquierda -------- */}
        <motion.div variants={item} className="text-center lg:text-left">
          {/* Título con gradiente */}
          <motion.h1 className="text-4xl lg:text-5xl font-bold tracking-tight mb-4 leading-tight">
            Centro de{" "}
            <span className="bg-gradient-to-r from-cyan-300 to-blue-400 bg-clip-text text-transparent">
              Mensajes
            </span>
          </motion.h1>

          {/* Descripción corta */}
          <p className="text-white/85 text-base lg:text-lg mb-6 max-w-md mx-auto lg:mx-0">
            ¿Duda, inconveniente técnico o sugerencia? Completa el formulario y
            te contactaremos pronto.
          </p>

          {/* Tarjeta con tip para mejorar la calidad del reporte */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-md shadow-2xl max-w-md mx-auto lg:mx-0">
            <p className="text-sm text-white/80">
              <span className="font-semibold">Tips:</span> Indica el{" "}
              <em>Semestre/Materia</em> y una breve descripción del problema
              para agilizar la respuesta.
            </p>
          </div>

          {/* Personaje con animación vertical suave (flotando) */}
          <motion.img
            src={Personaje}
            alt="Asistente de Soporte"
            className="w-64 mx-auto lg:mx-0 mt-8 drop-shadow-xl"
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          />
        </motion.div>

        {/* -------- Columna derecha: formulario -------- */}
        <motion.div
          variants={item}
          className="relative rounded-3xl p-[1px] bg-gradient-to-br from-white/20 to-white/5"
        >
          {/* Contenedor con blur y borde sutil (glassmorphism) */}
          <div className="bg-[#0b0f2a]/80 backdrop-blur-xl rounded-3xl p-8 border border-white/10 shadow-[0_10px_50px_-10px_rgba(0,0,0,0.5)]">
            <form onSubmit={onSubmit} className="space-y-5">
              {/* Campo: Nombre */}
              <div>
                <label
                  htmlFor="nombre"
                  className="block text-sm font-semibold text-white/90 mb-2"
                >
                  Nombre
                </label>
                <div className="relative">
                  <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50" />
                  <input
                    id="nombre"
                    name="nombre"
                    value={data.nombre}
                    onChange={onChange}
                    autoComplete="name"
                    required
                    placeholder="Tu nombre completo"
                    className="w-full bg-white/5 border border-white/15 rounded-xl py-3 pl-12 pr-4 placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-cyan-400/80 transition-all"
                  />
                </div>
              </div>

              {/* Campo: Correo */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-semibold text-white/90 mb-2"
                >
                  Correo
                </label>
                <div className="relative">
                  <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50" />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={data.email}
                    onChange={onChange}
                    autoComplete="email"
                    required
                    placeholder="tucorreo@ejemplo.com"
                    className="w-full bg-white/5 border border-white/15 rounded-xl py-3 pl-12 pr-4 placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-cyan-400/80 transition-all"
                  />
                </div>
              </div>

              {/* Campo: Asunto */}
              <div>
                <label
                  htmlFor="asunto"
                  className="block text-sm font-semibold text-white/90 mb-2"
                >
                  Asunto
                </label>
                <input
                  id="asunto"
                  name="asunto"
                  value={data.asunto}
                  onChange={onChange}
                  required
                  placeholder="Ej: Error al cargar la racha 2"
                  className="w-full bg-white/5 border border-white/15 rounded-xl py-3 px-4 placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-cyan-400/80 transition-all"
                />
              </div>

              {/* Campo: Tipo (select con 4 opciones controladas) */}
              <div>
                <label
                  htmlFor="tipo"
                  className="block text-sm font-semibold text-white/90 mb-2"
                >
                  Tipo de Solicitud
                </label>
                <div className="relative">
                  <FiChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-white/50 pointer-events-none" />
                  <select
                    id="tipo"
                    name="tipo"
                    value={data.tipo}
                    onChange={onChange}
                    className="w-full appearance-none bg-white/5 border border-white/15 rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-cyan-400/80 transition-all"
                  >
                    <option className="bg-[#0b0046]">Consulta académica</option>
                    <option className="bg-[#0b0046]">
                      Reporte de error técnico
                    </option>
                    <option className="bg-[#0b0046]">
                      Sugerencia de mejora
                    </option>
                    <option className="bg-[#0b0046]">Otro</option>
                  </select>
                </div>
              </div>

              {/* Campo: Mensaje (textarea) */}
              <div>
                <label
                  htmlFor="mensaje"
                  className="block text-sm font-semibold text-white/90 mb-2"
                >
                  Mensaje
                </label>
                <div className="relative">
                  <FiMessageSquare className="absolute left-4 top-4 text-white/50" />
                  <textarea
                    id="mensaje"
                    name="mensaje"
                    rows={6}
                    value={data.mensaje}
                    onChange={onChange}
                    required
                    placeholder="Describe tu solicitud con el mayor detalle posible..."
                    className="w-full bg-white/5 border border-white/15 rounded-xl py-3 pl-12 pr-4 placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-cyan-400/80 transition-all resize-y"
                  />
                </div>
              </div>

              {/* Alertas de feedback (éxito / error) */}
              {ok === true && (
                <div className="text-sm rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3">
                  ✅ Tu mensaje fue enviado. Te contactaremos al correo
                  proporcionado.
                </div>
              )}
              {ok === false && errorMsg && (
                <div className="text-sm rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3">
                  ⚠️ {errorMsg}
                </div>
              )}

              {/* Botón de envío con estados hover/tap y spinner cuando loading */}
              <motion.button
                type="submit"
                disabled={loading}
                className="w-full relative overflow-hidden bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-semibold py-4 rounded-xl shadow-lg shadow-cyan-500/20 focus:outline-none focus:ring-2 focus:ring-cyan-400/80 transition-all disabled:opacity-70"
                whileHover={{ scale: loading ? 1 : 1.02 }}
                whileTap={{ scale: loading ? 1 : 0.98 }}
              >
                <span className="inline-flex items-center justify-center gap-2">
                  {loading ? (
                    <>
                      <FiLoader className="animate-spin" /> Enviando...
                    </>
                  ) : (
                    "Enviar mensaje"
                  )}
                </span>
                {/* Efecto de brillo que cruza el botón (loop con CSS keyframes) */}
                <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none animate-[shine_1.6s_ease-in-out_infinite]" />
              </motion.button>

              {/* Nota legal corta */}
              <p className="text-xs text-white/60 text-center">
                Al enviar aceptas ser contactado al correo indicado.
              </p>
            </form>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default CentroMensajes;
