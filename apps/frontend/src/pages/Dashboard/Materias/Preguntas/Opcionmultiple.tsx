// src/pages/Dashboard/Materias/Preguntas/Opcionmultiple.tsx
import { useEffect, useState } from 'react';
import Personaje from '../../../../assets/images/Personaje2.svg';

type Props = {
  enunciado: string;
  contexto?: string;                         // 👈 burbuja de texto al lado del personaje
  opciones: string[];
  onChange: (value: string | null) => void;  // reporta al contenedor
  onValidityChange: (ok: boolean) => void;   // habilita botón Continuar
};

export default function Opcionmultiple({
  enunciado,
  contexto,
  opciones,
  onChange,
  onValidityChange,
}: Props) {
  const [seleccion, setSeleccion] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(100);
  const DURATION = 30;

  // barra de tiempo (visual)
  useEffect(() => {
    if (timeLeft <= 0) return;
    const id = setInterval(() => {
      setTimeLeft((p) => Math.max(p - 100 / DURATION, 0));
    }, 1000);
    return () => clearInterval(id);
  }, [timeLeft]);

  // comunicar selección al contenedor
  useEffect(() => {
    onChange(seleccion);
    onValidityChange(!!seleccion);
  }, [seleccion, onChange, onValidityChange]);

  return (
    <div className="w-full font-inter overflow-hidden relative">
      {/* Barra de progreso */}
      <div className="flex items-center justify-between mt-6 mb-8 px-4">
        <div className="w-full mx-6 md:mx-40 bg-gray-300 h-2 rounded-full overflow-hidden">
          <div
            className="bg-green-500 h-full rounded-full transition-all duration-300"
            style={{ width: `${timeLeft}%` }}
          />
        </div>
      </div>

      {/* Personaje + burbuja (contexto) */}
      <div className="flex flex-col items-center md:flex-row md:justify-center gap-6 px-6 md:px-10 mb-8">
        <img src={Personaje} alt="Personaje" className="w-28 md:w-32" />
        <p className="max-w-xl bg-white text-slate-950 text-sm font-medium p-4 rounded-xl shadow text-center md:text-left">
          {contexto ??
            'Contexto no disponible. Puedes pasar este texto desde backend como "contexto".'}
        </p>
      </div>

      {/* Enunciado de la pregunta */}
      <div className="w-full bg-gray-400 py-3 px-4 shadow-md">
        <h2 className="text-white text-center text-lg md:text-xl font-bold leading-snug tracking-wide">
          {enunciado}
        </h2>
      </div>

      {/* Separador */}
      <div className="w-full h-10 bg-[#0b0046]" />

      {/* Opciones */}
      <div className="bg-white py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-5 px-6 md:px-40">
          {opciones.map((op, i) => {
            const active = seleccion === op;
            return (
              <button
                key={i}
                onClick={() => setSeleccion(op)}
                className={`rounded-xl p-6 text-center font-semibold border transition-all duration-300 ${
                  active
                    ? 'bg-[#FFA500] text-white border-transparent'
                    : 'bg-white text-sky-950 hover:bg-sky-100 border-blue-850'
                }`}
              >
                {op}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
