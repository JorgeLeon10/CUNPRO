// Importaciones de React y librerías externas
import React, { useEffect, useState, useRef, useCallback } from "react";
// Importa íconos de la librería Feather Icons (fi), Boxicons (bi), y Material Design (md).
import { FiMenu, FiUser, FiSettings, FiLogOut, FiX, FiVolume2, FiVolumeX, FiChevronLeft, FiChevronRight, FiMaximize, FiMinimize} from "react-icons/fi";
import { BiMessageRoundedDetail } from "react-icons/bi";
import { RiFlashlightLine } from "react-icons/ri";
import { MdOutlineAnalytics } from "react-icons/md";
// Importa `motion` para animaciones con Framer Motion.
import { motion } from "framer-motion";
// Importa el logo y el hook de enrutamiento de React Router.
import Logo from "../../assets/images/LogoBlanco.svg";
import { useNavigate } from "react-router-dom";
// Importa el hook de autenticación personalizado.
import { useAuth } from '../../context/AuthContext';
// Importa componentes y hooks de la librería Rive para animaciones.
import { useRive, Layout, Fit, Alignment, useStateMachineInput } from '@rive-app/react-canvas';
import TrofeoKunAnimado from "@/assets/Rive/RiveTransversal/01_Kun_Animation_trophy.riv";
// --- NUEVO --- Se corrigió el espacio en la importación
import BotonProcesoAcademico from "@/assets/Rive/Buttons/01_Dashboard_procesoAcademico.riv";
import BotonEstadisticasCurso from "@/assets/Rive/Buttons/02_Dashboard_estadisticascurso.riv";
import BotonCentroMensajeso from "@/assets/Rive/Buttons/03_Dashboard_centroMensajes.riv";

// Importa los videos de anuncios.
import V1 from '../../assets/Videos/Anuncio1.mp4';
import V7 from '../../assets/Videos/Anuncio2.mp4';
import V8 from '../../assets/Videos/Anuncio3.mp4';
import V4 from '../../assets/Videos/Anuncio4.mp4';
import V5 from '../../assets/Videos/Anuncio5.mp4';
import V3 from '../../assets/Videos/Anuncio6.mp4';
import V2 from '../../assets/Videos/Anuncio7.mp4';
import V6 from '../../assets/Videos/Anuncio8.mp4';
import V9 from '../../assets/Videos/Anuncio9.mp4';

// --- Tipos y datos simulados (mock) ---
// Define el tipo de dato para un objeto `Semester` (semestre).
type Semester = {
  id: number;
  title: string;
  subtitle: string;
  total: number;
  completed: number;
  color: "red-500" | "gray-500" | "green-500";
};

const RIVE_STATE_MACHINE = "State Machine 1";

// Datos de ejemplo para los semestres.
const semesters: Semester[] = [
  { id: 1, title: "primer semestre", subtitle: "Ciclo Básico", total: 8, completed: 0, color: "red-500" },
  { id: 2, title: "segundo semestre", subtitle: "Ciclo Básico 2 ", total: 8, completed: 0, color: "gray-500" },
  { id: 3, title: "tercer semestre", subtitle: "Ciclo Medio 3", total: 8, completed: 0, color: "green-500" },
  { id: 4, title: "cuarto semestre", subtitle: "Ciclo Medio 4", total: 8, completed: 0, color: "gray-500" },
  { id: 5, title: "quinto semestre", subtitle: "Ciclo Medio 5", total: 6, completed: 0, color: "red-500" },
  { id: 6, title: "sexto semestre", subtitle: "Ciclo Alto 6", total: 6, completed: 0, color: "red-500" },
  { id: 7, title: "séptimo semestre", subtitle: "Ciclo Alto 7", total: 8, completed: 0, color: "gray-500" },
  { id: 8, title: "octavo semestre", subtitle: "Ciclo Alto 8", total: 5, completed: 0, color: "red-500" },
  { id: 9, title: "Noveno semestre", subtitle: "Ultimo Cilclo 9", total: 5, completed: 0, color: "red-500" },
];

