// src/components/PersonajeInteractivo.tsx
import { useEffect, useRef } from "react";
import {
  useRive,
  Layout,
  useStateMachineInput,
  Fit,
  Alignment,
} from "@rive-app/react-canvas";
import Alejito from "@/assets/Rive/RiveTransversal/03_alejito_animation_chat.riv";

const SM = "State Machine 1";

export default function PersonajeInteractivo() {
  const { RiveComponent, rive } = useRive({
    src: Alejito,
    stateMachines: SM,
    autoplay: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
  });

  const hover = useStateMachineInput(rive, SM, "HoverOverFace");
  const unHover = useStateMachineInput(rive, SM, "UnHoverOverFace");
  const left = useStateMachineInput(rive, SM, "L Pupil Follower");
  const right = useStateMachineInput(rive, SM, "R Pupil Follower");

  const hostRef = useRef<HTMLDivElement | null>(null);
  const raf = useRef<number | null>(null);

  useEffect(() => {
    if (!rive || !hostRef.current || !left || !right) return;

    // Activa hover global en cuanto el usuario entra
    const onEnter = () => {
      if (hover && unHover) {
        hover.value = true;
        unHover.value = false;
      }
    };
    const onLeave = () => {
      if (hover && unHover) {
        hover.value = false;
        unHover.value = true;
      }
    };

    const onMove = (e: PointerEvent) => {
      // Tomamos un área "virtual" = el tamaño del canvas visible
      const rect = hostRef.current!.getBoundingClientRect();

      // Normalizamos en toda la ventana 0..1
      const nx = e.clientX / window.innerWidth;
      const ny = e.clientY / window.innerHeight;

      // Lo reescalamos a coords locales del canvas
      const local = { x: nx * rect.width, y: ny * rect.height };

      // Proyectamos al artboard
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const pt = (rive as any).mapPointToArtboard
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ? (rive as any).mapPointToArtboard(local)
      : local; // fallback si no existiera
      if (!pt) return;

      if (raf.current) cancelAnimationFrame(raf.current);
      raf.current = requestAnimationFrame(() => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (left as any).value = pt;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (right as any).value = pt;
      });
    };

    window.addEventListener("pointerenter", onEnter);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("mouseleave", onLeave);

    return () => {
      window.removeEventListener("pointerenter", onEnter);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("mouseleave", onLeave);
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [rive, hover, unHover, left, right]);

  return (
    <div ref={hostRef} className="w-full h-full">
      <RiveComponent />
    </div>
  );
}
