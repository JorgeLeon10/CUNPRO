// src/pages/auth/WelcomeScreen.tsx
import React, { useRef, useState, useEffect } from "react";
import Lottie from "lottie-react";
import { useRive, Layout, Fit, Alignment } from "@rive-app/react-canvas";
import KunjrAnimation from "../../assets/Rive/cunjr.riv";
import Like from "@/assets/onboarding/04_Like_Onboarding.riv";
import CUNLogo from "../../assets/images/logoblanco.svg";
import { useNavigate } from "react-router-dom";
import KunFinal from "../../assets/onboarding/Kun.json";
import Diseñadora from "../../assets/onboarding/Diseo.json";
import Abogada from "../../assets/onboarding/Derecho.json";
import { useAudio } from "../audio/useAudio";
import {
  motion,
  type Variants,
  AnimatePresence,
} from "framer-motion";
import { useAuth } from "@/context/useAuth";
import {
  BookOpen,
  Clock,
  DollarSign,
  FileText,
} from "lucide-react";

// Media
import OnboardingHero from "@/components/onboarding/onboardingHero";
import AnimatedSplitText from "@/components/onboarding/AnimatedSplitText";

// Animaciones Interactivas
import Click from "@/assets/onboarding/01_Click_Onboarding.riv";
import InteractiveClick from "@/components/onboarding/InteractiveClick";
import Hover from "@/assets/onboarding/02_Hover_Onboarding.riv";
import InteractiveHover from "@/components/onboarding/InteractiveHover";
import Button from "@/assets/onboarding/03_Button_Onboarding.riv";
import InteractiveButton from "@/components/onboarding/InteractiveButton";


//scroll
import FlechaScroll from "@/assets/onboarding/scroll.svg";


// --- Sub-componentes ---

const FixedFrame: React.FC = () => {
  return (
    <div className="pointer-events-none fixed inset-0 z-30">
      {/* FAJA SUPERIOR */}
      <div className="absolute top-0 left-0 right-0 ">
        <div className="relative h-8 md:h-10 w-full rounded-t-xl bg-[#3654c7]">
          {/* LOGO CENTRADO SOBRE LA FAJA */}
          <div className="absolute inset-x-0 -top-4 flex justify-center z-60 lg:pt-8">
            <img
              src={CUNLogo}
              alt="CUN"
              className="h-6 md:h-7 w-auto object-contain"
            />
          </div>
        </div>
      </div>

      {/* Borde perimetral */}
      <div className="h-full w-full ">
        <div
          className="
          h-full w-full rounded-2xl
          lg:border-t-[60px] md:border-t-[40px]
          border-r-[15px] border-b-[40px] border-l-[15px]
          border-[#3654c7]
          bg-transparent
          transition-colors duration-500
          "
        />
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
    layout: new Layout({
      fit: Fit.Contain,
      alignment: Alignment.Center,
    }),
  });

  return (
    <div className="w-[300px] h-[300px] flex items-center justify-center">
      <RiveComponent />
    </div>
  );
};

const BenefitIcon = ({ icon: Icon }: { icon: React.ElementType }) => (
  <motion.div
    className="relative mb-6"
    animate={{ y: [0, -6, 0] }}
    transition={{ duration: 3, ease: "easeInOut", repeat: Infinity }}
  >
    <div className="absolute inset-0.5 bg-[#00D3F2]/20 rounded-full z-0"></div>
    <div className="relative z-10 p-3 bg-[#02013A] rounded-full border border-[#00D3F2]/60">
      <Icon className="w-6 h-6 text-[#00D3F2]" />
    </div>
  </motion.div>
);

const BenefitCard = ({
  icon,
  title,
  children,
}: {
  icon: React.ElementType;
  title: string;
  children: React.ReactNode;
}) => (
  <motion.div
    variants={{ hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0 } }}
    whileHover={{ y: -8, borderColor: "#00D3F2" }}
    transition={{ type: "spring", stiffness: 300, damping: 20 }}
    className="bg-[#02013A]/80 backdrop-blur-lg p-8 rounded-2xl border border-[#3654c7] h-full text-center flex flex-col items-center cursor-pointer"
  >
    <BenefitIcon icon={icon} />
    <h3 className="font-bold text-xl mb-3 text-white">{title}</h3>
    <p className="text-gray-400 text-sm leading-relaxed">{children}</p>
  </motion.div>
);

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
      transition: { type: "spring", damping: 12, stiffness: 100 },
    },
    hidden: {
      opacity: 0,
      y: 20,
      transition: { type: "spring", damping: 12, stiffness: 100 },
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
          <motion.span key={index} variants={childVariants} className="inline-block">
            {letter === " " ? "\u00A0" : letter}
          </motion.span>
        ))}
      </motion.span>
    </Component>
  );
};

