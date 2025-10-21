// src/pages/auth/Login.tsx
import React, { useEffect, useRef, useState } from "react";
import Lottie from "lottie-react";
import { useNavigate } from "react-router-dom";
import { FaUser, FaEnvelope, FaLock } from "react-icons/fa";
import LoginAnimation from "../../assets/Animations/LoadingAnimation.json";
import Logo from "../../assets/images/LogoCun.svg";
import { useAudio } from "../audio/useAudio";
import { useAuth } from "@/context/useAuth";
import ForgotPasswordModal from "./ForgotPasswordModal";

const ENABLE_SIGNUP = String(import.meta.env.VITE_ENABLE_SIGNUP) === "true";

type MaybeStudentProfile = {
  role?: string;
  email?: string;
  cedula?: string;
  programId?: string | number;
  schoolId?: string | number;
};

type AxiosLikeError = {
  response?: { data?: { message?: string } | string };
  message?: string;
};

function extractErrorMessage(err: unknown): string {
  const e = err as AxiosLikeError | undefined;
  const fromResponse =
    typeof e?.response?.data === "string" ? e?.response?.data : e?.response?.data?.message;
  return fromResponse || e?.message || "Internal server error";
}

const Login: React.FC = () => {
  const { login } = useAuth();
  const [currentState] = useState<"login" | "signup">("login");
  const [ambientOn, setAmbientOn] = useState(true);
  const [loading, setLoading] = useState(false);

  const [showForgot, setShowForgot] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");

  const navigate = useNavigate();
  const { enabled, toggleEnabled, play, stop, volumes, setVolume } = useAudio();
  const initVolDone = useRef(false);

  useEffect(() => {
    if (!enabled || initVolDone.current) return;
    if (volumes.master === 0) setVolume("master", 1);
    if (volumes.ambient === 0) setVolume("ambient", 0.6);
    initVolDone.current = true;
  }, [enabled, volumes.master, volumes.ambient, setVolume]);

  useEffect(() => {
    if (!enabled) return;
    if (ambientOn) play("ambient.2", { loop: true, fadeInMs: 600, volume: 1 });
    else stop("ambient.2", { fadeOutMs: 400 });
  }, [enabled, ambientOn, play, stop]);

  useEffect(() => () => stop("ambient.2", { fadeOutMs: 300 }), [stop]);

  const onSubmitHandler = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;
    play("ui.continue");

    const email = (e.currentTarget.elements.namedItem("email") as HTMLInputElement)
      ?.value?.trim()
      .toLowerCase();
    const password = (e.currentTarget.elements.namedItem("password") as HTMLInputElement)?.value;

    try {
      setLoading(true);
      const u = (await login(email, password)) as unknown as MaybeStudentProfile;
      const role = String(u?.role ?? "").toUpperCase();

      if (role === "ADMIN") {
        navigate("/admin/dashboard", { replace: true });
      } else {
        // === STUDENT ===
        const missingCore = !u?.cedula || !u?.programId || !u?.schoolId;
        const key = `REGISTER_DONE:${(u?.email || email).toLowerCase()}`;
        const registerDone = localStorage.getItem(key) === "1";

        if (missingCore || !registerDone) {
          navigate("/register", { replace: true });
        } else {
          navigate("/dashboard", { replace: true });
        }
      }
    } catch (err: unknown) {
      console.error(err);
      alert(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleAdminGo = async () => {
    play("ui.continue");
    if (!adminEmail || !adminPassword) {
      alert("Ingresa correo y clave administrativos.");
      return;
    }
    try {
      setLoading(true);
      const u = (await login(adminEmail.trim().toLowerCase(), adminPassword)) as unknown as MaybeStudentProfile;
      const role = String(u?.role ?? "").toUpperCase();
      if (role !== "ADMIN") {
        alert("Este usuario no tiene rol ADMIN.");
        return;
      }
      navigate("/admin/dashboard", { replace: true });
    } catch (err: unknown) {
      console.error(err);
      alert(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f]">
      {/* Controles de audio */}
      <div className="absolute top-4 right-4 flex gap-2">
        <button
          onClick={() => toggleEnabled()}
          className={`px-3 py-1 rounded text-xs ${enabled ? "bg-green-600" : "bg-gray-600"} text-white`}
          title="Audio global ON/OFF"
        >
          {enabled ? "Audio ON" : "Audio OFF"}
        </button>
        <button
          onClick={() => setAmbientOn((v) => !v)}
          className={`px-3 py-1 rounded text-xs ${ambientOn ? "bg-emerald-600" : "bg-slate-600"} text-white`}
          title="Ambiente de esta pantalla ON/OFF"
        >
          {ambientOn ? "Ambiente ON" : "Ambiente OFF"}
        </button>
      </div>

      <div className="relative flex w-[90%] max-w-6xl h-[700px] bg-white rounded-3xl overflow-hidden shadow-xl">
        {/* Personaje en móvil */}
        <Lottie
          animationData={LoginAnimation}
          loop
          autoplay
          style={{ width: "135px", height: "135px", filter: "drop-shadow(0px 5px 5px rgba(92, 100, 167, 0.58))" }}
          className={`absolute ${currentState === "login" ? " left-50 top-5" : "top-10 left-60"} w-50 h-28 object-contain md:hidden z-10 transition-all duration-300`}
        />

        {/* Lado izquierdo: Formulario */}
        <div className="flex flex-col justify-center items-start w-full md:w-1/2 px-8 md:px-12">
          <div className="mb-20 -mt-10">
            <img src={Logo} alt="Logo CUN" className="w-[110px] mt-6" />
          </div>

          <h2 className="text-4xl font-bold text-indigo-900 mb-10">
            {currentState === "login" ? "Iniciar Sesión" : "Crear cuenta"}
          </h2>

          <form onSubmit={onSubmitHandler} className="w-full flex flex-col gap-6">
            {ENABLE_SIGNUP && currentState === "signup" && (
              <div>
                <label className="text-indigo-900 font-medium text-lg">Nombre completo</label>
                <div className="relative mt-1">
                  <FaUser className="absolute left-3 top-3 text-indigo-500" />
                  <input
                    type="text"
                    placeholder="Tu nombre"
                    required
                    className="w-full pl-10 pr-4 py-2.5 border border-indigo-900 rounded-lg text-gray-900 placeholder-violet-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="text-indigo-900 font-medium text-lg">Correo</label>
              <div className="relative mt-1">
                <FaEnvelope className="absolute left-3 top-3 text-violet-500" />
                <input
                  type="email"
                  name="email"
                  placeholder="tu@cun.edu.co"
                  required
                  className="w-full pl-10 pr-4 py-2.5 border border-indigo-900 rounded-lg text-gray-900 placeholder-violet-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="text-indigo-900 font-medium text-lg">Clave</label>
              <div className="relative mt-1">
                <FaLock className="absolute left-3 top-3 text-indigo-500" />
                <input
                  type="password"
                  name="password"
                  placeholder="Ingresa tu contraseña"
                  required
                  className="w-full pl-10 pr-4 py-2.5 border border-indigo-900 rounded-lg text-gray-900 placeholder-violet-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="flex flex-col items-center w-full gap-3 mt-4">
              {currentState === "login" && (
                <div className="flex flex-col items-center gap-2">
                  <p
                  className="text-indigo-900 text-sm hover:underline cursor-pointer"
                  onClick={() => setShowForgot(true)}
                >
                  ¿Olvidaste tu contraseña?
                </p>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                onMouseEnter={() => play("ui.hover")}
                className="w-full max-w-xs bg-gradient-to-r from-indigo-600 to-indigo-800 text-white text-base sm:text-lg py-3 rounded-xl shadow-lg hover:opacity-90 transition disabled:opacity-60"
              >
                {loading ? "Validando..." : currentState === "login" ? "Ingresar" : "Registrarse"}
              </button>
            </div>
          </form>
        </div>

        {/* Lado derecho */}
        <div className="hidden md:flex top-200 w-1/2 bg-indigo-900 rounded-r-3xl items-center justify-center">
          <Lottie animationData={LoginAnimation} loop autoplay style={{ width: "1200px", height: "1200px" }} />
        </div>

          <ForgotPasswordModal
            open={showForgot}
            onClose={() => setShowForgot(false)}
            emailPreset={undefined /* si quieres pasar el email tipeado */}
          />

        {/* Overlay Acceso admin */}
        <div
          className={`absolute inset-0 flex items-center justify-center transition ${
            showAdmin ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
          } bg-black/40`}
        >
          <div className="w-[90%] max-w-md bg-white rounded-2xl shadow-2xl p-6">
            <h3 className="text-2xl font-bold text-indigo-900 mb-1">Acceso administrativo</h3>
            <p className="text-sm text-indigo-900/80 mb-6">Ingresa tus credenciales para continuar.</p>

            <div className="space-y-4">
              <div>
                <label className="text-indigo-900 font-medium text-sm">Correo</label>
                <div className="relative mt-1">
                  <FaEnvelope className="absolute left-3 top-3 text-violet-500" />
                  <input
                    type="email"
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    placeholder="admin@cun.edu.co"
                    className="w-full pl-10 pr-4 py-2.5 border border-indigo-900 rounded-lg text-gray-900 placeholder-violet-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>


              <div>
                <label className="text-indigo-900 font-medium text-sm">Clave</label>
                <div className="relative mt-1">
                  <FaLock className="absolute left-3 top-3 text-indigo-500" />
                  <input
                    type="password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="Contraseña administrativa"
                    className="w-full pl-10 pr-4 py-2.5 border border-indigo-900 rounded-lg text-gray-900 placeholder-violet-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowAdmin(false);
                    play("ui.hover");
                  }}
                  className="text-indigo-900 text-sm hover:underline"
                  title="Cerrar"
                >
                  Volver
                </button>

                <button
                  type="button"
                  onClick={handleAdminGo}
                  onMouseEnter={() => play("ui.hover")}
                  className="px-4 py-2 rounded-lg bg-indigo-700 text-white hover:opacity-90 transition"
                  title="Ingresar al panel administrativo"
                >
                  Ingresar a panel
                </button>
              </div>
            </div>
          </div>
        </div>
        {/* Fin overlay */}
      </div>
    </div>
  );
};

export default Login;
