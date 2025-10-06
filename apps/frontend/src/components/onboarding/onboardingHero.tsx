import { motion } from "framer-motion";
import logoGlow from "@/assets/onboarding/LogoCun.webp";      // fondo (líneas/logo)
import Kun from "@/assets/onboarding/Kun2.svg"; // personaje clippeado

const OnboardingHero = () => {
  return (
    <div className="relative w-[360px] md:w-[460px] lg:w-[560px] aspect-square mx-auto">
      {/* Glow/logo detrás */}
      <motion.img
        src={logoGlow}
        alt=""
        className="pointer-events-none absolute inset-0 m-auto w-[70%] h-[70%] object-contain z-10 "
            draggable={false}
            style={{ willChange: "transform", transformOrigin: "50% 50%" }}
            initial={{ opacity: 1, scale: 1.7 }}                   // ← sin fade-in
            animate={{ opacity: 1, scale: [1.7, 1.8, 1.7] }}        // ← opacidad fija
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", repeatType: "mirror" }}
        />
      {/* Halo suave (sigue detrás del personaje) */}
      <div
        className="pointer-events-none absolute inset-0 rounded-full z-20"
    
      />

      {/* Personaje al frente */}
      <img
        src={Kun}
        alt="Mascota CUN"
        className="relative z-30 block w-full h-full opacity-100
                   drop-shadow-[0_0_12px_rgba(52,83,200,.25)]"
      
      />
    </div>
  );
};

export default OnboardingHero;