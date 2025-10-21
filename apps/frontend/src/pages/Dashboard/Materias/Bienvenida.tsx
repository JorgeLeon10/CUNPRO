// src/pages/Dashboard/Materias/Preguntas/Bienvenida.tsx
import { FaClock, FaBan, FaCheckCircle, FaWifi, FaSave} from "react-icons/fa";
import Logo from "../../../assets/images/LogoBlanco.svg";
import Lottie from "lottie-react";
import KUNHola from "../../../assets/Animations/KUN_Animacion_Hola.json";
import { FaBook, FaGraduationCap, FaLaptopCode } from "react-icons/fa";
import { MdOutlineSchool } from "react-icons/md";
import { AiFillStar } from "react-icons/ai";

type Props = {
  materiaId?: string;
  onContinue: () => void;
  onBack?: () => void;
};

export default function Bienvenida({
  materiaId = "la materia",
  onContinue,
  onBack,
}: Props) {
  return (
    // 👉 Ahora permite scroll vertical en móvil
    <div className="fixed inset-0 overflow-y-auto bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] text-white font-sans">
      {/* safe area + centrado responsive */}
      <div className="min-h-[100dvh] flex items-start sm:items-center justify-center px-4 py-6">

        {/* ===== Fondo existente (NO tocar) ===== */}
        <div className="absolute w-[250px] h-[250px] bg-cyan-400 opacity-5 rounded-full blur-xl top-0 left-0 animate-pulse pointer-events-none z-0" />
        <div className="absolute w-[180px] h-[180px] bg-purple-500 opacity-5 rounded-full blur-md bottom-0 right-0 animate-pulse pointer-events-none z-0" />
        <div className="absolute w-[100px] h-[100px] bg-white opacity-5 rounded-full blur-md top-[5%] left-[90%] animate-pulse pointer-events-none z-0" />
        <div className="absolute w-[90px] h-[90px] bg-pink-500 opacity-5 rounded-full blur-md bottom-[10%] left-[10%] animate-pulse pointer-events-none z-0" />
        <FaBook className="absolute text-white/10 text-[clamp(2rem,6vw,5rem)] top-[12%] right-[22%] animate-float-slow z-0 pointer-events-none" />
        <FaGraduationCap className="absolute text-white/10 text-[clamp(1.5rem,5vw,3.5rem)] bottom-[7%] left-[30%] animate-float-slow delay-100 z-0 pointer-events-none" />
        <FaLaptopCode className="absolute text-white/10 text-[clamp(2rem,5vw,4rem)] top-[50%] left-[8%] animate-float-slow delay-200 z-0 pointer-events-none" />
        <MdOutlineSchool className="absolute text-white/10 text-[clamp(2rem,5vw,4rem)] top-[20%] right-[10%] animate-float-slow delay-300 z-0 pointer-events-none" />
        <AiFillStar className="absolute text-yellow-300/10 text-[clamp(1rem,3vw,2rem)] bottom-[25%] right-[15%] animate-ping-slow z-0 pointer-events-none" />

        {/* ===== Tarjeta frontal (ajustada a móvil) ===== */}
        <div className="relative z-10 w-full max-w-7xl border-2 border-cyan-400 rounded-[1.25rem] bg-[#02013a] 
                        p-5 sm:p-8 md:p-12 
                        max-h-[88dvh] overflow-y-auto">
          <img src={Logo} alt="Logo" className="absolute top-4 left-4 w-16 sm:w-20" />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-10 items-center">
            {/* Robot */}
            <div className="flex justify-center md:col-span-1 self-center">
              <Lottie animationData={KUNHola} loop className="w-32 sm:w-48 md:w-80" />
            </div>

            {/* Contenido */}
            <div className="md:col-span-2">
              {/* Encabezado */}
              <h2 className="text-sm sm:text-base font-medium text-white/90">
                Bienvenidos a la prueba de
              </h2>
              <h1 className="text-2xl sm:text-4xl font-extrabold leading-tight mt-1">
                <span className="text-cyan-300 capitalize">{materiaId}</span>
              </h1>
              <p className="text-white/80 text-sm sm:text-base mt-3">
                Este examen está diseñado para validar tu conocimiento en la materia.
                Revisa las reglas antes de comenzar:
              </p>

              {/* Chips de resumen */}
              <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="rounded-lg border border-white/10 bg-white/5 px-3 py-2">
                  <div className="text-[10px] sm:text-xs uppercase tracking-wide text-white/60">Tiempo</div>
                  <div className="text-sm sm:text-base font-semibold">3 min por pregunta</div>
                </div>
                <div className="rounded-lg border border-white/10 bg-white/5 px-3 py-2">
                  <div className="text-[10px] sm:text-xs uppercase tracking-wide text-white/60">Bloque</div>
                  <div className="text-sm sm:text-base font-semibold">6 preguntas</div>
                </div>
                <div className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 col-span-2 sm:col-span-1">
                  <div className="text-[10px] sm:text-xs uppercase tracking-wide text-white/60">Guardado</div>
                  <div className="text-sm sm:text-base font-semibold">Automático</div>
                </div>
              </div>

              {/* Lista de reglas */}
              <ul className="mt-5 space-y-2 text-sm sm:text-xl leading-relaxed">
                <li className="flex gap-3">
                  <FaClock className="mt-1 text-cyan-300 shrink-0" />
                  <span>
                    Tienes <strong>3 minutos por pregunta</strong>. Si no respondes, se marcará como <strong>nula</strong>.
                  </span>
                </li>
                <li className="flex gap-3">
                  <FaBan className="mt-1 text-red-400 shrink-0" />
                  <span>
                    Una vez inicies, <strong>no podrás retroceder ni salir</strong> de la prueba hasta finalizar el bloque.
                  </span>
                </li>
                <li className="flex gap-3">
                  <FaCheckCircle className="mt-1 text-green-400 shrink-0" />
                  <span>
                    Cada bloque contiene <strong>6 preguntas</strong> con puntaje individual.
                  </span>
                </li>
                <li className="flex gap-3">
                  <FaWifi className="mt-1 text-yellow-300 shrink-0" />
                  <span>
                    Verifica una <strong>conexión estable</strong> antes de empezar.
                  </span>
                </li>
                <li className="flex gap-3">
                  <FaSave className="mt-1 text-blue-400 shrink-0" />
                  <span>
                    Tus respuestas se <strong>guardan automáticamente</strong>.
                  </span>
                </li>
              </ul>

              {/* Botones (apilables en móvil) */}
              <div className="mt-6 flex flex-col sm:flex-row gap-3 sm:gap-4">
                <button
                  onClick={onContinue}
                  className="w-full sm:w-auto bg-gradient-to-r from-cyan-500 to-green-500 
                             hover:from-cyan-600 hover:to-green-600 text-white px-8 py-3 
                             rounded-lg font-bold shadow-md hover:scale-[1.02] transition-all"
                >
                  Comenzar
                </button>
                <button
                  onClick={onBack}
                  className="w-full sm:w-auto bg-white/10 hover:bg-white/20 text-white px-8 py-3 
                             rounded-lg font-semibold transition-all"
                >
                  Volver
                </button>
              </div>
            </div>
          </div>
        </div>
        {/* ===== /Tarjeta ===== */}
      </div>
    </div>
  );
}
