import { motion } from "framer-motion";
import AnimatedSplitText from "@/components/onboarding/AnimatedSplitText";
import MagicBento from "@/components/Utils/MagicBento";

const LABELS = [
  { k: "Tiempo estimado", v: "6–10 min" },
  { k: "Intentos", v: "Múltiples" },
  { k: "Puntaje mínimo", v: "70%" },
];

const ITEMS = [
  { label:"01", title:"Elige tu asignatura", description:"Selecciona la materia a homologar y revisa los criterios de evaluación.", color:"rgba(0, 204, 255, 0.16)" },
  { label:"02", title:"Completa la racha", description:"Responde el módulo interactivo con preguntas dinámicas y feedback inmediato.", color:"rgba(59, 130, 246, 0.16)" },
  { label:"03", title:"Valida tu dominio", description:"Si alcanzas el puntaje mínimo, homologas automáticamente la materia.", color:"rgba(147, 51, 234, 0.16)" },
  { label:"04", title:"Refuerza y reintenta", description:"Recibe recomendaciones personalizadas y vuelve a intentarlo cuando estés listo.", color:"rgba(16, 185, 129, 0.16)" },
];

export default function HowItWorks() {
  return (
    <motion.section className="min-h-screen flex flex-col items-center justify-center py-24 px-6 gap-14">
      <AnimatedSplitText className="text-[clamp(28px,5vw,48px)] font-extrabold text-center"
        text="¿Cómo es el proceso de homologación?" as="h4" />
      <motion.p
        className="text-[clamp(14px,2.5vw,18px)] text-white/85 max-w-2xl text-center mx-auto leading-relaxed"
        initial={{opacity:0}} whileInView={{opacity:1}} viewport={{ once:true }}>
        Selecciona la asignatura a homologar y completa el módulo interactivo. Si alcanzas el puntaje mínimo, ¡demostrarás tu dominio! De lo contrario, podrás reforzar los contenidos.
      </motion.p>

      <motion.div className="w-full max-w-5xl mx-auto" initial={{opacity:0,y:20}}
        whileInView={{opacity:1,y:0}} transition={{duration:.6}} viewport={{once:true}}>
        <div className="relative mx-auto max-w-5xl">
          <div className="absolute left-0 right-0 top-6 h-[3px] bg-white/10 rounded-full" />
          <motion.div className="absolute left-0 top-6 h-[3px] rounded-full bg-gradient-to-r from-cyan-300 via-cyan-400 to-blue-400"
            initial={{width:"25%"}} whileInView={{width:"100%"}} transition={{duration:1.2,ease:"easeInOut"}}
            viewport={{once:true}} />
        </div>

        <div className="w-full max-w-5xl mx-auto mt-10">
          <MagicBento items={ITEMS} glowColor="0, 204, 255"
            spotlightRadius={500} particleCount={100}
            enableStars enableSpotlight enableBorderGlow enableTilt enableMagnetism clickEffect textAutoHide />
        </div>
      </motion.div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {LABELS.map(m=>(
          <div key={m.k} className="text-[12px] px-3 py-2 rounded-full bg-white/5 border border-white/10 text-white/80">
            <span className="text-white/60">{m.k}: </span><span className="font-semibold">{m.v}</span>
          </div>
        ))}
      </div>
    </motion.section>
  );
}
