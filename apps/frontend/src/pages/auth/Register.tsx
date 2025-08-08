// src/pages/auth/Register.tsx
import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaChevronDown } from "react-icons/fa";
import { motion } from "framer-motion";
import Image from "../../assets/images/Feliz.svg";
import Logo from "../../assets/images/LogoCun.svg";

type SchoolKey =
  | "Escuela de transformación empresarial"
  | "Escuela de diseño y comunicación"
  | "Escuela de ingeniería"
  | "Escuela de ciencias sociales, jurídicas y gobierno";

const SCHOOLS: SchoolKey[] = [
  "Escuela de transformación empresarial",
  "Escuela de diseño y comunicación",
  "Escuela de ingeniería",
  "Escuela de ciencias sociales, jurídicas y gobierno",
];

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

  const onSubmitHandler = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    // Guardado MOCK local (simula persistencia)
    const registration = {
      name,
      school,
      program,
      idNumber,
      completedAt: new Date().toISOString(),
    };
    localStorage.setItem("cun_registration", JSON.stringify(registration));

    // Si ya existe un user (del login), actualizamos su info visible:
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
        // no-op
      }
    }

    // Continúa flujo (mock): términos → tutorial → dashboard…
    navigate("/terms");
  };

  // Reset program when school changes
  const handleSchoolChange = (value: string) => {
    setSchool(value as SchoolKey);
    setProgram(""); // limpiar programa al cambiar escuela
  };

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
                  onClick={() => setEscuelaOpen((v) => !v)}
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
                  transition={{ duration: 0.3 }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                >
                  <FaChevronDown className="text-indigo-800" />
                </motion.div>
              </div>
            </div>

            {/* Programa (dependiente de escuela) */}
            <div>
              <label className="block text-base font-medium text-blue-900 mb-2">
                Seleccione su programa
              </label>
              <div className="relative">
                <select
                  value={program}
                  onChange={(e) => setProgram(e.target.value)}
                  onClick={() => setCarreraOpen((v) => !v)}
                  required
                  disabled={!school}
                  className={`w-full appearance-none px-4 py-3 rounded-lg border text-gray-600 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition
                    ${!school ? "bg-gray-100 border-gray-300 cursor-not-allowed" : "border-indigo-900"}
                  `}
                >
                  <option value="">
                    {school ? "Selecciona un programa" : "Primero elige una escuela"}
                  </option>
                  {programs.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
                <motion.div
                  animate={{ rotate: carreraOpen ? 180 : 0 }}
                  transition={{ duration: 0.3 }}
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
                required
                className="w-full px-4 py-3 rounded-lg border border-indigo-900 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
              />
            </div>

            {/* Botón */}
            <div className="pt-4">
              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-indigo-600 to-indigo-800 text-white text-base font-semibold rounded-lg hover:opacity-90 transition-all shadow-md"
              >
                Siguiente
              </button>
            </div>
          </form>
        </div>

        {/* Lado derecho - Personaje */}
        <div className="hidden md:flex w-1/2 bg-indigo-900 items-center justify-center">
          <img
            src={Image}
            alt="Personaje"
            className="w-[400px] h-auto max-h-[600px] object-contain"
          />
        </div>
      </div>
    </div>
  );
};

export default Register;