// Componente para la barra de progreso
const ProgressBar = ({ completed, total, color }: { completed: number; total: number; color: Semester["color"] }) => {
  const percentage = (completed / total) * 100;
  // Mapea el color a una clase de Tailwind CSS.
  const bgColors = { "red-500": "bg-red-500", "gray-500": "bg-gray-500", "green-500": "bg-green-500" };
  return (
    <div className="w-full h-2 bg-indigo-200 rounded-full overflow-hidden">
      <div className={`h-full ${bgColors[color]} transition-all duration-500`} style={{ width: `${percentage}%` }} />
    </div>
  );
};

// Función para obtener las iniciales de un nombre y apellido.
const getInitials = (n?: string, l?: string) => {
  const a = (n || "").trim().charAt(0);
  const b = (l || "").trim().charAt(0);
  const initials = `${a}${b}` || "A";
  return initials.toUpperCase();
};

/* ---------- Variants de animación (sutiles) ---------- */
// Variantes para animaciones de Framer Motion.
const pageFade = { initial: { opacity: 0 }, animate: { opacity: 1, transition: { duration: 0.35 } } };
const fadeUp = { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0, transition: { duration: 0.35 } } };
const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } } };
/* ---------------------------------------------------- */

/* ---------- Tiles y mensajes  ---------- */
// Componente de tarjeta de acción con un ícono.
const ActionTile = ({
  title,
  subtitle,
  icon: Icon,
  onClick,
}: {
  title: string;
  subtitle?: string;
  icon: React.ElementType;
  onClick: () => void;
}) => (
  <motion.button
    variants={fadeUp}
    whileTap={{ scale: 0.98 }}
    onClick={onClick}
    className="group w-full rounded-xl border border-slate-200/70 bg-white p-5 shadow hover:shadow-md transition-colors text-left cursor-pointer border"
  >
    <div className="flex items-start gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[indigo-50] text-indigo-600 ring-1 ring-indigo-100">
        <Icon size={20} />
      </div>
      <div className="min-w-0">
        <h4 className="text-base font-semibold leading-tight text-slate-900">{title}</h4>
        {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
      </div>
      <span className="ml-auto opacity-0 translate-x-1 text-slate-400 group-hover:opacity-100 group-hover:translate-x-0 transition">→</span>
    </div>
  </motion.button>
);

// Componente para la tarjeta de previsualización de mensajes.
const MessagePreviewCard = ({ onOpen, unread = 3 }: { onOpen: () => void; unread?: number }) => (
  <motion.div variants={fadeUp} className="rounded-xl border border-slate-200/70 bg-white text-slate-900 p-5 shadow hover:shadow-md transition">
    <div className="flex items-start gap-3">
      <div className="relative flex h-10 w-10 items-center justify-center rounded-lg bg-[yellow-50] text-yellow-600 ring-1 ring-[yellow-100]">
        <BiMessageRoundedDetail size={0} />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full bg-red-500 text-[10px] font-bold text-white flex items-center justify-center">
            {unread}
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <h4 className="text-base font-semibold">Centro de mensajes</h4>
        <p className="mt-0.5 text-xs text-slate-500 truncate">{unread > 0 ? `${unread} mensajes sin leer` : "Todo al día"}</p>
      </div>
      <button onClick={onOpen} className="rounded-lg bg-slate-900 text-white px-3 py-1.5 text-xs font-semibold hover:opacity-90 cursor-pointer">
        Ver
      </button>
    </div>
  </motion.div>
);
/* ----------------------------------------------------------------- */

/* ---------- Slider de videos (igual tamaños, con fade-in) ---------- */
type VideoItem = { src: string; poster?: string; title?: string };
type Corner = "tr" | "tl" | "br" | "bl";

// Componente para el slider de videos.
const VideoSlider: React.FC<{
  items: VideoItem[];
  className?: string;
  heightClass?: string;
  audioPos?: Corner;
}> = ({ items, className = "", heightClass = "h-56 md:h-64 xl:h-72", audioPos = "tr" }) => {
  // Estados para controlar el índice del video, el audio y la pantalla completa.
  const [idx, setIdx] = useState(0);
  const [audioOn, setAudioOn] = useState(false);
  const [isFs, setIsFs] = useState(false);
  // Referencias a los elementos del DOM.
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Funciones para avanzar y retroceder en el slider, memorizadas con `useCallback`.
  const next = useCallback(() => setIdx(i => (i + 1) % items.length), [items.length]);
  const prev = useCallback(() => setIdx(i => (i - 1 + items.length) % items.length), [items.length]);

  // Efecto para la reproducción del video cuando el índice cambia.
  useEffect(() => {
    if (!items.length) return;
    const v = videoRef.current;
    if (!v) return;
    v.muted = !audioOn; // Mutea el video según el estado.
    v.currentTime = 0; // Reinicia el video.
    v.play().catch(() => {});
    const onEnded = () => next();
    v.addEventListener("ended", onEnded); // Escucha el evento `ended` para avanzar.
    return () => v.removeEventListener("ended", onEnded);
  }, [idx, items.length, next]);

  // Efecto para controlar el audio sin reiniciar el video.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !audioOn;
    if (!v.paused) v.play().catch(() => {});
  }, [audioOn]);

  // --- Funciones para la API de Fullscreen, compatibles con múltiples navegadores ---
  const enterFullscreen = useCallback(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const v = videoRef.current as any;
    // Maneja Safari en iOS con su API propietaria.
    if (v && typeof v.webkitEnterFullscreen === "function") {
      v.webkitEnterFullscreen();
      setIsFs(true);
      return;
    }
    // Utiliza la API estándar para el resto de navegadores.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const target = (containerRef.current as any) || v;
    if (target && target.requestFullscreen) {
      target.requestFullscreen().catch(() => {});
    }
  }, []);

  const exitFullscreen = useCallback(() => {
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }, []);

  // Función para alternar entre pantalla completa y normal.
  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) exitFullscreen();
    else enterFullscreen();
  }, [enterFullscreen, exitFullscreen]);

  // Escucha los cambios de estado de la API de Fullscreen.
  useEffect(() => {
    const onChange = () => setIsFs(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  // Escucha los eventos específicos de iOS.
  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const v = videoRef.current as any;
    if (!v) return;
    const onBegin = () => setIsFs(true);
    const onEnd = () => setIsFs(false);
    v.addEventListener("webkitbeginfullscreen", onBegin);
    v.addEventListener("webkitendfullscreen", onEnd);
    return () => {
      v.removeEventListener("webkitbeginfullscreen", onBegin);
      v.removeEventListener("webkitendfullscreen", onEnd);
    };
  }, [idx]);

  // Muestra un mensaje si no hay videos.
  if (!items.length) {
    return (
      <div className={`relative rounded-2xl border border-white/40 bg-black/20 ${heightClass} ${className} flex items-center justify-center`}>
        <span className="text-sm text-white/70">Agrega videos al arreglo <code>videoItems</code></span>
      </div>
    );
  }

  const current = items[idx];
  // Objeto para posicionar los botones en la esquina seleccionada.
  const pos: Record<Corner, string> = { tr: "top-2 right-2", tl: "top-2 left-2", br: "bottom-2 right-2", bl: "bottom-2 left-2" };

  return (
    <motion.div
      ref={containerRef}
      variants={fadeUp}
      className={`relative rounded-2xl overflow-hidden border border-white/40 bg-black/20 backdrop-blur-sm shadow-lg ${heightClass} ${className}`}
    >
      <video
        key={idx} // La clave asegura que el video se reinicie al cambiar de índice.
        ref={videoRef}
        className="w-full h-full object-cover"
        src={current.src}
        poster={current.poster}
        autoPlay
        muted={!audioOn}
        playsInline
        preload="metadata"
        controls={false}
        onLoadedData={() => videoRef.current?.play().catch(() => {})}
        onError={(e) => console.error("Error cargando video:", current.src, e)}
      />

      {/* overlay sutil */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 to-black/0 z-10" />

      {/* Botones (audio + fullscreen) */}
      <div className={`absolute ${pos[audioPos]} z-20 flex gap-2`}>
        <button
          onClick={() => setAudioOn(on => !on)}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 backdrop-blur-md ring-1 ring-white/40 shadow-sm hover:bg-white/25 hover:ring-white/60 transition"
          title={audioOn ? "Desactivar audio" : "Activar audio"}
          aria-label={audioOn ? "Desactivar audio" : "Activar audio"}
        >
          {audioOn ? <FiVolume2 className="h-5 w-5 text-white drop-shadow" /> : <FiVolumeX className="h-5 w-5 text-white drop-shadow" />}
        </button>

        <button
          onClick={toggleFullscreen}
          className="hidden md:hidden lg:hidden xl:flex h-10 w-10 items-center justify-center rounded-full bg-white/15 backdrop-blur-md 
                   ring-1 ring-white/40 shadow-sm hover:bg-white/25 hover:ring-white/60 transition"
          title={isFs ? "Salir de pantalla completa" : "Pantalla completa"}
          aria-label={isFs ? "Salir de pantalla completa" : "Pantalla completa"}
        >
          {isFs ? (
            <FiMinimize className="h-5 w-5 text-white drop-shadow" />
          ) : (
            <FiMaximize className="h-5 w-5 text-white drop-shadow" />
          )}
        </button>
      </div>

      {/* Flechas de navegación */}
      <button
        onClick={prev}
        className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/35 p-2 text-white ring-1 ring-white/20 hover:bg-black/55 transition z-20 border"
        aria-label="Anterior"
      >
        <FiChevronLeft />
      </button>
      <button
        onClick={next}
        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/35 p-2 text-white ring-1 ring-white/20 hover:bg-black/55 transition z-20"
        aria-label="Siguiente"
      >
        <FiChevronRight />
      </button>

      {/* Puntos de navegación */}
      <div className="absolute bottom-2 left-0 right-0 flex items-center justify-center gap-1.5 z-20">
        {items.map((_, i) => (
          <span key={i} className={`h-1.5 rounded-full transition-all ${i === idx ? "w-5 bg-white" : "w-2 bg-white/50"}`} />
        ))}
      </div>
    </motion.div>
  );
};
/* ---------------------- fin slider ---------------------- */

// --- NUEVO COMPONENTE DE BOTÓN ANIMADO ---
type BotonAnimadoRiveProps = {
  onClick: () => void;
  riveSrc: string; //Prop para ruta archivo .riv
  aspectRatio: string; //Prop para la proporcion del botón
};

const BotonAnimadoRive: React.FC<BotonAnimadoRiveProps> = ({ onClick, riveSrc, aspectRatio }) => {
  const { RiveComponent, rive } = useRive({
    src: riveSrc, // Asumo que usas el archivo del botón solo
    stateMachines: "State Machine 1",
    autoplay: true,
    layout: new Layout({ 
      fit: Fit.Cover, // Contain es perfecto para esta estructura
      alignment: Alignment.Center
    }),
  });
  const hoverInput = useStateMachineInput(rive, "State Machine 1", "ButtonHover");
  
  // 2. Handlers de hover que solo afectan a ESTE componente
  const handleMouseEnter = () => { if (hoverInput) hoverInput.value = true; };
  const handleMouseLeave = () => { if (hoverInput) hoverInput.value = false; };

  return (  
    <motion.div
      variants={fadeUp}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      // 1. CONTENEDOR EXTERIOR: Simple, relativo y sin altura fija.
      className={`w-full relative cursor-pointer ${aspectRatio}`}
    >
      {/* 2. CONTENEDOR INTERIOR: Este crea la forma. */}
      {/* Usa aspect-ratio para ser responsive. Ajusta [5/2] a la proporción de tu botón. */}
      
        <RiveComponent className="w-full h-full" />
      
    </motion.div>
  );
};
// --- FIN DEL NUEVO COMPONENTE ---

// Componente principal del dashboard.
const Dashboard = () => {
  // --- PARTE LÓGICA ---
  const { user, isLoading } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();

  // Referencia para el elemento donde se colocará la animación de Rive.
  const trophyRef = useRef<HTMLDivElement | null>(null);

  // Hook para usar la animación de Rive del TROFEO.
  const { RiveComponent: TrofeoComponent, rive: riveTrofeo } = useRive({
    src: TrofeoKunAnimado,
    stateMachines: RIVE_STATE_MACHINE,
    autoplay: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.TopCenter })
  });

  // Hook para controlar un input de la máquina de estado de Rive del TROFEO.
  const trofeoHoveringInput = useStateMachineInput(riveTrofeo, "State Machine 1", "isHovering");
  // Funciones para activar/desactivar la animación al pasar el ratón.
  const handleTrofeoMouseEnter = () => { if (trofeoHoveringInput) trofeoHoveringInput.value = true; };
  const handleTrofeoMouseLeave = () => { if (trofeoHoveringInput) trofeoHoveringInput.value = false; };

  // Efecto que redirige al usuario a la página de inicio de sesión si no está autenticado.
  useEffect(() => { if (!isLoading && !user) navigate('/login'); }, [user, isLoading, navigate]);
  // Muestra un mensaje de carga si los datos del usuario no están listos.
  if (isLoading || !user) return <div>Cargando...</div>;

  // Prepara los datos del usuario para la visualización.
  const initials = getInitials(user?.name, user?.lastName);
  const schoolTitle = user?.school ? `Escuela ${user.school}` : "Escuela";
  const programTitle = user?.program || "Programa";

  // Funciones de navegación para los botones.
  const goToProgress = () => navigate('/dashboard/ProgressAcademic');
  const goToStats = () => navigate('/dashboard/estadisticas');
  const goToMessages = () => navigate('/dashboard/mensajes');

  // Arreglo de videos para el slider.
  const videoItems: { src: string; title: string }[] = [
    { src: V1, title: 'Bienvenida' },
    { src: V2, title: 'Anuncio' },
    { src: V3, title: 'Anuncio2' },
    { src: V4, title: 'Anuncio3' },
    { src: V5, title: 'Anuncio4' },
    { src: V6, title: 'Anuncio5' },
    { src: V7, title: 'Anuncio6' },
    { src: V8, title: 'Anuncio7' },
    { src: V9, title: 'Anuncio8' },
  ];

  // --- PARTE VISUAL ---
  return (
    <motion.div {...pageFade} className="relative min-h-screen bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] text-white font-inter p-4 md:p-10">
      
      {/* Menú de navegación lateral */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-50 flex">
          <motion.div initial={{ x: -200 }} animate={{ x: 0 }} exit={{ x: -200 }} transition={{ duration: 0.2 }} className="w-72 h-full bg-[#1E1B4B] text-white p-6 flex flex-col justify-between rounded-r-2xl shadow-lg">
            <div>
              
              <div className="flex justify-between items-center mb-6 ">
                <img src={Logo} alt="Logo" className="w-24 h-auto object-contain" />
                <button onClick={() => setIsMenuOpen(false)}><FiX className="text-white" size={24} /></button>
              </div>
              <ul className="space-y-5">
                <li className="flex items-center gap-4 text-sm font-medium hover:text-violet-400 cursor-pointer"><FiUser size={18} /> Perfil del estudiante</li>
                <li onClick={goToProgress} className="flex items-center gap-4 text-sm font-medium hover:text-violet-400 cursor-pointer"><RiFlashlightLine size={18} /> Progreso académico</li>
                <li onClick={goToStats} className="flex items-center gap-4 text-sm font-medium hover:text-violet-400 cursor-pointer"><MdOutlineAnalytics size={18} /> Estadísticas de cursos</li>
                <li onClick={goToMessages} className="flex items-center gap-4 text-sm font-medium hover:text-violet-400 cursor-pointer"><BiMessageRoundedDetail size={18} /> Centro de mensajes</li>
                <li className="flex items-center gap-4 text-sm font-medium hover:text-violet-400 cursor-pointer"><FiSettings size={18} /> Configuración</li>
              </ul>
            </div>
            <div className="space-y-4">
              <button className="flex items-center gap-3 text-sm font-medium hover:text-red-500"><FiLogOut size={18} /> Cerrar sesión</button>
              <div className="flex items-center gap-3 mt-4">
                <div className="w-7 h-7 rounded-full bg-yellow-500 flex items-center justify-center text-black font-bold">{initials}</div>
                <p className="text-sm">{user?.fullName || "Estudiante"}</p>
              </div>
            </div>
          </motion.div>
          <div className="flex-1 bg-[#00000070]" onClick={() => setIsMenuOpen(false)} />
        </div>
      )}

      {/* Header */}
      <motion.header variants={fadeUp} initial="hidden" animate="show" className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(user?.fullName || "Estudiante")}`} alt="Perfil" className="w-20 h-20 rounded-full bg-white" />
          <div>
            <h1 className="text-2xl font-bold">{user?.name || "Nombre"}</h1>
            <p className="text-lg font-medium">{user?.lastName || "Apellido"}</p>
          </div>
        </div>
        <button className="text-indigo-100 p-1 rounded-sm hover:bg-indigo-200 hover:text-slate-950 transition" onClick={() => setIsMenuOpen(true)}><FiMenu size={34} /></button>
      </motion.header>

      {/* Título de la escuela/programa */}
      <motion.h2 variants={fadeUp} initial="hidden" animate="show" className="text-4xl font-semibold mb-5">{schoolTitle}</motion.h2>

      {/* Panel superior con tarjetas de información */}
      <motion.div variants={stagger} initial="hidden" animate="show" className="w-full mb-6">
        <div className="grid grid-cols-1 gap-3 mb-5 items-start md:grid-cols-2 lg:[grid-template-columns:2.2fr_1fr_1.25fr]">
          {/* Tarjeta principal */}
          <motion.div variants={fadeUp} className="relative bg-white text-slate-950 p-8 rounded-xl shadow-md flex flex-col justify-between min-h-[280px]">
            {/* Contenedor de la animación de Rive (TROFEO) */}
            <div
              ref={trophyRef}
              onMouseEnter={handleTrofeoMouseEnter}
              onMouseLeave={handleTrofeoMouseLeave}
              className="
                absolute right-2
                top-25 sm:-top-6 md:-top-10 lg:-top-5
                w-28 h-28 sm:w-36 sm:h-36 md:w-44 md:h-44 lg:w-65 lg:h-56
                z-10
                pointer-events-none md:pointer-events-auto
                drop-shadow-[0_6px_5px_rgba(51,73,244,0.5)] 
              "
            >
              <TrofeoComponent className="w-full h-full" />
            </div>

            {/* Texto de la tarjeta */}
            <div>
              <p className="text-xl font-semibold">
                {user?.school ? user.school.split(' ')[0] : 'Programa'}
              </p>
              <h3 className="text-3xl font-bold">{programTitle}</h3>
            </div>

            {/* Barra de progreso de la tarjeta */}
            <div className="mt-4">
              <p className="text-sm font-semibold text-gray-400 mb-1">Avance 50%</p>
              <div className="w-full h-2 bg-indigo-100 rounded-full overflow-hidden">
                <div className="h-full bg-yellow-400 transition-all duration-500" style={{ width: '50%' }} />
              </div>
            </div>

          </motion.div>

          {/* Tiles y mensajes */}
          <div className="grid grid-cols-1 gap-4">
            <BotonAnimadoRive
              onClick = {goToProgress}
              riveSrc = {BotonProcesoAcademico}
              aspectRatio = "aspect-[365/80]"
            />
            
            <BotonAnimadoRive
              onClick={goToProgress}
              riveSrc={BotonEstadisticasCurso}
              aspectRatio="aspect-[365/80]"
            />

            <BotonAnimadoRive
              onClick={goToMessages}
              riveSrc={BotonCentroMensajeso}
              aspectRatio="aspect-[365/80]"
              />
            
            
          </div>

          {/* Slider de videos */}
          <VideoSlider items={videoItems} heightClass="h-56 md:h-62 xl:h-70" audioPos="tr" />
        </div>
      </motion.div>

      {/* Tarjetas de semestre */}
      <motion.div variants={stagger} initial="hidden" animate="show" className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
        {semesters.map((semester, i) => (
        <motion.div
          key={semester.id}
          variants={fadeUp}
          whileHover={{ y: -2 }}
          transition={{ delay: i * 0.04 }}
        >
          <SemesterCard semester={semester} />
        </motion.div>
      ))}
      </motion.div>
    </motion.div>
  );
};

// Componente de tarjeta de semestre.
const SemesterCard = ({ semester }: { semester: Semester }) => {
  const navigate = useNavigate();
  const handleClick = () => navigate(`/dashboard/semestre/${semester.id}`);

  return (
    <div onClick={handleClick} className="bg-white text-slate-900 rounded-xl border shadow p-4 flex flex-col justify-between cursor-pointer hover:shadow-md transition">
      <div>
        <p className="text-xs font-semibold leading-snug text-slate-500">{semester.subtitle}</p>
        <h3 className="text-lg font-semibold">{semester.title}</h3>
      </div>
      <div className="mt-2">
        <ProgressBar completed={semester.completed} total={semester.total} color={semester.color} />
        <p className="text-right text-sm font-bold text-gray-400 mt-1">{semester.completed}/{semester.total}</p>
      </div>
    </div>
  );
};

export default Dashboard;