// src/components/Interactive/Chat.tsx

import { useRive, Layout, useStateMachineInput, Fit, Alignment } from '@rive-app/react-canvas';
import Alejito from '@/assets/Rive/RiveTransversal/03_alejito_animation_chat.riv';

const STATE_MACHINE_NAME = "State Machine 1";

export default function PersonajeInteractivo() {
  const { RiveComponent, rive } = useRive({
    src: Alejito,
    stateMachines: STATE_MACHINE_NAME,
    autoplay: true,
    layout: new Layout({
      fit: Fit.Contain,
      alignment: Alignment.Center,
    }),
  });

  // --- Inputs de la State Machine ---
  const hoverInput = useStateMachineInput(rive, STATE_MACHINE_NAME, 'HoverOverFace');
  const unHoverInput = useStateMachineInput(rive, STATE_MACHINE_NAME, 'UnHoverOverFace');
  const pupilLInput = useStateMachineInput(rive, STATE_MACHINE_NAME, 'L Pupil Follower');
  const pupilRInput = useStateMachineInput(rive, STATE_MACHINE_NAME, 'R Pupil Follower');

  // --- Lógica de Interacción ---
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!rive || !pupilLInput || !pupilRInput) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const transformedPoint = rive.mapPointToArtboard({ x, y });

    if (transformedPoint) {
      pupilLInput.value = transformedPoint;
      pupilRInput.value = transformedPoint;
    }
  };

  const handleMouseEnter = () => {
    if (hoverInput) hoverInput.value = true;
    if (unHoverInput) unHoverInput.value = false;
  };

  const handleMouseLeave = () => {
    if (hoverInput) hoverInput.value = false;
    if (unHoverInput) unHoverInput.value = true;
  };

  return (
    <div
      className="w-full h-full"
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <RiveComponent />
    </div>
  );
}