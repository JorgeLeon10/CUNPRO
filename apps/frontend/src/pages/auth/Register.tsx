// src/pages/auth/Register.tsx
import React, { useState, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { FaChevronDown } from "react-icons/fa";
import { motion } from "framer-motion";
import Lottie from "lottie-react";
import Image from "../../assets/images/Feliz.svg";
import Logo from "../../assets/images/LogoCun.svg";
import RegisterAnimation from "../../assets/Animations/RegisterAnimation.json";
import { useAudio } from "../audio/useAudio"; 

const SCHOOLS = [
  "Escuela de transformación empresarial",
  "Escuela de diseño y comunicación",
  "Escuela de ingeniería",
  "Escuela de ciencias sociales, jurídicas y gobierno",
] as const;
type SchoolKey = (typeof SCHOOLS)[number];

const PROGRAMS_BY_SCHOOL: Record<SchoolKey, string[]> = {
  "Escuela de transformación empresarial": [
    "Administración de Empresas",
    "Administración de Empresas Agroindustriales",
    "Administración de servicios de la salud",
    "Administración de la seguridad social",
    "Administración Deportiva",
    "Contaduría Pública",
    "Publicidad y Mercadeo",
  ],
  "Escuela de diseño y comunicación": [
    "Comunicación Social",
    "Diseño Gráfico",
    "Diseño de Modas",
    "Dirección y Producción de Medios Audiovisuales",
  ],
  "Escuela de ingeniería": [
    "Ingeniería Electrónica",
    "Ingeniería de Sistemas",
    "Ingeniería Industrial",
  ],
  "Escuela de ciencias sociales, jurídicas y gobierno": [
    "Derecho",
    "Administración Pública",
  ],
};

const Register: React.FC = () => {
  const navigate = useNavigate();
  const { play } = useAudio(); // ya tenemos AudioProvider, usamos play()

  // UI dropdown arrows
  const [escuelaOpen, setEscuelaOpen] = useState(false);
  const [carreraOpen, setCarreraOpen] = useState(false);

  // Form state
  const [name, setName] = useState("");
  const [school, setSchool] = useState<SchoolKey | "">("");
  const [program, setProgram] = useState<string>("");
  const [idNumber, setIdNumber] = useState("");

  const programs = useMemo(
    () => (school ? PROGRAMS_BY_SCHOOL[school] : []),
    [school]
  );

  // Handlers con sonido
  const onSubmitHandler = useCallback(
    (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      // sonido de confirmar/continuar
      play("ui.continue");

      const registration = {
        name,
        school,
        program,
        idNumber,
        completedAt: new Date().toISOString(),
      };
      localStorage.setItem("cun_registration", JSON.stringify(registration));

      const raw = localStorage.getItem("cun_user");
      if (raw) {
        try {
          const user = JSON.parse(raw);
          const updated = {
            ...user,
            name: name || user.name,
            school: school || user.school,
            program: program || user.program,
            idNumber,
          };
          localStorage.setItem("cun_user", JSON.stringify(updated));
        } catch {
          // noop
        }
      }

      navigate("/terms");
    },
    [idNumber, name, navigate, play, program, school]
  );

  const handleSchoolChange = useCallback(
    (value: string) => {
      setSchool(value as SchoolKey);
      setProgram("");
      play("feedback.select");
    },
    [play]
  );

  const handleProgramChange = useCallback(
    (value: string) => {
      setProgram(value);
      play("feedback.select");
    },
    [play]
  );

  const handleSelectFocus = useCallback(
    (which: "escuela" | "programa") => {
      // Sonido de expandir/abrir
      play("ui.modalOpen");
      if (which === "escuela") setEscuelaOpen(true);
      else setCarreraOpen(true);
    },
    [play]
  );

  const handleSelectBlur = useCallback((which: "escuela" | "programa") => {
    if (which === "escuela") setEscuelaOpen(false);
    else setCarreraOpen(false);
  }, []);

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] p-4">
      <div className="w-full max-w-6xl bg-white rounded-3xl shadow-2xl flex flex-col md:flex-row overflow-hidden">
        {/* Lado izquierdo - Formulario */}
        <div className="w-full md:w-1/2 p-10 relative">
          <img
            src={Image}
            alt="Personaje móvil"
            className="absolute top-5 right-10 w-20 h-auto object-contain md:hidden z-10"
          />

          {/* Logo */}
          <div className="mb-10">
            <img src={Logo} alt="Logo CUN" className="h-10" />
          </div>

          <form onSubmit={onSubmitHandler} className="space-y-6 font-sans">
            {/* Nombre */}
            <div>
              <label className="block text-base font-medium text-blue-900 mb-2">
                Nombre
              </label>
              <input
                type="text"
                placeholder="Tu nombre"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onFocus={() => play("ui.hover")} // opcional: ping suave al foco
                required
                className="w-full px-4 py-3 rounded-lg border border-indigo-900 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
              />
            </div>

            {/* Escuela */}
            <div>
              <label className="block text-base font-medium text-blue-900 mb-2">
                Seleccione su escuela
              </label>
              <div className="relative">
                <select
                  value={school}
                  onChange={(e) => handleSchoolChange(e.target.value)}
                  onFocus={() => handleSelectFocus("escuela")}
                  onBlur={() => handleSelectBlur("escuela")}
                  required
                  className="w-full appearance-none px-4 py-3 rounded-lg border border-indigo-900 text-gray-600 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                >
                  <option value="">Selecciona una escuela</option>
                  {SCHOOLS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <motion.div
                  animate={{ rotate: escuelaOpen ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                >
                  <FaChevronDown className="text-indigo-800" />
                </motion.div>
              </div>
            </div>

            {/* Programa */}
            <div>
              <label className="block text-base font-medium text-blue-900 mb-2">
                Seleccione su programa
              </label>
              <div className="relative">
                <select
                  value={program}
                  onChange={(e) => handleProgramChange(e.target.value)}
                  onFocus={() => school && handleSelectFocus("programa")}
                  onBlur={() => handleSelectBlur("programa")}
                  required
                  disabled={!school}
                  className={`w-full appearance-none px-4 py-3 rounded-lg border text-gray-600 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition
                    ${!school ? "bg-gray-100 border-gray-300 cursor-not-allowed" : "border-indigo-900"}
                  `}
                >
                  <option value="">
                    {school
                      ? "Selecciona un programa"
                      : "Primero elige una escuela"}
                  </option>
                  {programs.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
                <motion.div
                  animate={{ rotate: carreraOpen ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                >
                  <FaChevronDown className="text-indigo-800" />
                </motion.div>
              </div>
            </div>

            {/* Cédula */}
            <div>
              <label className="block text-base font-medium text-blue-900 mb-2">
                Ingrese su cédula
              </label>
              <input
                type="text"
                placeholder="Digite su cédula"
                value={idNumber}
                onChange={(e) => setIdNumber(e.target.value)}
                onFocus={() => play("ui.hover")} // opcional
                required
                className="w-full px-4 py-3 rounded-lg border border-indigo-900 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
              />
            </div>

            {/* Botón */}
            <div className="pt-4">
              <button
                type="submit"
                onMouseEnter={() => play("ui.hover")}
                onMouseDown={() => play("ui.click")}
                className="w-full py-3 bg-gradient-to-r from-indigo-600 to-indigo-800 text-white text-base font-semibold rounded-lg hover:opacity-90 transition-all shadow-md"
              >
                Siguiente
              </button>
            </div>
          </form>
        </div>

        {/* Lado derecho - Personaje */}
        <div className="hidden md:flex w-1/2 bg-indigo-900 items-center justify-center">
          <Lottie
            animationData={RegisterAnimation}
            loop
            autoplay
            style={{ width: 550, height: 550 }}
          />
        </div>
      </div>
    </div>
  );
};

export default Register;
