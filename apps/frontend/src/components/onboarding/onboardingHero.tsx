import { motion, useAnimation, spring } from "framer-motion";
import { useEffect, useState } from "react";
import logoGlow from "@/assets/onboarding/LogoCun.webp";
import Kun from "@/assets/onboarding/Kun2.svg";




const OnboardingHero = () => {
  const spinControls = useAnimation();
  const scaleControls = useAnimation();
  const [rotation, setRotation] = useState(0);
  const [clicks, setClicks] = useState(0);
  const THRESHOLD = 10;      // ← cantidad de clics necesarios
  const WINDOW_MS = 1500;   // ← tiempo para contar clics (se reinicia si pasa este tiempo)

  const SPRING = { type: spring, stiffness: 120, damping: 30, mass: 1.2 };

  useEffect(() => {
    spinControls.start({ rotate: 360, transition: SPRING });
  }, []);

  useEffect(() => {
  if (clicks >= THRESHOLD) {
    scaleControls.start({
      scale: 1.3, // ← cuánto se expande
      transition: { type: "spring", stiffness: 200, damping: 20 },
    });
  }
  const t = setTimeout(() => {
    setClicks(0);
    scaleControls.start({ scale: 1, transition: { type: "spring", stiffness: 150, damping: 15 } });
  }, WINDOW_MS);
  return () => clearTimeout(t);
}, [clicks]);

  const handleClick = () => {
  setClicks((p) => p + 1);
  const next = rotation + 360;
  setRotation(next);
  spinControls.start({ rotate: next, transition: SPRING });
};

  return (
    <div className="relative w-[360px] md:w-[460px] lg:w-[560px] aspect-square mx-auto">

      {/* ===== Capa 1: ESFERA (fondo) — detrás de todo */}
      <motion.div
      className="absolute inset-0 m-auto z-0 rounded-full overflow-visible"
      style={{
        width: "90%",
        height: "90%",
        background:
          "radial-gradient(circle at 50% 45%, rgba(0,30,80,0.95) 0%, rgba(0,0,40,1) 90%)",
        boxShadow: `
          0 0 40px 10px rgba(0,204,255,0.25),
          inset 0 0 40px 10px rgba(0,204,255,0.15)
        `,
        border: "1px solid rgba(0,204,255,0.4)",
        backdropFilter: "blur(4px)",
        WebkitBackdropFilter: "blur(4px)",
      }}
      animate={{ scale: [1, 1.02, 1], opacity: [1, 0.95, 1] }}
      transition={{
        duration: 3,
        repeat: Infinity,
        repeatType: "mirror",
        ease: "easeInOut",
      }}
    />

      {/* ===== Capa 2: LOGO (quieto) — por encima de la esfera */}
      <motion.img
        src={logoGlow}
        alt="Logo"
        className="pointer-events-none absolute inset-0 m-auto w-[80%] h-[80%] object-contain z-10 -mt-2"
        draggable={false}
        style={{ transformOrigin: "50% 50%" }}
        initial={{ scale: 1.7 }}
        animate={{ scale: [1.7, 1.8, 1.7] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut", repeatType: "mirror" }}
      />

      {/* ===== Capa 3: ARO + PERSONAJE — arriba de todo, SIN sombras */}
      <motion.div className="relative z-20 w-full h-full cursor-pointer" animate={scaleControls}>
        <motion.div
          className="relative w-full h-full"
          style={{ transformOrigin: "50% 50%" }}
          animate={spinControls}
          onClick={handleClick}
        >
          {/* Aro luminoso (sin box-shadow para evitar sombra al expandir) */}
          <div
            className="pointer-events-none absolute inset-0 rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgba(0,128,255,0.18) 0%, rgba(0,128,255,0.10) 30%, transparent 70%)",
            }}
          />

          {/* Personaje (sin drop-shadow) */}
          <img
            src={Kun}
            alt="Mascota CUN"
            className="relative z-30 block w-full h-full"
            draggable={false}
          />
        </motion.div>
      </motion.div>
    </div>
  );
};

export default OnboardingHero;
