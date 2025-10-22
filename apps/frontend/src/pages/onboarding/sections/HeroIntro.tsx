import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Hand } from "lucide-react";
import OnboardingHero from "@/components/onboarding/onboardingHero";

export default function HeroIntro({ userName }: { userName: string }) {
  const [showHint, setShowHint] = useState(true);
  const heroWrapRef = useRef<HTMLDivElement | null>(null);

  // Oculta el hint al primer scroll (usuario ya entendió que puede avanzar)
  useEffect(() => {
    const onScroll = () => setShowHint(false);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Auto-ocultar a los 5s por si el usuario no interactúa
  useEffect(() => {
    const t = setTimeout(() => setShowHint(false), 3000);
    return () => clearTimeout(t);
  }, []);

  // Si el usuario hace clic/tap sobre el personaje, ocultamos el hint
  const handleAnyPointerDown = () => setShowHint(false);

  return (
    <motion.section className="relative min-h-screen w-full flex flex-col items-center justify-center pt-20">
      {/* Wrapper interactivo (no bloquea el click del componente interno) */}
      <motion.div
        ref={heroWrapRef}
        onPointerDown={handleAnyPointerDown}
        className="relative w-full max-w-[520px] flex justify-center items-center cursor-pointer"
        initial={{ opacity: 0, x: -40 }}
        animate={{ opacity: 1, x: 0, transition: { duration: 0.4, delay: 0.2 } }}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.99 }}
        aria-label="Personaje interactivo. Haz clic para hacerlo girar."
      >
        {/* Anillos de pulso sutiles (no interceptan el click) */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="absolute h-[78%] w-[78%] rounded-full border border-white/15 animate-[ping_2.4s_ease-out_infinite]" />
          <span className="absolute h-[92%] w-[92%] rounded-full border border-white/10 animate-[ping_3s_ease-out_infinite]" />
        </div>

        {/* Personaje (tu componente actual) */}
        <OnboardingHero />

        {/* Chip/tooltip de ayuda (aparece sólo al inicio) */}
        {showHint && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.25 }}
            className="absolute -bottom-8 left-1/2 -translate-x-1/2"
          >
            <div className="flex items-center gap-2 rounded-full bg-white/10 backdrop-blur px-3 py-1.5 text-sm text-white shadow-lg ring-1 ring-white/20">
              <Hand className="h-4 w-4" />
              <span className="whitespace-nowrap">Haz clic para interactuar</span>
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* Texto de bienvenida */}
      <motion.div
        className="w-full flex flex-col items-center text-center mt-8"
        initial="hidden"
        animate="visible"
        variants={{ visible: { transition: { staggerChildren: 0.2 } } }}
      >
        <motion.h1
          variants={{ hidden: { opacity: 0, y: 18 }, visible: { opacity: 1, y: 0 } }}
          className="text-[clamp(28px,4.5vw,44px)] font-semibold leading-tight mb-3"
        >
          ¡Hola {userName}!
        </motion.h1>
        <motion.p
          variants={{ hidden: { opacity: 0, y: 18 }, visible: { opacity: 1, y: 0 } }}
          className="text-white/80"
        >
          Te damos la bienvenida a la experiencia de homologación interactiva.
        </motion.p>
      </motion.div>
    </motion.section>
  );
}
