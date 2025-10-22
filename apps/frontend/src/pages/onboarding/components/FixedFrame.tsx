import CUNLogo from "@/assets/images/LogoBlanco.svg";
export default function FixedFrame() {
  return (
    <div className="pointer-events-none fixed inset-0 z-30">
      <div className="absolute top-0 left-0 right-0">
        <div className="relative h-12 w-full bg-white/5 backdrop-blur-md">
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-center">
            <img src={CUNLogo} alt="CUN" className="h-7 object-contain drop-shadow-[0_2px_8px_rgba(34,211,238,0.35)]" />
          </div>
        </div>
      </div>
      <div className="absolute inset-0">
        <div className="h-full w-full rounded-2xl outline outline-1 outline-white/5" />
      </div>
    </div>
  );
}
