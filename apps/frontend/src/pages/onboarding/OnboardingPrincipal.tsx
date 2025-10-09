// src/pages/auth/WelcomeScreen.tsx
import React, { useState, useEffect } from "react";
import Lottie from "lottie-react";
import { useRive, Layout, Fit, Alignment } from "@rive-app/react-canvas";
import KunjrAnimation from "../../assets/Rive/cunjr.riv";
import Like from "@/assets/onboarding/04_Like_Onboarding.riv";
import CUNLogo from "../../assets/images/LogoBlanco.svg";
import { useNavigate } from "react-router-dom";
import KunFinal from "../../assets/onboarding/Kun.json";
import Diseñadora from "../../assets/onboarding/Diseo.json";
import Abogada from "../../assets/onboarding/Derecho.json";
import { useAudio } from "../audio/useAudio";
import { motion, type Variants, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/useAuth";
import { BookOpen, Clock, DollarSign, FileText } from "lucide-react";

import OnboardingHero from "@/components/onboarding/onboardingHero";
import AnimatedSplitText from "@/components/onboarding/AnimatedSplitText";

import Click from "@/assets/onboarding/01_Click_Onboarding.riv";
import InteractiveClick from "@/components/onboarding/InteractiveClick";
import Hover from "@/assets/onboarding/02_Hover_Onboarding.riv";
import InteractiveHover from "@/components/onboarding/InteractiveHover";
import Button from "@/assets/onboarding/03_Button_Onboarding.riv";
import InteractiveButton from "@/components/onboarding/InteractiveButton";

import TextPressure from "@/components/Utils/TextPressure";
import FlechaScroll from "@/assets/onboarding/scroll.svg";
import RotatingText from "@/components/Utils/RotatingText";
import MagicBento from "@/components/Utils/MagicBento";


/* === THEME === */
const BG_GRADIENT =
  "bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f]";
const CARD_BG = "bg-white/5";
const CARD_BORDER = "border-white/10";
const ACCENT_GRADIENT =
  "bg-gradient-to-r from-cyan-300 via-cyan-400 to-blue-400";

/* === FRAME (no altera el flujo, no genera scroll) === */
const FixedFrame: React.FC = () => {
  return (
    <div className="pointer-events-none fixed inset-0 z-30">
      {/* Franja superior delgada con logo centrado */}
      <div className="absolute top-0 left-0 right-0">
        <div className="relative h-12 w-full bg-white/5 backdrop-blur-md">
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-center">
            <img
              src={CUNLogo}
              alt="CUN"
              className="h-7 w-auto object-contain drop-shadow-[0_2px_8px_rgba(34,211,238,0.35)]"
            />
          </div>
        </div>
      </div>

      {/* Borde perimetral suave (no usa padding/margin) */}
      <div className="absolute inset-0">
        <div className="h-full w-full rounded-2xl outline outline-1 outline-white/5" />
      </div>
    </div>
  );
};

const RIVE_STATE_MACHINE = "State Machine 1";

const RiveCharacterAnimation = () => {
  const { RiveComponent } = useRive({
    src: KunjrAnimation,
    stateMachines: RIVE_STATE_MACHINE,
    autoplay: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
  });
  return <RiveComponent />;
};

const AlejitoLike: React.FC = () => {
  const { RiveComponent } = useRive({
    src: Like,
    stateMachines: RIVE_STATE_MACHINE,
    autoplay: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
  });

  return (
    <div className="w-[260px] h-[260px] sm:w-[300px] sm:h-[300px] flex items-center justify-center">
      <RiveComponent />
    </div>
  );
};

const AnimatedText = ({
  text,
  el = "p",
  className,
  staggerDuration = 0.03,
  initialDelay = 0.04,
}: {
  text: string;
  el?: React.ElementType;
  className?: string;
  staggerDuration?: number;
  initialDelay?: number;
}) => {
  const Component = el;
  const letters = Array.from(text);
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: staggerDuration,
        delayChildren: initialDelay,
      },
    },
  };
  const childVariants: Variants = {
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: "spring", damping: 14, stiffness: 120 },
    },
    hidden: {
      opacity: 0,
      y: 18,
      transition: { type: "spring", damping: 14, stiffness: 120 },
    },
  };
  return (
    <Component className={className}>
      <motion.span
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="inline-block"
      >
        {letters.map((letter, index) => (
          <motion.span
            key={index}
            variants={childVariants}
            className="inline-block"
          >
            {letter === " " ? "\u00A0" : letter}
          </motion.span>
        ))}
      </motion.span>
    </Component>
  );
};

