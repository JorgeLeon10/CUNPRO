// src/pages/onboarding/sections/TermsCard.tsx
import { motion } from "framer-motion";
import { FileText, BookOpen, Clock, Check } from "lucide-react";
import RiveCharacter from "../components/RiveCharacter";
import KunjrAnimation from "@/assets/Rive/cunjr.riv";
import { sectionVariants } from "../variants";
import { CARD_BG, CARD_BORDER, ACCENT_GRADIENT } from "../theme";

const DETAILS = [
  { t: "1. Finalidad de la plataforma", d: "La app está diseñada con fines académicos para evaluar y homologar asignaturas. Debe utilizarse de forma responsable y ética." },
  { t: "2. Tratamiento y protección de datos", d: "La información personal y académica se gestiona bajo políticas de confidencialidad, seguridad y uso limitado a fines institucionales." },
  { t: "3. Propiedad intelectual", d: "Los contenidos (preguntas, materiales, software y diseño) pertenecen a la institución o a sus respectivos autores/licenciatarios." },
  { t: "4. Responsabilidades del usuario", d: "Cualquier uso indebido, intento de manipulación de resultados o suplantación está prohibido y puede acarrear sanciones." },
  { t: "5. Actualizaciones", d: "Estos términos pueden ajustarse para mejorar la experiencia y el cumplimiento normativo. Te notificaremos los cambios relevantes." },
];

type Props = {
  onOpen: () => void;
  accepted: boolean;
};

export default function TermsCard({ onOpen, accepted }: Props) {
  return (
    <motion.section className="min-h-[90vh] flex flex-col lg:flex-row items-center justify-center p-8 gap-12">
      {/* Animación (desktop) */}
      <motion.div
        className="hidden lg:block w-1/3 max-w-md h-[26rem]"
        variants={sectionVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
      >
        <div className="w-full h-full">
          <RiveCharacter src={KunjrAnimation} />
        </div>
      </motion.div>

      {/* Tarjeta legal */}
      <motion.div
        className="w-full lg:w-2/3 max-w-2xl"
        variants={sectionVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
      >
        <div className="rounded-3xl p-[1px] bg-gradient-to-br from-white/25 via-white/10 to-white/5">
          <div className={`${CARD_BG} backdrop-blur-xl rounded-3xl border ${CARD_BORDER} shadow-[0_12px_60px_-12px_rgba(0,0,0,0.55)]`}>
            {/* Encabezado */}
            <div className="px-8 pt-8 pb-4 text-center">
              <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 bg-white/5 border border-white/10 text-white/80 text-xs md:text-sm">
                <span className="h-2 w-2 rounded-full bg-cyan-400" />
                Marco legal y privacidad
              </div>

              <h2 className={`mt-4 text-[clamp(22px,3.5vw,32px)] font-bold ${ACCENT_GRADIENT} bg-clip-text text-transparent`}>
                Términos y Condiciones
              </h2>

              <p className="mt-3 text-white/85 text-base md:text-lg leading-relaxed">
                Antes de continuar, conoce cómo protegemos tus datos y las reglas de uso de la plataforma.
              </p>

              <motion.div
                className="mx-auto mt-4 h-[3px] rounded-full bg-gradient-to-r from-cyan-300 via-cyan-400 to-blue-400 w-[70%]"
                initial={{ scaleX: 0.3 }}
                whileInView={{ scaleX: 1 }}
                transition={{ duration: 0.9, ease: "easeInOut" }}
                viewport={{ once: true }}
                style={{ transformOrigin: "left" }}
              />
            </div>

            {/* Chips */}
            <div className="px-6 md:px-8 mt-4 flex flex-wrap items-center justify-center gap-3">
              {[
                { Icon: BookOpen, label: "Uso educativo" },
                { Icon: FileText, label: "Datos protegidos" },
                { Icon: Clock, label: "Revisión periódica" },
              ].map(({ Icon, label }) => (
                <div key={label} className="flex items-center gap-2 rounded-full bg-white/5 border border-white/10 px-3 py-2 text-sm">
                  <Icon className="w-4 h-4 text-cyan-300" />
                  <span className="text-white/85">{label}</span>
                </div>
              ))}
              {accepted && (
                <div className="flex items-center gap-2 rounded-full bg-emerald-500/15 border border-emerald-400/20 px-3 py-2 text-sm">
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-200">Términos aceptados</span>
                </div>
              )}
            </div>

            {/* Cuerpo */}
            <div className="px-6 md:px-8 py-6 space-y-3">
              {DETAILS.map((item, idx) => (
                <details key={idx} className="group rounded-xl border border-white/10 bg-white/5 px-4 py-3 open:bg-white/7 open:border-white/15 transition-colors">
                  <summary className="cursor-pointer select-none list-none flex items-center justify-between gap-3 text-white/90 font-medium">
                    <span>{item.t}</span>
                    <span className="shrink-0 rounded-md bg-white/10 px-2 py-1 text-xs text-white/70 group-open:rotate-180 transition-transform">▼</span>
                  </summary>
                  <p className="mt-2 text-sm text-white/80 leading-relaxed">{item.d}</p>
                </details>
              ))}
            </div>

            {/* Footer / acciones (solo abrir modal) */}
            <div className="px-6 md:px-8 pb-8 flex flex-col items-center gap-5">
              <motion.span
                onClick={onOpen}
                className="inline-flex items-center gap-2 text-lg text-cyan-300 hover:text-cyan-200 transition cursor-pointer"
                whileHover={{ y: -1 }}
              >
                <FileText className="w-5 h-5" />
                Leer documento completo
              </motion.span>

              <p className="text-xs text-white/60 text-center">
                Al aceptar, confirmas que has leído y comprendido el documento. Última actualización: 2025.
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.section>
  );
}
