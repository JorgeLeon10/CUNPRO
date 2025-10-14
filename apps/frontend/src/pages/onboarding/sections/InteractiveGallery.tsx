// src/pages/onboarding/sections/InteractiveGallery.tsx
import React from "react";
import { motion } from "framer-motion";
import { CARD_BG, CARD_BORDER } from "../theme";
import { sectionVariants } from "../variants";

import AnimatedSplitText from "@/components/onboarding/AnimatedSplitText";
import InteractiveClick from "@/components/onboarding/InteractiveClick";
import InteractiveHover from "@/components/onboarding/InteractiveHover";
import InteractiveButton from "@/components/onboarding/InteractiveButton";

import ClickRiv from "@/assets/onboarding/01_Click_Onboarding.riv";
import HoverRiv from "@/assets/onboarding/02_Hover_Onboarding.riv";
import ButtonRiv from "@/assets/onboarding/03_Button_Onboarding.riv";

export default function InteractiveGallery() {
  return (
    <motion.section
      className="relative min-h-screen flex flex-col items-center justify-center py-24 px-6 overflow-hidden"
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
    >
      {/* patrón sutil */}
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
          {/* Click */}
          <motion.div
            whileHover={{ y: -6 }}
            whileTap={{ scale: 0.98 }}
            className="relative rounded-3xl p-[1px] bg-gradient-to-br from-white/25 via-white/10 to-white/5"
          >
            <div
              className={`${CARD_BG} backdrop-blur-xl rounded-3xl border ${CARD_BORDER} p-6 h-full flex flex-col items-center text-center`}
            >
              <div className="text-sm font-semibold text-white/80 mb-1">
                Interacción
              </div>
              <h3 className="text-lg font-bold mb-1">Personajes</h3>
              <div className="mx-auto mt-2 h-[3px] w-24 rounded-full bg-gradient-to-r from-cyan-300 via-cyan-400 to-blue-400" />
              <div className="relative w-full mt-6 aspect-[4/3] rounded-2xl border border-white/10 bg-white/5 overflow-visible">
                <motion.div
                  className="absolute inset-0 rounded-2xl blur-3xl"
                  style={{
                    background:
                      "radial-gradient(closest-side, rgba(34,211,238,.2), transparent)",
                  }}
                  animate={{ opacity: [0.25, 0.6, 0.25] }}
                  transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                />
                <div className="relative z-10 w-full h-full flex items-center justify-center p-3">
                  <InteractiveClick src={ClickRiv} />
                </div>
              </div>
              <p className="text-sm text-white/80 mt-4">
                Haz <span className="text-cyan-300 font-medium">click</span> y
                observa la reacción del personaje.
              </p>
            </div>
          </motion.div>

          {/* Hover */}
          <motion.div
            whileHover={{ y: -6 }}
            whileTap={{ scale: 0.98 }}
            className="relative rounded-3xl p-[1px] bg-gradient-to-br from-white/25 via-white/10 to-white/5"
          >
            <div
              className={`${CARD_BG} backdrop-blur-xl rounded-3xl border ${CARD_BORDER} p-6 h-full flex flex-col items-center text-center`}
            >
              <div className="text-sm font-semibold text-white/80 mb-1">
                Interacción
              </div>
              <h3 className="text-lg font-bold mb-1">Objetos</h3>
              <div className="mx-auto mt-2 h-[3px] w-24 rounded-full bg-gradient-to-r from-cyan-300 via-cyan-400 to-blue-400" />
              <div className="relative w-full mt-6 aspect-[4/3] rounded-2xl border border-white/10 bg-white/5 overflow-visible">
                <motion.div
                  className="absolute inset-0 rounded-2xl blur-3xl"
                  style={{
                    background:
                      "radial-gradient(closest-side, rgba(59,130,246,.2), transparent)",
                  }}
                  animate={{ opacity: [0.25, 0.6, 0.25] }}
                  transition={{
                    duration: 6,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: 0.3,
                  }}
                />
                <div className="relative z-10 w-full h-full flex items-center justify-center p-3">
                  <InteractiveHover src={HoverRiv} />
                </div>
              </div>
              <p className="text-sm text-white/80 mt-4">
                Pasa el <span className="text-cyan-300 font-medium">cursor</span>{" "}
                para descubrir animaciones contextuales.
              </p>
            </div>
          </motion.div>

          {/* Button */}
          <motion.div
            whileHover={{ y: -6 }}
            whileTap={{ scale: 0.98 }}
            className="relative rounded-3xl p-[1px] bg-gradient-to-br from-white/25 via-white/10 to-white/5"
          >
            <div
              className={`${CARD_BG} backdrop-blur-xl rounded-3xl border ${CARD_BORDER} p-6 h-full flex flex-col items-center text-center`}
            >
              <div className="text-sm font-semibold text-white/80 mb-1">
                Interacción
              </div>
              <h3 className="text-lg font-bold mb-1">Botones</h3>
              <div className="mx-auto mt-2 h-[3px] w-24 rounded-full bg-gradient-to-r from-cyan-300 via-cyan-400 to-blue-400" />
              <div className="relative w-full mt-6 aspect-[4/3] rounded-2xl border border-white/10 bg-white/5 overflow-visible">
                <motion.div
                  className="absolute inset-0 rounded-2xl blur-3xl"
                  style={{
                    background:
                      "radial-gradient(closest-side, rgba(34,211,238,.2), transparent)",
                  }}
                  animate={{ opacity: [0.25, 0.6, 0.25] }}
                  transition={{
                    duration: 6,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: 0.6,
                  }}
                />
                <div className="relative z-10 w-full h-full flex items-center justify-center p-3">
                  <InteractiveButton src={ButtonRiv} />
                </div>
              </div>
              <p className="text-sm text-white/80 mt-4">
                Pulsa el{" "}
                <span className="text-cyan-300 font-medium">botón</span> y mira
                el resultado.
              </p>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </motion.section>
  );
}
