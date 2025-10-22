// apps/frontend/src/pages/auth/Register.tsx
import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaChevronDown } from "react-icons/fa";
import { motion } from "framer-motion";
import { useAuth } from "@/context/useAuth";
import type { User } from "@/types/User";
import Lottie from "lottie-react";
import Image from "../../assets/images/Feliz.svg";
import Logo from "../../assets/images/LogoCun.svg";
import RegisterAnimation from "../../assets/Animations/RegisterAnimation.json";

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

const PROGRAM_TO_SCHOOL: Record<string, SchoolKey> = Object.entries(
  PROGRAMS_BY_SCHOOL
).reduce((acc, [school, programs]) => {
  for (const p of programs) acc[p] = school as SchoolKey;
  return acc;
}, {} as Record<string, SchoolKey>);

const ALL_PROGRAMS: string[] = Object.values(PROGRAMS_BY_SCHOOL).flat();

const Register: React.FC = () => {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();

  const [escuelaOpen, setEscuelaOpen] = useState(false);
  const [programaOpen, setProgramaOpen] = useState(false);

  const [name, setName] = useState("");
  const [lastName, setLastName] = useState("");
  const [school, setSchool] = useState<SchoolKey | "">("");
  const [program, setProgram] = useState<string>("");
  const [idNumber, setIdNumber] = useState("");

  const programs = useMemo(() => ALL_PROGRAMS, []);

  const handleProgramChange = (value: string) => {
    setProgram(value);
    const inferredSchool = PROGRAM_TO_SCHOOL[value];
    setSchool(inferredSchool || "");
  };

  const handleSchoolChange = (value: string) => {
    setSchool(value as SchoolKey);
  };

  const handleIdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const onlyDigits = e.target.value.replace(/\D/g, "");
    setIdNumber(onlyDigits);
  };

  const onSubmitHandler = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!user) {
      alert("No se encontró un usuario. Por favor, inicia sesión de nuevo.");
      navigate("/login");
      return;
    }

    // IDs numéricos simples (basados en índice)
    const programIdNum = Math.max(1, ALL_PROGRAMS.indexOf(program) + 1);
    const schoolIdNum = Math.max(1, SCHOOLS.indexOf(school as SchoolKey) + 1);

    // Patch con los campos que EXISTEN en tu tipo User ...
    const patch: Partial<User> = {
      name,
      lastName,
      fullName: `${name} ${lastName}`.trim(),
      programId: programIdNum,
      schoolId: schoolIdNum,
    };

    // ... y añadimos los extra (como 'cedula') sin pelear con TS
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (patch as any).cedula = idNumber;

    // Guarda en contexto + localStorage
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    updateUser(patch as any);

    // Flag per-user para no volver a mostrar /register
    const emailKey = (user.email || "").toLowerCase();
    if (emailKey) localStorage.setItem(`REGISTER_DONE:${emailKey}`, "1");

    navigate("/welcome", { replace: true });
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

          <div className="mb-10">
            <img src={Logo} alt="Logo CUN" className="h-10" />
          </div>

          <form onSubmit={onSubmitHandler} className="space-y-6 font-sans">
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

            <div>
              <label className="block text-base font-medium text-blue-900 mb-2">
                Apellido
              </label>
              <input
                type="text"
                placeholder="Tu apellido"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-lg border border-indigo-900 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
              />
            </div>

            <div>
              <label className="block text-base font-medium text-blue-900 mb-2">
                Seleccione su programa
              </label>
              <div className="relative">
                <select
                  value={program}
                  onChange={(e) => handleProgramChange(e.target.value)}
                  onFocus={() => setProgramaOpen(true)}
                  onBlur={() => setProgramaOpen(false)}
                  required
                  className="w-full appearance-none px-4 py-3 rounded-lg border border-indigo-900 text-gray-600 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                >
                  <option value="">Selecciona un programa</option>
                  {programs.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
                <motion.div
                  animate={{ rotate: programaOpen ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                >
                  <FaChevronDown className="text-indigo-800" />
                </motion.div>
              </div>
            </div>

            <div>
              <label className="block text-base font-medium text-blue-900 mb-2">
                Escuela
              </label>
              <div className="relative">
                <select
                  value={school}
                  onChange={(e) => handleSchoolChange(e.target.value)}
                  onFocus={() => setEscuelaOpen(true)}
                  onBlur={() => setEscuelaOpen(false)}
                  disabled
                  required
                  className="w-full appearance-none px-4 py-3 rounded-lg border border-indigo-900 text-gray-600 bg-gray-100 cursor-not-allowed shadow-sm"
                >
                  <option value="">
                    {program
                      ? "Detectando escuela…"
                      : "Primero elige un programa"}
                  </option>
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

            <div>
              <label className="block text-base font-medium text-blue-900 mb-2">
                Ingrese su cédula
              </label>
              <input
                type="text"
                inputMode="numeric"
                pattern="\d*"
                placeholder="Digite su cédula"
                value={idNumber}
                onChange={handleIdChange}
                required
                className="w-full px-4 py-3 rounded-lg border border-indigo-900 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
              />
            </div>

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
