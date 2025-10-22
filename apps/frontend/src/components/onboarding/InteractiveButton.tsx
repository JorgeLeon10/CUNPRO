import { useRive, useStateMachineInput } from "@rive-app/react-canvas";

interface RiveHoverProps {
  src: string; // ruta al .riv
}

const STATE_MACHINE_NAME = "State Machine 1"; // 👈 igual que en tu Rive
const HOVER_INPUT = "Boolean 1"; // 👈 nombre exacto del boolean input

const InteractiveHover: React.FC<RiveHoverProps> = ({ src }) => {
  const { rive, RiveComponent } = useRive({
    src,
    stateMachines: STATE_MACHINE_NAME,
    autoplay: true,
  });

  // Boolean input para hover
  const hoverInput = useStateMachineInput(
    rive,
    STATE_MACHINE_NAME,
    HOVER_INPUT
  );

  const handleMouseEnter = () => {
    if (hoverInput) hoverInput.value = true;
  };

  const handleMouseLeave = () => {
    if (hoverInput) hoverInput.value = false;
  };

  return (
    
    <div
      className="cursor-pointer w-[300px] h-[300px] flex items-center justify-center"

      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <RiveComponent />
    </div>
  );
};

export default InteractiveHover;