const WelcomeScreen: React.FC = () => {
  const navigate = useNavigate();
  const { play } = useAudio();
  const { user } = useAuth();
  const userName = user?.name || "Estudiante";

  const [showModal, setShowModal] = useState(false);
  const [termsChecked, setTermsChecked] = useState(false);
  const [hasAcceptedTerms, setHasAcceptedTerms] = useState(false);

  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  /* === Usamos un contenedor interno === */
  useEffect(() => {
    const prevBody = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevBody;
    };
  }, []);

  /* Spotlight */
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) =>
      setMousePosition({ x: e.clientX, y: e.clientY });
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  /* Persistencia T&C */
  useEffect(() => {
    const accepted = localStorage.getItem("cun.acceptedTerms") === "true";
    setHasAcceptedTerms(accepted);
  }, []);
  useEffect(() => {
    if (hasAcceptedTerms) localStorage.setItem("cun.acceptedTerms", "true");
  }, [hasAcceptedTerms]);

  /* Modal: ESC + bloqueo de scroll del body ya cubierto */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && showModal) setShowModal(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [showModal]);

  const handleNavigation = (
    path: string,
    sound: "ui.continue" | "ui.click" | "ui.popup" | "ui.modalOpen"
  ) => {
    play(sound);
    navigate(path);
  };

  const handleOpenModal = () => {
    play("ui.modalOpen");
    setTermsChecked(false);
    setShowModal(true);
  };
  const handleCloseModal = () => {
    play("ui.popup");
    setShowModal(false);
  };
  const handleAcceptAndClose = () => {
    if (termsChecked) {
      setHasAcceptedTerms(true);
      handleCloseModal();
    }
  };

  const buttonVariants: Variants = {
    hidden: { opacity: 0, scale: 0.92 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.45,
        type: "spring",
        stiffness: 120,
        delay: 0.35,
      },
    },
  };
  const sectionVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.18, duration: 0.5 },
    },
  };

  return (
    <div
      className={`h-screen w-full overflow-hidden ${BG_GRADIENT} text-white relative`}
    >
      {/* Glow blobs */}
      <div className="pointer-events-none absolute -top-32 -left-32 h-80 w-80 rounded-full bg-cyan-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl" />

      {/* Marco fijo */}
      <FixedFrame />

      {/* Spotlight */}
      <div
        className="pointer-events-none fixed inset-0 z-0 transition duration-300"
        style={{
          background: `radial-gradient(500px at ${mousePosition.x}px ${mousePosition.y}px, rgba(34, 211, 238, 0.12), transparent 70%)`,
        }}
      />

      <div className="pointer-events-none fixed bottom-6 left-1/2 -translate-x-1/2 z-20">
        <img
          src={FlechaScroll}
          alt=""
          className="w-16 h-16 animate-bounce opacity-90"
        />
      </div>
      <div
        id="page-scroll"
        className="h-full w-full overflow-y-auto scroll-smooth"
      >
        <main className="relative z-10">
          {/* Intro (espaciado superior para la franja fija) */}
          <motion.section className="relative min-h-screen w-full flex flex-col items-center justify-center pt-20">
            <motion.div
              className="w-full max-w-[520px] flex justify-center items-center"
              initial={{ opacity: 0, x: -40 }}
              animate={{
                opacity: 1,
                x: 0,
                transition: { duration: 0.4, delay: 0.2 },
              }}
            >
              <OnboardingHero />
            </motion.div>

            <motion.div
              className="w-full flex flex-col items-center text-center mt-8"
              initial="hidden"
              animate="visible"
              variants={{ visible: { transition: { staggerChildren: 0.2 } } }}
            >
              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 18 },
                  visible: { opacity: 1, y: 0 },
                }}
              >
                <h1 className="text-[clamp(28px,4.5vw,44px)] font-semibold leading-tight mb-3">
                  ¡Hola {userName}!
                </h1>
              </motion.div>
              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 18 },
                  visible: { opacity: 1, y: 0 },
                }}
              >
                <p className="text-white/80">
                  Te damos la bienvenida a la experiencia de homologación
                  interactiva.
                </p>
              </motion.div>
            </motion.div>
          </motion.section>

          {/* Bienvenida tipográfica */}
<motion.section
  className="h-[60vh] flex flex-col items-center justify-center px-6 gap-6"
  initial={{ opacity: 0, y: 10 }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true }}
  transition={{ duration: 0.6 }}
