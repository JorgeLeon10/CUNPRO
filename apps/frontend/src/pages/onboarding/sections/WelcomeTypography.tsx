// src/pages/onboarding/sections/WelcomeTypography.tsx
import React from "react";
import { motion } from "framer-motion";
import { BookOpen, Clock, DollarSign } from "lucide-react";
import RotatingText from "@/components/Utils/RotatingText";
import { ACCENT_GRADIENT } from "../theme";

export default function WelcomeTypography() {
  return (
    <motion.section
      className="h-[60vh] flex flex-col items-center justify-center px-6 gap-6"
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
    >
      <div className="w-full flex flex-col items-center text-center">
        {/* H1 */}
        <h1 className="flex flex-wrap items-baseline justify-center gap-x-3 gap-y-2">
          <span
            className={`text-[clamp(38px,9vw,86px)] font-extrabold ${ACCENT_GRADIENT} bg-clip-text text-transparent`}
          >
            Bienvenid@ a
          </span>
          <span
            className={`text-[clamp(38px,9vw,86px)] font-extrabold ${ACCENT_GRADIENT} bg-clip-text text-transparent`}
          >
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

        {/* Rotador de beneficios */}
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
          mainClassName="block mt-5 min-h-[1.4em]"
          splitLevelClassName="inline-flex"
          elementLevelClassName={`text-[clamp(18px,3.2vw,28px)] font-semibold ${ACCENT_GRADIENT} bg-clip-text text-transparent`}
        />
      </div>

      {/* Subtítulo */}
      <motion.p
        className="max-w-3xl text-center text-white/90 text-[clamp(14px,2.4vw,18px)] leading-relaxed"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
      >
        Evalúa tus conocimientos con módulos dinámicos, recibe retroalimentación
        puntual y convalida asignaturas que ya dominas. Una experiencia diseñada
        para avanzar con calidad y eficiencia.
      </motion.p>

      {/* Pills informativas */}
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
  );
}
