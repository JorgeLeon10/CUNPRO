import RiveCharacter from "./RiveCharacter";
import Like from "@/assets/onboarding/04_Like_Onboarding.riv";
export default function AlejitoLike() {
  return (
    <div className="w-[260px] h-[260px] sm:w-[300px] sm:h-[300px] flex items-center justify-center">
      <RiveCharacter src={Like} />
    </div>
  );
}