>
  <div className="w-full flex flex-col items-center text-center">
    {/* H1 fijo y correcto */}
    <h1 className="flex flex-wrap items-baseline justify-center gap-x-3 gap-y-2">
      <span className={`text-[clamp(38px,9vw,86px)] font-extrabold ${ACCENT_GRADIENT} bg-clip-text text-transparent`}>
        Bienvenid@ a
      </span>
      <span className={`text-[clamp(38px,9vw,86px)] font-extrabold ${ACCENT_GRADIENT} bg-clip-text text-transparent`}>
        CUN-PRO
      </span>
    </h1>

    {/* Subrayado */}
    <motion.div
      className="mx-auto mt-3 h-[4px] rounded-full bg-gradient-to-r from-cyan-300 via-cyan-400 to-blue-400"
      initial={{ width: "22%" }}
      animate={{ width: "72%" }}
      transition={{ duration: 1, ease: "easeInOut", delay: 0.15 }}
    />

    {/* Rotador de beneficios (línea independiente, elegante) */}
    <RotatingText
      texts={[
        "Homologación interactiva",
        "Rachas dinámicas",
        "Feedback inmediato",
        "Progreso en tiempo real",
        "Aprendizaje personalizado",
      ]}
      auto
      loop
      rotationInterval={1800}
      staggerDuration={0.015}
      animatePresenceMode="wait"
      // Mantiene altura estable entre cambios
      mainClassName="block mt-5 min-h-[1.4em]"
      splitLevelClassName="inline-flex"
      elementLevelClassName={`text-[clamp(18px,3.2vw,28px)] font-semibold ${ACCENT_GRADIENT} bg-clip-text text-transparent`}
    />
  </div>

            {/* Subtítulo más profesional */}
            <motion.p
            className="max-w-3xl text-center text-white/90 text-[clamp(14px,2.4vw,18px)] leading-relaxed"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
          >
            Evalúa tus conocimientos con módulos dinámicos, recibe
            retroalimentación puntual y convalida asignaturas que ya dominas.
            Una experiencia diseñada para avanzar con calidad y eficiencia.
          </motion.p>

            {/* Pills informativas en glass*/}
            <motion.div
              className="flex flex-wrap items-center justify-center gap-3"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.45 }}
            >
              <div className="flex items-center gap-2 rounded-full bg-white/5 border border-white/10 px-3 py-2 text-sm">
                <BookOpen className="w-4 h-4 text-cyan-300" />
                <span className="text-white/85">Contenido interactivo</span>
              </div>
              <div className="flex items-center gap-2 rounded-full bg-white/5 border border-white/10 px-3 py-2 text-sm">
                <Clock className="w-4 h-4 text-cyan-300" />
                <span className="text-white/85">60-65 min por módulo</span>
              </div>
              <div className="flex items-center gap-2 rounded-full bg-white/5 border border-white/10 px-3 py-2 text-sm">
                <DollarSign className="w-4 h-4 text-cyan-300" />
                <span className="text-white/85">Ahorra tiempo y costos</span>
              </div>
            </motion.div>
          </motion.section>

          {/* Codigo reemplazo */}
          {/* ¿Cómo funciona? */}
          <motion.section className="min-h-screen flex flex-col items-center justify-center py-24 px-6 gap-14">
            <AnimatedSplitText
              className="text-[clamp(28px,5vw,48px)] font-extrabold text-center"
              text="¿Cómo es el proceso de homologación?"
              as="h4"
 
            />

            <motion.p
              className="text-[clamp(14px,2.5vw,18px)] text-white/85 max-w-2xl text-center mx-auto leading-relaxed"
              variants={{ hidden: { opacity: 0 }, visible: { opacity: 1 } }}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              Selecciona la asignatura a homologar y completa el módulo interactivo.
              Si alcanzas el puntaje mínimo, ¡demostrarás tu dominio! De lo contrario,
              podrás reforzar los contenidos.
            </motion.p>

            <motion.div
              className="w-full max-w-5xl mx-auto"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              {/* Línea de progreso */}
              <div className="relative mx-auto max-w-5xl">
                <div className="absolute left-0 right-0 top-6 h-[3px] bg-white/10 rounded-full" />
                <motion.div
                  className="absolute left-0 top-6 h-[3px] rounded-full bg-gradient-to-r from-cyan-300 via-cyan-400 to-blue-400"
                  initial={{ width: "25%" }}
                  whileInView={{ width: "100%" }}
                  transition={{ duration: 1.2, ease: "easeInOut" }}
                  viewport={{ once: true }}
                />
              </div>

              {/* Cards interactivas */}
              <div className="w-full max-w-5xl mx-auto mt-10">
                <MagicBento
                items={[
                  {
                    label: "01",
                    title: "Elige tu asignatura",
                    description: "Selecciona la materia a homologar y revisa los criterios de evaluación.",
                    color: "rgba(0, 204, 255, 0.16)",     // cyan
                  },
                  {
                    label: "02",
                    title: "Completa la racha",
                    description: "Responde el módulo interactivo con preguntas dinámicas y feedback inmediato.",
                    color: "rgba(59, 130, 246, 0.16)",    // azul
                  },
                  {
                    label: "03",
                    title: "Valida tu dominio",
                    description: "Si alcanzas el puntaje mínimo, homologas automáticamente la materia.",
                    color: "rgba(147, 51, 234, 0.16)",    // violeta
                  },
                  {
                    label: "04",
                    title: "Refuerza y reintenta",
                    description: "Recibe recomendaciones personalizadas y vuelve a intentarlo cuando estés listo.",
                    color: "rgba(16, 185, 129, 0.16)",    // verde/emerald
                  },
                ]}
                glowColor="0, 204, 255"
                  spotlightRadius={500}
                  particleCount={100}
                  enableStars
                  enableSpotlight
                  enableBorderGlow
                  enableTilt
                  enableMagnetism
                  clickEffect
                  textAutoHide
                />
              </div>
            </motion.div>

            {/* Etiquetas informativas (opcional) */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {[
                { k: "Tiempo estimado", v: "6–10 min" },
                { k: "Intentos", v: "Múltiples" },
                { k: "Puntaje mínimo", v: "70%" },
              ].map((m) => (
                <div
                  key={m.k}
                  className="text-[12px] px-3 py-2 rounded-full bg-white/5 border border-white/10 text-white/80"
                >
                  <span className="text-white/60">{m.k}: </span>
                  <span className="font-semibold">{m.v}</span>
                </div>
              ))}
            </div>
          </motion.section>

          {/* Términos y Condiciones — versión pro, elegante y consistente */}
            <motion.section className="min-h-[90vh] flex flex-col lg:flex-row items-center justify-center p-8 gap-12">
              {/* Animación (se mantiene) */}
              <motion.div
                className="hidden lg:block w-1/3 max-w-md h-[26rem]"
                variants={sectionVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
              >
                <RiveCharacterAnimation />
              </motion.div>

              {/* Card legal / privacidad */}
              <motion.div
                className="w-full lg:w-2/3 max-w-2xl"
                variants={sectionVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
              >
                <div className="rounded-3xl p-[1px] bg-gradient-to-br from-white/25 via-white/10 to-white/5">
                    <div
                      id="tyc-card"
                      className={`${CARD_BG} backdrop-blur-xl rounded-3xl border ${CARD_BORDER} shadow-[0_12px_60px_-12px_rgba(0,0,0,0.55)]`}
                      // valor inicial para la barra de progreso
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any
                      style={{ ['--read' as any]: '0%' }}
                    >
                      {/* Encabezado */}
                      <div className="px-8 pt-8 pb-4 text-center">
                        <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 bg-white/5 border border-white/10 text-white/80 text-xs md:text-sm">
                          <span className="h-2 w-2 rounded-full bg-cyan-400" />
                          Marco legal y privacidad
                        </div>

                        <AnimatedText
                          text="Términos y Condiciones"
                          el="h2"
                          className={`mt-4 text-[clamp(22px,3.5vw,32px)] font-bold ${ACCENT_GRADIENT} bg-clip-text text-transparent`}
                          staggerDuration={0.01}
                          initialDelay={0}
                        />

                        <p className="mt-3 text-white/85 text-base md:text-lg leading-relaxed">
                          Antes de continuar, conoce cómo protegemos tus datos y las reglas de uso de la plataforma.
                        </p>

                        {/* Línea/indicador sutil */}
                        <motion.div
                          className="mx-auto mt-4 h-[3px] rounded-full bg-gradient-to-r from-cyan-300 via-cyan-400 to-blue-400 w-[70%]"
                          initial={{ scaleX: 0.3 }}
                          whileInView={{ scaleX: 1 }}
                          transition={{ duration: 0.9, ease: 'easeInOut' }}
                          viewport={{ once: true }}
                          style={{ transformOrigin: 'left' }}
                        />
                      </div>
                      

                    {/* Chips de confianza */}
                    <div className="px-6 md:px-8 mt-4 flex flex-wrap items-center justify-center gap-3">
                      <div className="flex items-center gap-2 rounded-full bg-white/5 border border-white/10 px-3 py-2 text-sm">
                        <BookOpen className="w-4 h-4 text-cyan-300" />
                        <span className="text-white/85">Uso educativo</span>
                      </div>
                      <div className="flex items-center gap-2 rounded-full bg-white/5 border border-white/10 px-3 py-2 text-sm">
                        <FileText className="w-4 h-4 text-cyan-300" />
                        <span className="text-white/85">Datos protegidos</span>
                      </div>
                      <div className="flex items-center gap-2 rounded-full bg-white/5 border border-white/10 px-3 py-2 text-sm">
                        <Clock className="w-4 h-4 text-cyan-300" />
                        <span className="text-white/85">Revisión periódica</span>
                      </div>
                    </div>

                    {/* Cuerpo con acordeones nativos (sin libs) */}
                    <div className="px-6 md:px-8 py-6 space-y-3">
                      {[
                        {
                          t: "1. Finalidad de la plataforma",
                          d: "La app está diseñada con fines académicos para evaluar y homologar asignaturas. Debe utilizarse de forma responsable y ética."
                        },
                        {
                          t: "2. Tratamiento y protección de datos",
                          d: "La información personal y académica se gestiona bajo políticas de confidencialidad, seguridad y uso limitado a fines institucionales."
                        },
                        {
                          t: "3. Propiedad intelectual",
                          d: "Los contenidos (preguntas, materiales, software y diseño) pertenecen a la institución o a sus respectivos autores/licenciatarios."
                        },
                        {
                          t: "4. Responsabilidades del usuario",
                          d: "Cualquier uso indebido, intento de manipulación de resultados o suplantación está prohibido y puede acarrear sanciones."
                        },
                        {
                          t: "5. Actualizaciones",
                          d: "Estos términos pueden ajustarse para mejorar la experiencia y el cumplimiento normativo. Te notificaremos los cambios relevantes."
                        }
                      ].map((item, idx) => (
                        <details
                          key={idx}
                          className="group rounded-xl border border-white/10 bg-white/5 px-4 py-3 open:bg-white/7 open:border-white/15 transition-colors"
                        >
                          <summary className="cursor-pointer select-none list-none flex items-center justify-between gap-3 text-white/90 font-medium">
                            <span>{item.t}</span>
                            <span className="shrink-0 rounded-md bg-white/10 px-2 py-1 text-xs text-white/70 group-open:rotate-180 transition-transform">▼</span>
                          </summary>
                          <p className="mt-2 text-sm text-white/80 leading-relaxed">{item.d}</p>
                        </details>
                      ))}
                    </div>

                    {/* Footer / acciones */}
                    <div className="px-6 md:px-8 pb-8 flex flex-col items-center gap-5">
                      <motion.span
                        onClick={handleOpenModal}
                        className="inline-flex items-center gap-2 text-lg text-cyan-300 hover:text-cyan-200 transition cursor-pointer"
                        whileHover={{ y: -1 }}
                      >
                        <FileText className="w-5 h-5" />
                        Leer documento completo
                      </motion.span>

                      <motion.button
                        onClick={() => handleNavigation("/dashboard", "ui.continue")}
                        disabled={!hasAcceptedTerms}
                        className="px-10 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-emerald-500 to-emerald-600 shadow-lg shadow-emerald-500/20 transition-all hover:shadow-emerald-500/30 disabled:from-gray-600 disabled:to-gray-700 disabled:text-gray-300 disabled:cursor-not-allowed relative overflow-hidden"
                        whileHover={{ scale: hasAcceptedTerms ? 1.02 : 1 }}
                        whileTap={{ scale: hasAcceptedTerms ? 0.98 : 1 }}
                      >
                        <span>Aceptar</span>
                        <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none animate-[shine_1.7s_ease-in-out_infinite]" />
                      </motion.button>

                      <p className="text-xs text-white/60 text-center">
                        Al aceptar, confirmas que has leído y comprendido el documento. Última actualización: 2025.
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.section>

          {/* Interactiva — versión pro con glass cards y microinteracciones */}
          <motion.section
            className="relative min-h-screen flex flex-col items-center justify-center py-24 px-6 overflow-hidden"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            {/* patrón sutil de fondo */}
            <div
              className="pointer-events-none absolute inset-0 opacity-[0.08]"
              style={{
                background:
                  "radial-gradient(circle at 15% 20%, rgba(34,211,238,.25), transparent 40%), radial-gradient(circle at 85% 80%, rgba(59,130,246,.25), transparent 40%)",
              }}
            />

            <motion.div
              className="flex flex-col items-center gap-6"
              variants={sectionVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              <AnimatedSplitText
                className="text-[clamp(28px,6vw,56px)] font-extrabold text-center"
                text="Explora lo interactivo"
                as="h2"
              />

              <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 bg-white/5 border border-white/10 text-white/80 text-xs md:text-sm backdrop-blur">
                <span className="h-2 w-2 rounded-full bg-cyan-400" />
                Pasa el cursor, toca o pulsa — verás respuestas en tiempo real
              </div>

              {/* Tarjetas */}
              <div className="w-full max-w-6xl grid grid-cols-1 md:grid-cols-3 gap-8 mt-10">
                {/* Card 1: Click */}
                <motion.div whileHover={{ y: -6 }} whileTap={{ scale: 0.98 }} className="relative rounded-3xl p-[1px] bg-gradient-to-br from-white/25 via-white/10 to-white/5">
                  <div className={`${CARD_BG} backdrop-blur-xl rounded-3xl border ${CARD_BORDER} p-6 h-full flex flex-col items-center text-center`}>
                    <div className="text-sm font-semibold text-white/80 mb-1">Interacción</div>
                    <h3 className="text-lg font-bold mb-1">Personajes</h3>
                    <div className="mx-auto mt-2 h-[3px] w-24 rounded-full bg-gradient-to-r from-cyan-300 via-cyan-400 to-blue-400" />
                    <div className="relative w-full mt-6 aspect-[4/3] rounded-2xl border border-white/10 bg-white/5 overflow-visible">
                      <motion.div
                        className="absolute inset-0 rounded-2xl blur-3xl"
                        style={{ background: "radial-gradient(closest-side, rgba(34,211,238,.2), transparent)" }}
                        animate={{ opacity: [0.25, 0.6, 0.25] }}
                        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                      />
                      <div className="relative z-10 w-full h-full flex items-center justify-center p-3">
                        <InteractiveClick src={Click} />
                      </div>
                    </div>
                    <p className="text-sm text-white/80 mt-4">Haz <span className="text-cyan-300 font-medium">click</span> y observa la reacción del personaje.</p>
                  </div>
                </motion.div>

                {/* Card 2: Hover */}
                <motion.div whileHover={{ y: -6 }} whileTap={{ scale: 0.98 }} className="relative rounded-3xl p-[1px] bg-gradient-to-br from-white/25 via-white/10 to-white/5">
                  <div className={`${CARD_BG} backdrop-blur-xl rounded-3xl border ${CARD_BORDER} p-6 h-full flex flex-col items-center text-center`}>
                    <div className="text-sm font-semibold text-white/80 mb-1">Interacción</div>
                    <h3 className="text-lg font-bold mb-1">Objetos</h3>
                    <div className="mx-auto mt-2 h-[3px] w-24 rounded-full bg-gradient-to-r from-cyan-300 via-cyan-400 to-blue-400" />
                    <div className="relative w-full mt-6 aspect-[4/3] rounded-2xl border border-white/10 bg-white/5 overflow-visible">
                      <motion.div
                        className="absolute inset-0 rounded-2xl blur-3xl"
                        style={{ background: "radial-gradient(closest-side, rgba(59,130,246,.2), transparent)" }}
                        animate={{ opacity: [0.25, 0.6, 0.25] }}
                        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 0.3 }}
                      />
                      <div className="relative z-10 w-full h-full flex items-center justify-center p-3">
                        <InteractiveHover src={Hover} />
                      </div>
                    </div>
                    <p className="text-sm text-white/80 mt-4">Pasa el <span className="text-cyan-300 font-medium">cursor</span> para descubrir animaciones contextuales.</p>
                  </div>
                </motion.div>

                {/* Card 3: Button */}
                <motion.div whileHover={{ y: -6 }} whileTap={{ scale: 0.98 }} className="relative rounded-3xl p-[1px] bg-gradient-to-br from-white/25 via-white/10 to-white/5">
                  <div className={`${CARD_BG} backdrop-blur-xl rounded-3xl border ${CARD_BORDER} p-6 h-full flex flex-col items-center text-center`}>
                    <div className="text-sm font-semibold text-white/80 mb-1">Interacción</div>
                    <h3 className="text-lg font-bold mb-1">Botones</h3>
                    <div className="mx-auto mt-2 h-[3px] w-24 rounded-full bg-gradient-to-r from-cyan-300 via-cyan-400 to-blue-400" />
                    <div className="relative w-full mt-6 aspect-[4/3] rounded-2xl border border-white/10 bg-white/5 overflow-visible">
                      <motion.div
                        className="absolute inset-0 rounded-2xl blur-3xl"
                        style={{ background: "radial-gradient(closest-side, rgba(34,211,238,.2), transparent)" }}
                        animate={{ opacity: [0.25, 0.6, 0.25] }}
                        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
                      />
                      <div className="relative z-10 w-full h-full flex items-center justify-center p-3">
                        <InteractiveButton src={Button} />
                      </div>
                    </div>
                    <p className="text-sm text-white/80 mt-4">Pulsa el <span className="text-cyan-300 font-medium">botón</span> y mira el resultado.</p>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </motion.section>

          {/* Final */}
          <motion.section className="relative min-h-screen flex items-center justify-center text-center overflow-hidden px-6 py-24">
            <div className="hidden lg:block absolute bottom-0 left-0 w-full h-[900px] overflow-hidden leading-none z-0 pointer-events-none">
              <svg className="w-full h-auto opacity-60" viewBox="0 0 1920 600">
                <path
                  d="M959.38,0H.31c89.55,119.1,192.87,191.12,269.81,234.64,136.88,77.43,232.69,88.69,385.26,172.85,125.8,69.39,207.52,142.75,256,192.51h96c48.48-49.76,130.2-123.12,256-192.51,152.57-84.16,248.38-95.42,385.26-172.85,76.94-43.52,180.26-115.54,269.81-234.64h-959.07Z"
                  fill="url(#gWave)"
                />
                <defs>
                  {/* Gradiente lineal base (fondo principal de la onda) */}
                  <linearGradient id="gWave" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="100%" stopColor="#011363" stopOpacity="1" />{" "}
                    {/* Azul oscuro */}
                    <stop
                      offset="50%"
                      stopColor="#2E3192"
                      stopOpacity="0.5"
                    />{" "}
                    {/* Azul profundo */}
                    <stop
                      offset="0%"
                      stopColor="#00BFFF"
                      stopOpacity="0.4"
                    />{" "}
                    {/* Azul claro */}
                  </linearGradient>

                  {/* Capa de brillo opcional (efecto sutil de iluminación superior) */}
                  <radialGradient
                    id="gWaveGlow"
                    cx="50%"
                    cy="0%"
                    r="80%"
                    fx="50%"
                    fy="0%"
                  >
                    <stop offset="0%" stopColor="rgba(34,211,238,0.5)" />
                    <stop offset="100%" stopColor="transparent" />
                  </radialGradient>
                </defs>
              </svg>
            </div>

            <motion.div
            className="relative z-10 w-full max-w-5xl mx-auto flex flex-col items-center gap-8"
            variants={sectionVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
          >
            <div className="w-full max-w-[920px] h-[120px] sm:h-[140px] md:h-[100px]">
              <TextPressure
                text="Comienza cuando quieras"
                className="w-full h-full"
                /* tuning fino */
                width={true}
                weight={true}
                italic={false}
                alpha={false}
                flex={true}        // separa cada letra, queda más “elástico”
                stroke={false}     // si quieres contorno, pon true y ajusta strokeColor/Width
                scale={true}       // ajusta en vertical si el alto es pequeño
                textColor="#FFFFFF"
                minFontSize={48}
              />
            </div>

              {/* STAGE ordenado y sin solapes */}
              <div className="relative w-full h-[360px] sm:h-[440px] md:h-[520px] lg:h-[560px]">
                {/* Bot/Mascota central — un poco más arriba */}
                <div className="absolute left-1/2 -translate-x-1/2 top-2 sm:top-0 md:top-60 z-40">
                  <div className="w-[220px] sm:w-[280px] md:w-[340px] lg:w-[350px]">
                    <Lottie animationData={KunFinal} loop autoPlay />
                  </div>
                </div>

                {/* Like flotante — debajo de la mascota, centrado */}
                <div className="absolute left-1/2 -translate-x-1/2 bottom-[96px] sm:bottom-[110px] md:bottom-[240px] z-30">
                  <AlejitoLike />
                </div>

                {/* Personajes laterales — anclados al fondo y separados */}
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 z-20 w-full max-w-[550px] top-30">
                  <div className="flex items-end justify-between">
                    <div className="w-28 sm:w-36 md:w-48 lg:w-[240px]">
                      <Lottie animationData={Diseñadora} loop autoPlay />
                    </div>
                    <div className="w-28 sm:w-36 md:w-48 lg:w-[240px]">
                      <Lottie animationData={Abogada} loop autoPlay />
                    </div>
                  </div>
                </div>
              </div>

              <motion.div
                className="flex flex-col sm:flex-row items-center justify-center gap-4 z-50"
                variants={{
                  hidden: { opacity: 0, y: 18 },
                  visible: { opacity: 1, y: 0 },
                }}
              >
                <motion.button
                  variants={buttonVariants}
                  onClick={() => handleNavigation("/tutorial", "ui.continue")}
                  className="px-10 py-4 rounded-xl font-bold text-white bg-gradient-to-r from-emerald-500 to-emerald-600 shadow-lg shadow-emerald-500/20 relative overflow-hidden"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Continuar
                  <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none animate-[shine_1.7s_ease-in-out_infinite]" />
                </motion.button>

                <motion.button
                  variants={buttonVariants}
                  onClick={() => handleNavigation("/dashboard", "ui.click")}
                  className="px-8 py-3 rounded-xl font-semibold bg-white/5 border border-white/10 text-white/90 hover:bg-white/10 transition-colors"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Saltar Tutorial
                </motion.button>
              </motion.div>
            </motion.div>
          </motion.section>
        </main>
      </div>

      {/* MODAL */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="tyc-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 flex items-center justify-center z-50 bg-black/70 backdrop-blur-sm"
            onClick={handleCloseModal}
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 26 }}
              className={`${CARD_BG} backdrop-blur-xl text-white border ${CARD_BORDER} rounded-2xl p-8 max-w-2xl w-full shadow-2xl m-4`}
              onClick={(e) => e.stopPropagation()}
            >
              <h3
                id="tyc-title"
                className={`text-2xl font-bold mb-6 text-center ${ACCENT_GRADIENT} bg-clip-text text-transparent`}
              >
                Términos y Condiciones de Uso
              </h3>
              <div className="max-h-[60vh] overflow-y-auto pr-2 text-zinc-200 text-sm space-y-4">
                <ol className="list-decimal pl-5 space-y-3">
                  <li>
                    <strong>Uso adecuado:</strong> Esta aplicación está diseñada
                    con fines educativos. Se debe usar de forma responsable y
                    ética.
                  </li>
                  <li>
                    <strong>Propiedad intelectual:</strong> Todos los
                    contenidos, incluyendo textos, gráficos y software,
                    pertenecen a la institución o a sus autores originales.
                  </li>
                  <li>
                    <strong>Datos personales:</strong> La información académica
                    y personal se tratará de forma confidencial y segura,
                    conforme a las políticas de protección de datos vigentes.
                  </li>
                  <li>
                    <strong>Responsabilidad:</strong> La institución no se hace
                    responsable del uso indebido de la app o de la información
                    proporcionada por el usuario.
                  </li>
                  <li>
                    <strong>Modificaciones:</strong> Los términos pueden cambiar
                    sin previo aviso, se recomienda revisarlos frecuentemente.
                  </li>
                </ol>
                <p className="mt-4 pt-4 border-t border-white/10">
                  Al continuar usando esta aplicación, reconoces haber leído y
                  aceptado estos términos en su totalidad.
                </p>
              </div>
              <div className="mt-8 flex flex-col items-center gap-4">
                <label
                  htmlFor="terms-checkbox"
                  className="flex items-center gap-3 cursor-pointer text-zinc-200 hover:text-white transition-colors"
                >
                  <input
                    id="terms-checkbox"
                    type="checkbox"
                    checked={termsChecked}
                    onChange={() => setTermsChecked(!termsChecked)}
                    className="h-5 w-5 rounded border-white/30 bg-transparent text-cyan-400 focus:ring-cyan-400 focus:ring-offset-transparent"
                  />
                  <span>He leído y acepto los términos y condiciones.</span>
                </label>
                <button
                  onClick={handleAcceptAndClose}
                  disabled={!termsChecked}
                  className="px-10 py-2 rounded-xl font-bold text-white bg-gradient-to-r from-emerald-500 to-emerald-600 shadow-lg shadow-emerald-500/20 transition-all hover:shadow-emerald-500/30 disabled:from-gray-600 disabled:to-gray-700 disabled:text-gray-300 disabled:cursor-not-allowed relative overflow-hidden"
                >
                  Aceptar
                  <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none animate-[shine_1.7s_ease-in-out_infinite]" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default WelcomeScreen;
