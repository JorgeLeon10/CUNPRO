// src/components/DashboardPrincipal/RiveButton.tsx
import { motion } from "framer-motion";
import { useRive, Layout, Fit, Alignment, useStateMachineInput } from "@rive-app/react-canvas";

type Props = {
  src: string;                 // .riv a usar en ESTA variante
  stateMachine?: string;       // por defecto "ButtonSM"
  label?: string;
  onClick?: () => void;
  className?: string;          // ej: "aspect-[365/72] w-full"
  fit?: Fit;                   // por si quieres cambiar el Fit en una variante
};

export default function RiveButtonBasic({
  src,
  stateMachine = "State Machine 1",
  label = "Acción",
  onClick,
  className = " w-full",
  fit = Fit.Contain,          // seguro y no recorta
}: Props) {
  const { RiveComponent, rive } = useRive({
    src,
    stateMachines: stateMachine,
    autoplay: true,
    layout: new Layout({ fit, alignment: Alignment.Center }),
  });

  const hover = useStateMachineInput(rive, stateMachine, "ButtonisHover");

  return (
    <motion.button
      type="button"
      aria-label={label}
      onClick={onClick}
      onMouseEnter={() => hover && (hover.value = true)}
      onMouseLeave={() => hover && (hover.value = false)}
      whileTap={{ scale: 0.98 }}
      className={`relative block cursor-pointer rounded-2xl focus:outline-none ${className}`}
    >
      <RiveComponent style={{ width: "100%", height: "100%", display: "block" }} />
    </motion.button>
  );
}