// src/components/PersonajeInteractivo.tsx

import { useEffect, useRef } from 'react';
import { useRive, Layout, useStateMachineInput, Fit, Alignment} from '@rive-app/react-canvas';
import Alejito from '@/assets/Rive/RiveTransversal/03_alejito_animation_chat.riv'; // <-- ¡IMPORTANTE: Usa la ruta a tu nuevo archivo .riv!

const STATE_MACHINE_NAME = "State Machine 1";

export default function PersonajeInteractivo() {
  const { RiveComponent, rive } = useRive({
    src: Alejito,
    stateMachines: STATE_MACHINE_NAME,
    autoplay: true,
    layout: new Layout({         // Configuramos cómo se ajusta la animación
            fit: Fit.Contain,
            alignment: Alignment.Center
        }) // Centra el Artboard dentro del canvas.
  });

  // --- Inputs de la State Machine ---
  const hoverInput = useStateMachineInput(rive, STATE_MACHINE_NAME, 'HoverOverFace');
  const unHoverInput = useStateMachineInput(rive, STATE_MACHINE_NAME, 'UnHoverOverFace');
  const pupilLInput = useStateMachineInput(rive, STATE_MACHINE_NAME, 'L Pupil Follower');
  const pupilRInput = useStateMachineInput(rive, STATE_MACHINE_NAME, 'R Pupil Follower');

  const componentRef = useRef<HTMLDivElement | null>(null);
  const isHoveringRef = useRef(false);

  // --- Lógica de Interacción ---

useEffect(() => {
    // Esta función se ejecutará cada vez que el mouse se mueva en CUALQUIER parte de la página
    const handleGlobalMouseMove = (event: MouseEvent) => {
      console.log('--- El mouse se movió en la ventana ---');
      if (!rive || !componentRef.current) return;

      const rect = componentRef.current.getBoundingClientRect();

      // --- Lógica de seguimiento de pupilas (SIEMPRE se ejecuta) ---
      if (pupilLInput && pupilRInput) {
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        const clampedX = Math.max(0, Math.min(x, rect.width));
        const clampedY = Math.max(0, Math.min(y, rect.height));
          console.log(`Posición relativa calculada: x=${Math.round(x)}, y=${Math.round(y)}`);
        const transformedPoint = rive.mapPointToArtboard({ x: clampedX, y:clampedY });
        
        if (transformedPoint) {
          pupilLInput.value = transformedPoint;
          pupilRInput.value = transformedPoint;
        }
      }

      // --- Lógica para detectar el hover ---
      if (hoverInput && unHoverInput) {
        const isCurrentlyHovering =
          event.clientX >= rect.left &&
          event.clientX <= rect.right &&
          event.clientY >= rect.top &&
          event.clientY <= rect.bottom;

        if (isCurrentlyHovering && !isHoveringRef.current) {
          isHoveringRef.current = true;
          hoverInput.value = true;
          unHoverInput.value = false;
        }
        else if (!isCurrentlyHovering && isHoveringRef.current) {
          isHoveringRef.current = false;
          hoverInput.value = false;
          unHoverInput.value = true;
        }
      }
    };

    window.addEventListener('mousemove', handleGlobalMouseMove);

    return () => {
      window.removeEventListener('mousemove', handleGlobalMouseMove);
    };
  }, [rive, hoverInput, unHoverInput, pupilLInput, pupilRInput]);

  return (
    <div ref={componentRef} className="w-full h-full">
      <RiveComponent />
    </div>
  );
} // 
