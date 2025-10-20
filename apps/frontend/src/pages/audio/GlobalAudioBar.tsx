import { useAudio } from "@/pages/audio/useAudio";
import { Volume2, Leaf } from "lucide-react"; // Iconos

// --- DISEÑO 12: Versión Iconos Circulares (Más pequeños) ---
export default function GlobalAudioBar() {
  const { enabled, ambientEnabled, toggleEnabled, setAmbientEnabled } =
    useAudio();

  // --- Modificado: w-12 h-12 cambiado a w-10 h-10 ---
  const buttonStyle =
    "relative group w-10 h-10 flex items-center justify-center border border-[#00D3F2]/50 text-[#00D3F2]/50 rounded-full overflow-hidden focus:outline-none focus-visible:ring-1 focus-visible:ring-[#00D3F2] transition-all duration-300 ease-in-out";

  const interactiveStyle = "active:scale-95";

  return (
    // =======================================================================
    // <-- MODIFICACIÓN REALIZADA AQUÍ
    // Se cambiaron las clases de 'right' para que sean responsivas
    // y coincidan con el padding de tus páginas (p. ej., px-4 sm:px-6 md:px-8).
    // =======================================================================
    <div className="fixed top-4 right-4 sm:right-6 md:right-8 z-[9999] flex gap-2.5">
      {/* Botón de Audio Global */}
      <button
        onClick={toggleEnabled}
        className={`${buttonStyle} ${interactiveStyle} ${
          enabled
            ? "border-[#00D3F2] text-[#00D3F2]"
            : "hover:border-[#00D3F2] hover:text-[#00D3F2]"
        } 
        ${enabled ? "animate-pulse-glow" : ""}`}
        title="Audio global"
      >
        {/* Relleno animado de estado */}
        <div
          className={`absolute bottom-0 left-0 w-full bg-[#00D3F2]/20 transition-all duration-500 ease-out ${
            enabled ? "h-full" : "h-0"
          }`}
        ></div>

        {/* Efecto de brillo dinámico al pasar el cursor */}
        <div className="absolute top-0 -left-full w-full h-full bg-gradient-to-r from-transparent via-[#00D3F2]/50 to-transparent transform -skew-x-45 group-hover:left-full transition-all duration-500"></div>

        {/* --- Modificado: Icono reducido a size={18} --- */}
        <Volume2 size={18} className="z-10" />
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
        ${ambientEnabled && enabled ? "animate-pulse-glow" : ""}`}
        title="Sonido ambiente"
      >
        {/* Relleno animado de estado */}
        <div
          className={`absolute bottom-0 left-0 w-full bg-[#00D3F2]/20 transition-all duration-500 ease-out ${
            ambientEnabled && enabled ? "h-full" : "h-0"
          }`}
        ></div>

        {/* Efecto de brillo dinámico al pasar el cursor */}
        <div className="absolute top-0 -left-full w-full h-full bg-gradient-to-r from-transparent via-[#00D3F2]/50 to-transparent transform -skew-x-45 group-hover:left-full transition-all duration-500"></div>

        {/* --- Modificado: Icono reducido a size={18} --- */}
        <Leaf size={18} className="z-10" />
      </button>
    </div>
  );
}
