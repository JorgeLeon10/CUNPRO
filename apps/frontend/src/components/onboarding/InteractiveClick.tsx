import { useRive, useStateMachineInput } from "@rive-app/react-canvas";


interface RiveButtonProps {
  src: string; // ruta al archivo .riv
}

const STATE_MACHINE_NAME = "State Machine 1"; // 👈 tal como aparece en tu captura
const TRIGGER_NAME = "Trigger 1"; // 👈 nombre exacto del trigger

const InteractiveClick: React.FC<RiveButtonProps> = ({ src }) => {
  const { rive, RiveComponent } = useRive({
    src,
    stateMachines: STATE_MACHINE_NAME,
    autoplay: true,
  });

  // Obtén el trigger desde la state machine
  const trigger = useStateMachineInput(rive, STATE_MACHINE_NAME, TRIGGER_NAME);

  // Manejar el click
  const handleClick = () => {
    console.log("Trigger encontrado:", trigger);
    if (trigger) {
      trigger.fire(); // Dispara el trigger de Rive
    } else {
      console.warn("❌ No se encontró el trigger. Revisa nombres en Rive.");
    }
  };

  return (
    <div onClick={handleClick} 
    className="cursor-pointer w-[300px] h-[300px] flex items-center justify-center">
      <RiveComponent />
    </div>
  );
};

export default InteractiveClick;
