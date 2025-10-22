// apps/frontend/src/pages/onboarding/sections/FinalCta.tsx
import { motion } from "framer-motion";
import type { Variants } from "framer-motion";
import Lottie from "lottie-react";
import TextPressure from "@/components/Utils/TextPressure";
import AlejitoLike from "../components/AlejitoLike";
import { buttonVariants, sectionVariants } from "../variants";
import KunFinal from "@/assets/onboarding/Kun.json";
import Diseñadora from "@/assets/onboarding/Diseo.json";
import Abogada from "@/assets/onboarding/Derecho.json";

type Props = {
  onContinue: () => void;
  onSkip: () => void;
  disabled: boolean;
};

const ctaBlockVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
};

export default function FinalCta({ onContinue, onSkip, disabled }: Props) {
  const handleClick = (fn: () => void) => {
    if (disabled) return;
    fn();
  };

  return (
    <motion.section
      id="final-cta"
      className="relative min-h-screen flex items-center justify-center text-center overflow-hidden px-6 py-24"
    >
      <motion.div
        className="relative z-10 w-full max-w-5xl mx-auto flex flex-col items-center gap-8"
        variants={sectionVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
      >
        {/* título */}
        <div className="w-full max-w-[920px] h-[120px] sm:h-[140px] md:h-[100px]">
          <TextPressure
            text="Comienza cuando quieras"
            className="w-full h-full"
            width
            weight
            italic={false}
            alpha={false}
            flex
            stroke={false}
            scale
            textColor="#FFFFFF"
            minFontSize={48}
          />
        </div>

        {/* Escenario (igual que antes) */}
        <div className="relative w-full h-[360px] sm:h-[440px] md:h-[520px] lg:h-[560px]">
          {/* Kun central — oculto en móvil */}
          <div className="absolute left-1/2 -translate-x-1/2 top-2 sm:top-0 md:top-60 z-40 pointer-events-none hidden sm:block">
            <div className="w-[220px] sm:w-[280px] md:w-[340px] lg:w-[350px]">
              <Lottie animationData={KunFinal} loop autoPlay />
            </div>
          </div>
          <div className="absolute left-1/2 -translate-x-1/2 bottom-[50px] sm:bottom-[110px] md:bottom-[240px] z-30">
            <AlejitoLike />
          </div>
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 z-20 w-full max-w-[550px]">
            <div className="flex items-end justify-between">
              <div className="w-30 sm:w-36 md:w-48 lg:w-[240px]">
                <Lottie animationData={Diseñadora} loop autoPlay />
              </div>
              <div className="w-30 sm:w-36 md:w-48 lg:w-[240px]">
                <Lottie animationData={Abogada} loop autoPlay />
              </div>
            </div>
          </div>
        </div>

        {/* CTA */}
        <motion.div
          className="relative z-50 flex flex-col items-center justify-center gap-3 text-center"
          variants={ctaBlockVariants}
          initial="visible"
          animate="visible"
        >
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <motion.button
              variants={buttonVariants}
              initial="visible"
              animate="visible"
              onClick={() => handleClick(onContinue)}
              disabled={disabled}
              aria-disabled={disabled}
              onKeyDown={(e) => {
                if (disabled && (e.key === "Enter" || e.key === " ")) e.preventDefault();
              }}
              className={`px-10 py-4 rounded-xl font-bold relative overflow-hidden ${
                disabled
                  ? "bg-gray-700/70 text-gray-400 cursor-not-allowed"
                  : "text-white bg-gradient-to-r from-emerald-500 to-emerald-600 shadow-lg shadow-emerald-500/20"
              }`}
              whileHover={{ scale: disabled ? 1 : 1.03 }}
              whileTap={{ scale: disabled ? 1 : 0.98 }}
            >
              Continuar
              {!disabled && (
                <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none animate-[shine_1.7s_ease-in-out_infinite]" />
              )}
            </motion.button>

            <motion.button
              variants={buttonVariants}
              initial="visible"
              animate="visible"
              onClick={() => handleClick(onSkip)}
              disabled={disabled}
              aria-disabled={disabled}
              onKeyDown={(e) => {
                if (disabled && (e.key === "Enter" || e.key === " ")) e.preventDefault();
              }}
              className={`px-8 py-3 rounded-xl font-semibold transition-colors ${
                disabled
                  ? "bg-white/5 border border-white/10 text-white/40 cursor-not-allowed"
                  : "bg-white/5 border border-white/10 text-white/90 hover:bg-white/10"
              }`}
              whileHover={{ scale: disabled ? 1 : 1.03 }}
              whileTap={{ scale: disabled ? 1 : 0.98 }}
            >
              Saltar Tutorial
            </motion.button>
          </div>

          {disabled && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.15 }}
              className="text-xs text-white/70 mt-3 max-w-sm leading-relaxed"
              role="status"
              aria-live="polite"
            >
              Primero acepta los <span className="font-semibold text-white/90">términos y condiciones</span> para continuar.
            </motion.div>
          )}
        </motion.div>
      </motion.div>
    </motion.section>
  );
}
