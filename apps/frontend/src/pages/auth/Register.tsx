import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaChevronDown } from "react-icons/fa";
import { motion } from "framer-motion";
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
type SchoolKey = typeof SCHOOLS[number];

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

// ---------- Mapa inverso: Programa -> Escuela ----------
const PROGRAM_TO_SCHOOL: Record<string, SchoolKey> = Object.entries(PROGRAMS_BY_SCHOOL)
  .reduce((acc, [school, programs]) => {
    programs.forEach(p => { acc[p] = school as SchoolKey; });
    return acc;
  }, {} as Record<string, SchoolKey>);

// Lista plana de todos los programas (para seleccionar primero el programa)
const ALL_PROGRAMS: string[] = Object.values(PROGRAMS_BY_SCHOOL).flat();

// ----------------------------------------------------------------

const Register: React.FC = () => {
  const navigate = useNavigate();

  // UI dropdown arrows
  const [escuelaOpen, setEscuelaOpen] = useState(false);
  const [programaOpen, setProgramaOpen] = useState(false);

  // Form state
  const [name, setName] = useState("");
  const [lastName, setLastName] = useState("");
  const [school, setSchool] = useState<SchoolKey | "">("");
  const [program, setProgram] = useState<string>("");
  const [idNumber, setIdNumber] = useState("");

  // Cuando cambia el programa, se infiere automáticamente la escuela
  const handleProgramChange = (value: string) => {
    setProgram(value);
    const inferredSchool = PROGRAM_TO_SCHOOL[value];
    setSchool(inferredSchool || "");
  };

  // (Se deja por si más adelante permites elegir escuela manualmente; hoy está deshabilitado)
  const handleSchoolChange = (value: string) => {
    setSchool(value as SchoolKey);
  };

  // Solo números en identificación
  const handleIdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const onlyDigits = e.target.value.replace(/\D/g, "");
    setIdNumber(onlyDigits);
  };

  const onSubmitHandler = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const payload = {
      name,
      lastName,
      fullName: `${name} ${lastName}`.trim(),
      school,
      program,
      idNumber,
      completedAt: new Date().toISOString(),
    };

    // Guardar registro y usuario unificado
    localStorage.setItem("cun_registration", JSON.stringify(payload));

    const existingRaw = localStorage.getItem("cun_user");
    if (existingRaw) {
      try {
        const user = JSON.parse(existingRaw);
        localStorage.setItem("cun_user", JSON.stringify({ ...user, ...payload }));
      } catch {
        localStorage.setItem("cun_user", JSON.stringify(payload));
      }
    } else {
      localStorage.setItem("cun_user", JSON.stringify(payload));
    }

    navigate("/terms");
  };

  // Programas disponibles (en este flujo, siempre todos)
  const programs = useMemo(() => ALL_PROGRAMS, []);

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

            {/* Apellido */}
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

            {/* Programa (PRIMERO) */}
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
              {program && !school && (
                <p className="text-sm text-red-600 mt-2">
                  El programa seleccionado no tiene escuela asociada.
                </p>
              )}
            </div>

            {/* Escuela (se autoselecciona y queda bloqueada) */}
            <div>
              <label className="block text-base font-medium text-blue-900 mb-2">
                Escuela (asignada automáticamente)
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
                    {program ? "Detectando escuela…" : "Primero elige un programa"}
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

            {/* Cédula (solo números) */}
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