// --- Componente Principal ---

const WelcomeScreen: React.FC = () => {
  const navigate = useNavigate();
  const { play } = useAudio();
  const { user } = useAuth();
  const userName = user?.name || "Estudiante";
  const [showModal, setShowModal] = useState<boolean>(false);
  const [termsChecked, setTermsChecked] = useState<boolean>(false);
  const [hasAcceptedTerms, setHasAcceptedTerms] = useState<boolean>(false);

  const containerRef = useRef<HTMLDivElement>(null);



  // Parallax blobs



  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) =>
      setMousePosition({ x: event.clientX, y: event.clientY });
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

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
    hidden: { opacity: 0, scale: 0.9 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.5,
        type: "spring",
        stiffness: 100,
        delay: 0.4,
      },
    },
  };

  const sectionVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.2, duration: 0.5 },
    },
  };

  return (
    <div
      ref={containerRef}
      className="h-screen w-full overflow-y-auto overflow-x-hidden bg-[var(--bg)] text-white snap-y relative"
    >
      {/* Marco fijo y barra de progreso */}
      <FixedFrame />


     



      {/* Spotlight al mouse */}
      <div
        className="pointer-events-none fixed inset-0 z-0 transition duration-300"
        style={{
          background: `radial-gradient(600px at ${mousePosition.x}px ${mousePosition.y}px, rgba(0, 211, 242, 0.1), transparent 80%)`,
        }}
      />
       <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50">
        <img 
          src={FlechaScroll} 
          alt="Scroll down" 
          className="w-25 h-25 animate-bounce"
        />
      </div>

      {/* ============== SECCIONES INDEPENDIENTES (z-10) ============== */}
      <main className="relative z-10">
        {/* SECCIÓN 1 - Intro */}
        <motion.section className="relative h-screen w-full flex flex-col items-center justify-center bg-[#0D1E40]">
          <motion.div
            className="w-full max-w-[500px] flex justify-center items-center mt-30"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0, transition: { duration: 0.8, delay: 0.2 } }}
          >
            <OnboardingHero />
          </motion.div>

          <motion.div
            className="w-full flex flex-col items-center text-center mt-15"
            initial="hidden"
            animate="visible"
            variants={{ visible: { transition: { staggerChildren: 0.2 } } }}
          >
            <motion.div
              variants={{
                hidden: { opacity: 0, y: 20 },
                visible: { opacity: 1, y: 0 },
              }}
            >
              <h1 className="text-5xl md:text-4xl font-regular leading-tight mb-6 text-white text-center w-full">
                ¡Hola {userName}!
              </h1>
            </motion.div>
          </motion.div>
          {/* (El indicador de scroll ya no va aquí) */}
        </motion.section>

        {/* SECCIÓN 2 - Bienvenida */}
        <motion.section className="h-[60vh] flex flex-col items-center justify-center p-8 gap-16 bg-[#152F63]">
          <AnimatedSplitText
            className="text-9xl font-extrabold text-center text-[#ffffff]"
            text="BIENVENID@"
            as="h2"
          />
          <div className="max-w-2xl mx-auto">
            <p className="text-lg md:text-2xl text-[#ffffff] text-center leading-relaxed">
              Resolución de problemas interactiva, eficaz y divertida para el proceso de
              Homologación de la CUN.
            </p>
          </div>
        </motion.section>

        {/* SECCIÓN 3 - Homologación */}
        <motion.section className="min-h-screen flex flex-col items-center justify-center py-24 px-8 bg-[#021b4c] gap-15">
          <AnimatedSplitText
            className="text-6xl font-extrabold text-center text-white"
            text="¿Cómo es el proceso de homologación?"
            as="h4"
          />
          <motion.p
            className="text-lg text-gray-300 max-w-2xl text-center mx-auto leading-relaxed"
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
            className="max-w-5xl w-full grid md:grid-cols-3 gap-8"
            variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.2 } } }}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <BenefitCard icon={BookOpen} title="Valida tu Saber">
              Demuestra lo que ya sabes y avanza en tu carrera profesional.
            </BenefitCard>
            <BenefitCard icon={Clock} title="Ahorra Tiempo">
              Evita cursar materias que ya dominas y acelera tu graduación.
            </BenefitCard>
            <BenefitCard icon={DollarSign} title="Ahorra Dinero">
              Al homologar, reduces los costos asociados a tu matrícula.
            </BenefitCard>
          </motion.div>
        </motion.section>

        {/* SECCIÓN 4 - Condiciones */}
        <motion.section className="h-screen flex flex-col lg:flex-row items-center justify-center p-8 gap-12 bg-[#152F63]">
          <motion.div
            className="hidden lg:block w-1/3 max-w-md h-[28rem]"
            variants={sectionVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <RiveCharacterAnimation />
          </motion.div>

          <motion.div
            className="w-full lg:w-2/3 max-w-2xl"
            variants={sectionVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <div className="bg-[#ffffff] rounded-[22px] p-10 md:p-16 flex flex-col items-center border border-[#3654c7]">
              <AnimatedText
                text="Términos y Condiciones"
                el="h2"
                className="text-3xl md:text-4xl font-bold mt-4 mb-6 text-transparent bg-clip-text bg-[#3654c7]"
                staggerDuration={0.01}
                initialDelay={0}
              />
              <motion.p
                variants={{
                  hidden: { opacity: 0, y: 10 },
                  visible: { opacity: 1, y: 0 },
                }}
                className="max-w-2xl text-center text-[#3654c7] text-base md:text-lg leading-relaxed mb-6"
              >
                Para continuar, es necesario que aceptes nuestros términos de uso,
                políticas de privacidad y tratamiento de datos.
              </motion.p>
              <div className="flex flex-col items-center gap-6 mt-4">
                <motion.span
                  variants={{
                    hidden: { opacity: 0, y: 10 },
                    visible: { opacity: 1, y: 0 },
                  }}
                  onClick={handleOpenModal}
                  className="inline-flex items-center gap-2 text-lg text-[#3654c7] hover:text-teal-300 transition cursor-pointer"
                >
                  <FileText className="w-5 h-5" />
                  Leer y aceptar términos
                </motion.span>
                <motion.button
                  onClick={() => handleNavigation("/dashboard", "ui.continue")}
                  disabled={!hasAcceptedTerms}
                  className="px-8 py-2 bg-gradient-to-r from-[#17D26E] to-[#04A657] text-white rounded-full font-bold shadow-md transition-all duration-300 hover:shadow-lg hover:shadow-emerald-500/40 disabled:from-gray-600 disabled:to-gray-700 disabled:text-gray-400 disabled:shadow-none disabled:cursor-not-allowed"
                >
                  Aceptar
                </motion.button>
              </div>
            </div>
          </motion.div>
        </motion.section>

        {/* SECCIÓN 5 - Interactiva */}
        <motion.section className="min-h-screen flex flex-col items-center justify-center py-24 px-8 bg-[#021b4c]">
          <motion.div
            className="flex flex-col items-center gap-20"
            variants={sectionVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <AnimatedSplitText
              className="text-7xl font-extrabold text-center text-white"
              text="¡INTERACTÚA!"
              as="h2"
            />

            <div className="flex flex-col md:flex-row items-center justify-center gap-16">
              <div className="flex flex-col items-center gap-7">
                <InteractiveClick src={Click} />
                <h2
                  className="
                    text-xl sm:text-2xl md:text-3xl lg:text-4xl 
                    text-[#cad7ff] font-medium tracking-normal leading-relaxed 
                    text-center max-w-2xl mx-auto
                  "
                >
                  Personajes
                </h2>
              </div>

              <div className="flex flex-col items-center">
                <InteractiveHover src={Hover} />
                <h2
                  className="
                    text-xl sm:text-2xl md:text-3xl lg:text-4xl 
                    text-[#cad7ff] font-medium tracking-normal leading-relaxed 
                    text-center max-w-2xl mx-auto
                  "
                >
                  Objetos
                </h2>
              </div>

              <div className="flex flex-col items-center">
                <InteractiveButton src={Button} />
                <h2
                  className="
                    text-xl sm:text-2xl md:text-3xl lg:text-4xl 
                    text-[#cad7ff] font-medium tracking-normal leading-relaxed 
                    text-center max-w-2xl mx-auto
                  "
                >
                  Botones
                </h2>
              </div>
            </div>
          </motion.div>
        </motion.section>

        {/* SECCIÓN 6 - Final */}
        <motion.section
          className="relative min-h-screen flex items-center justify-center text-center bg-[#152F63] overflow-hidden px-6 py-24"
        >
          {/* Onda SVG de fondo */}
          <div className="hidden lg:block absolute bottom-0 left-0 w-full h-[950px] overflow-hidden leading-none z-0 pointer-events-none">
            <svg
              className="w-full h-auto"
              viewBox="0 0 1920 600"
              xmlns="http://www.w3.org/2000/svg"
              preserveAspectRatio="none"
            >
              <path
                d="M959.38,0H.31c89.55,119.1,192.87,191.12,269.81,234.64,136.88,77.43,232.69,88.69,385.26,172.85,125.8,69.39,207.52,142.75,256,192.51h96c48.48-49.76,130.2-123.12,256-192.51,152.57-84.16,248.38-95.42,385.26-172.85,76.94-43.52,180.26-115.54,269.81-234.64h-959.07Z"
                fill="#021b4c"
              />
            </svg>
          </div>

          {/* Contenido principal */}
          <motion.div
            className="relative z-10 w-full max-w-5xl mx-auto flex flex-col items-center gap-10"
            variants={sectionVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
          >
            <AnimatedText
              text="¿Listo para comenzar?"
              el="h2"
              className="text-4xl md:text-6xl lg:text-7xl font-extrabold text-white"
            />

            {/* Escenario para las animaciones */}
            <div className="relative w-full h-[320px] sm:h-[360px] md:h-[420px] lg:h-[460px]">
              {/* Mascota central */}
              <div className="absolute inset-0 flex items-center justify-center z-40 -bottom-80">
                <div className="w-full max-w-sm">
                  <Lottie animationData={KunFinal} loop autoPlay />
                </div>
              </div>

              {/* Like (flotando al centro inferior) */}
              <div className="absolute left-1/2 -translate-x-1/2 bottom-2 md:bottom-20 z-30">
                <AlejitoLike />
              </div>

              {/* Personajes laterales (grupo centrado con gap controlable) */}
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 z-10 -translate-y-20">
                <div className="flex items-end justify-center gap-3 sm:gap-4 md:gap-0">
                  <div className="w-40 h-40 sm:w-48 sm:h-48 md:w-[260px] md:h-[260px]">
                    <Lottie animationData={Diseñadora} loop autoPlay />
                  </div>
                  <div className="w-40 h-40 sm:w-48 sm:h-48 md:w-[260px] md:h-[260px]">
                    <Lottie animationData={Abogada} loop autoPlay />
                  </div>
                </div>
              </div>
            </div>

            {/* Botones */}
            <motion.div
              className="flex flex-col sm:flex-row items-center justify-center gap-4 z-50"
              variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
            >
              <motion.button
                variants={buttonVariants}
                onClick={() => handleNavigation("/tutorial", "ui.continue")}
                className="bg-gradient-to-r from-[#17D26E] to-[#04A657] text-white px-10 py-4 rounded-full font-bold text-lg shadow-lg shadow-emerald-500/30 transition-transform"
                whileHover={{ scale: 1.05 }}
              >
                Continuar
              </motion.button>

              <motion.button
                variants={buttonVariants}
                onClick={() => handleNavigation("/dashboard", "ui.click")}
                className="bg-transparent border-2 border-white/40 hover:bg-white/10 text-white/80 hover:text-white px-8 py-3 rounded-full font-semibold text-base transition-colors"
                whileHover={{ scale: 1.05 }}
              >
                Saltar Tutorial
              </motion.button>
            </motion.div>
          </motion.div>
        </motion.section>
      </main>

      {/* ============== MODAL ============== */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-70 backdrop-blur-sm"
            onClick={handleCloseModal}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="bg-[#02013A]/90 backdrop-blur-lg text-white border border-[#00D3F2] rounded-2xl p-8 max-w-2xl w-full shadow-2xl shadow-[#00D3F2]/20 m-4"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-2xl font-bold mb-6 text-center text-[#00D3F2]">
                Términos y Condiciones de Uso
              </h3>
              <div className="max-h-[60vh] overflow-y-auto pr-4 text-zinc-300 text-sm space-y-4">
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
                <p className="mt-4 pt-4 border-t border-[#00D3F2]/30">
                  Al continuar usando esta aplicación, reconoces haber leído y
                  aceptado estos términos en su totalidad.
                </p>
              </div>
              <div className="mt-8 flex flex-col items-center gap-4">
                <label
                  htmlFor="terms-checkbox"
                  className="flex items-center gap-3 cursor-pointer text-zinc-300 hover:text-white transition-colors"
                >
                  <input
                    id="terms-checkbox"
                    type="checkbox"
                    checked={termsChecked}
                    onChange={() => setTermsChecked(!termsChecked)}
                    className="h-5 w-5 rounded border-[#00D3F2]/50 bg-transparent text-[#00D3F2] focus:ring-[#00D3F2] focus:ring-offset-[#02013A]"
                  />
                  <span>He leído y acepto los términos y condiciones.</span>
                </label>
                <button
                  onClick={handleAcceptAndClose}
                  disabled={!termsChecked}
                  className="px-8 py-2 bg-gradient-to-r from-[#17D26E] to-[#04A657] text-white rounded-full font-bold shadow-md transition-all duration-300 hover:shadow-lg hover:shadow-emerald-500/40 disabled:from-gray-600 disabled:to-gray-700 disabled:text-gray-400 disabled:shadow-none disabled:cursor-not-allowed"
                >
                  Aceptar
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
