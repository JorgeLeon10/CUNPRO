// src/components/GlobalAudioBar.tsx
import { useAudio } from "@/pages/audio/useAudio";

// --- DISEÑO 12: La Interfaz de Línea Fina (Versión Final con Doble "Plus") ---
export default function GlobalAudioBar() {
  const { enabled, ambientEnabled, toggleEnabled, setAmbientEnabled } =
    useAudio();

  const buttonStyle =
    "relative group w-28 h-10 flex items-center justify-center border border-[#00D3F2]/50 text-[#00D3F2]/50 uppercase text-xs tracking-widest overflow-hidden focus:outline-none focus-visible:ring-1 focus-visible:ring-[#00D3F2] transition-all duration-300 ease-in-out";

  // --- Plus #2: Se añade 'active:scale-95' para la respuesta táctil al clic.
  const interactiveStyle = "active:scale-95";

  return (
    <div className="fixed top-4 right-4 z-[9999] flex gap-2.5">
      {/* Botón de Audio Global */}
      <button
        onClick={toggleEnabled}
        className={`${buttonStyle} ${interactiveStyle} ${
          enabled
            ? "border-[#00D3F2] text-[#00D3F2]"
            : "hover:border-[#00D3F2] hover:text-[#00D3F2]"
        } 
        // --- Plus #1: Se añade la animación de pulso si está activo.
        ${enabled ? "animate-pulse-glow" : ""}`}
      >
        {/* Relleno animado de estado */}
        <div
          className={`absolute bottom-0 left-0 w-full bg-[#00D3F2]/20 transition-all duration-500 ease-out ${
            enabled ? "h-full" : "h-0"
          }`}
        ></div>

        {/* Efecto de brillo dinámico al pasar el cursor */}
        <div className="absolute top-0 -left-full w-full h-full bg-gradient-to-r from-transparent via-[#00D3F2]/50 to-transparent transform -skew-x-45 group-hover:left-full transition-all duration-500"></div>

        <span className="z-10">Maestro</span>
      </button>

      {/* Botón de Ambiente */}
      <button
        onClick={() => setAmbientEnabled(!ambientEnabled)}
        disabled={!enabled}
        className={`${buttonStyle} ${interactiveStyle} ${
          ambientEnabled && enabled ? "border-[#00D3F2] text-[#00D3F2]" : ""
        } ${
          !enabled
            ? "opacity-30 cursor-not-allowed"
            : "hover:border-[#00D3F2] hover:text-[#00D3F2]"
        }
        // --- Plus #1: Se añade la animación de pulso si está activo.
        ${ambientEnabled && enabled ? "animate-pulse-glow" : ""}`}
      >
        {/* Relleno animado de estado */}
        <div
          className={`absolute bottom-0 left-0 w-full bg-[#00D3F2]/20 transition-all duration-500 ease-out ${
            ambientEnabled && enabled ? "h-full" : "h-0"
          }`}
        ></div>

        {/* Efecto de brillo dinámico al pasar el cursor */}
        <div className="absolute top-0 -left-full w-full h-full bg-gradient-to-r from-transparent via-[#00D3F2]/50 to-transparent transform -skew-x-45 group-hover:left-full transition-all duration-500"></div>

        <span className="z-10">Ambiente</span>
      </button>
    </div>
  );
}
