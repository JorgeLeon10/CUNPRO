import React, { useEffect, useMemo, useRef, useState, forwardRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaEnvelope, FaKey, FaEye, FaEyeSlash, FaLock } from "react-icons/fa";

type Props = { open: boolean; onClose: () => void; onDone?: () => void; emailPreset?: string };
type Step = "EMAIL" | "CODE" | "PASSWORD" | "DONE";

/* ================== Input CONTROLADO y estable ================== */
type InputProps = React.InputHTMLAttributes<HTMLInputElement> & { leftIcon?: React.ReactNode };
const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { leftIcon, className = "", ...rest },
  ref
) {
  return (
    <div className="relative">
      {leftIcon && (
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[#1e3a8a]">{leftIcon}</div>
      )}
      <input
        ref={ref}
        {...rest}
        className={`w-full rounded-xl border border-[#1e3a8a]/40 bg-white/90 text-gray-800 placeholder:text-gray-400 text-sm py-2.5 focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]/50 ${
          leftIcon ? "pl-10 pr-3" : "px-3"
        } ${className}`}
      />
    </div>
  );
});

export default function ForgotPasswordModal({ open, onClose, onDone, emailPreset }: Props) {
  const [step, setStep] = useState<Step>("EMAIL");
  const [email, setEmail] = useState(emailPreset ?? "");
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  const codeRefs = useRef<Array<HTMLInputElement | null>>([]);
  const emailRef = useRef<HTMLInputElement | null>(null);
  const pw1Ref = useRef<HTMLInputElement | null>(null);
  const pw2Ref = useRef<HTMLInputElement | null>(null);

  const currentCode = useMemo(() => code.join(""), [code]);
  const validEmail = /\S+@\S+\.\S+/.test(email);

  /* ======= ESC para cerrar ======= */
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  /* ======= cooldown ======= */
  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setInterval(() => setCooldown((c) => c - 1), 1000);
    return () => clearInterval(id);
  }, [cooldown]);

  /* ======= reset al cerrar ======= */
  useEffect(() => {
    if (!open) {
      setStep("EMAIL");
      setEmail(emailPreset ?? "");
      setCode(["", "", "", "", "", ""]);
      setPassword("");
      setPassword2("");
      setShowPw(false);
      setCooldown(0);
      setLoading(false);
    }
  }, [open, emailPreset]);

  /* ======= foco al entrar a cada paso  ======= */
  useEffect(() => {
  if (!open) return;

  if (step === "EMAIL") {
    const el = emailRef.current;
    if (el) {
      // Enfoca sin scroll
      el.focus({ preventScroll: true });
      // 👇 Evita setSelectionRange en type=email
      try {
        if (el.type !== "email" && el.setSelectionRange && el.selectionStart != null) {
          const len = el.value.length;
          el.setSelectionRange(len, len);
        }
      } catch {
        /* noop: algunos navegadores no dejan seleccionar en email */
      }
    }
  } else if (step === "CODE") {
    codeRefs.current[0]?.focus();
  } else if (step === "PASSWORD") {
    pw1Ref.current?.focus({ preventScroll: true });
  }
}, [open, step]);
  const pwStrong =
    password.length >= 8 && /[A-Z]/.test(password) && /[a-z]/.test(password) && /\d/.test(password);

  const handleSendCode = async () => {
    if (!validEmail) return;
    setLoading(true);
    try {
      // await api.auth.sendRecoverCode(email)
      setStep("CODE");
      setCooldown(45);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async () => {
    if (currentCode.length !== 6) return;
    setLoading(true);
    try {
      // await api.auth.verifyRecoverCode(email, currentCode)
      setStep("PASSWORD");
    } finally {
      setLoading(false);
    }
  };

  const handleSetPassword = async () => {
    if (!pwStrong || password !== password2) return;
    setLoading(true);
    try {
      // await api.auth.resetPassword({ email, code: currentCode, newPassword: password })
      setStep("DONE");
      setTimeout(() => { onDone?.(); onClose(); }, 1000);
    } finally {
      setLoading(false);
    }
  };

  /* ======= código de 6 dígitos ======= */
  const onChangeDigit = (i: number, v: string) => {
    if (!/^\d?$/.test(v)) return;
    setCode((prev) => {
      const next = [...prev];
      next[i] = v;
      return next;
    });
    if (v && i < 5) codeRefs.current[i + 1]?.focus();
  };
  const onKeyDownDigit = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !code[i] && i > 0) codeRefs.current[i - 1]?.focus();
  };

  const Button: React.FC<
    React.ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean }
  > = ({ children, loading, className = "", ...rest }) => (
    <button
      {...rest}
      className={`w-full rounded-lg bg-gradient-to-r from-[#1e3a8a] to-[#312e81] text-white font-semibold text-sm py-3 shadow-md hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    >
      {loading ? "Procesando..." : children}
    </button>
  );

  const Title = () => (
    <div className="text-center">
      <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-gradient-to-r from-[#1e3a8a]/20 to-[#312e81]/20 text-[#1e3a8a] shadow-inner">
        <FaLock className="text-lg" />
      </div>
      <h3 className="text-lg font-extrabold text-[#0b1e49] tracking-tight">
        {step === "EMAIL" && "¿Olvidaste tu contraseña?"}
        {step === "CODE" && "Verifica tu correo"}
        {step === "PASSWORD" && "Crea una nueva clave"}
        {step === "DONE" && "¡Listo!"}
      </h3>
      <p className="mt-1 text-sm text-gray-500">
        {step === "EMAIL" && "Te enviaremos instrucciones a tu correo."}
        {step === "CODE" && `Ingresa el código enviado a ${email}.`}
        {step === "PASSWORD" && "Define una nueva contraseña segura."}
        {step === "DONE" && "Tu contraseña fue actualizada correctamente."}
      </p>
    </div>
  );

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-[70] grid place-items-center bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onClose(); // clic fuera => cerrar
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }}
            transition={{ type: "spring", stiffness: 200, damping: 22 }}
            className="relative w-full max-w-sm rounded-2xl bg-white shadow-2xl p-7 border-2 border-cyan-600"
            onMouseDown={(e) => e.stopPropagation()}
          >
            {/* Glow detrás */}
            <div
              aria-hidden
              className="pointer-events-none absolute -inset-1 rounded-2xl bg-gradient-to-r from-[#1e3a8a]/10 to-[#312e81]/10 blur-xl z-0"
            />
            {/* Contenido */}
            <div className="relative z-10">
              <Title />

              <div className="mt-6 space-y-4">
                {step === "EMAIL" && (
                  <>
                    <label className="text-sm font-medium text-gray-700">Correo electrónico</label>
                    <Input
                      ref={emailRef}
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="tu@cun.edu.co"
                      leftIcon={<FaEnvelope />}
                    />
                    <Button onClick={handleSendCode} disabled={!validEmail || loading} loading={loading}>
                      Enviar código
                    </Button>
                  </>
                )}

                {step === "CODE" && (
                  <>
                    <div className="flex justify-between gap-2">
                      {code.map((d, i) => (
                        <input
                          key={`d-${i}`}
                          ref={(el) => { codeRefs.current[i] = el; }}
                          value={d}
                          onChange={(e) => onChangeDigit(i, e.target.value)}
                          onKeyDown={(e) => onKeyDownDigit(i, e)}
                          onFocus={(e) => e.currentTarget.select()}
                          inputMode="numeric"
                          maxLength={1}
                          className="h-12 w-10 rounded-lg border border-[#1e3a8a]/30 bg-white text-center text-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]/50"
                        />
                      ))}
                    </div>
                    <div className="flex justify-between text-xs text-gray-500">
                      <button onClick={() => setStep("EMAIL")} className="hover:text-[#1e3a8a]">
                        Cambiar correo
                      </button>
                      <button
                        onClick={() => setCooldown(45)}
                        disabled={cooldown > 0 || loading}
                        className={cooldown > 0 ? "text-gray-400" : "text-[#1e3a8a] hover:underline transition"}
                      >
                        {cooldown > 0 ? `Reenviar en ${cooldown}s` : "Reenviar código"}
                      </button>
                    </div>
                    <Button onClick={handleVerifyCode} disabled={currentCode.length !== 6 || loading} loading={loading}>
                      Continuar
                    </Button>
                  </>
                )}

                {step === "PASSWORD" && (
                  <>
                    <label className="text-sm font-medium text-gray-700">Nueva contraseña</label>
                    <Input
                      ref={pw1Ref}
                      type={showPw ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Mínimo 8 caracteres"
                      leftIcon={<FaKey />}
                    />
                    <label className="text-sm font-medium text-gray-700">Confirmar contraseña</label>
                    <div className="relative">
                      <Input
                        ref={pw2Ref}
                        type={showPw ? "text" : "password"}
                        value={password2}
                        onChange={(e) => setPassword2(e.target.value)}
                        placeholder="Repite tu contraseña"
                        leftIcon={<FaKey />}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPw((v) => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#1e3a8a]"
                        aria-label={showPw ? "Ocultar contraseña" : "Mostrar contraseña"}
                      >
                        {showPw ? <FaEyeSlash /> : <FaEye />}
                      </button>
                    </div>
                    <div className="flex gap-1 mt-1">
                      {["len", "upper", "lower", "num"].map((k, i) => {
                        const ok =
                          (k === "len" && password.length >= 8) ||
                          (k === "upper" && /[A-Z]/.test(password)) ||
                          (k === "lower" && /[a-z]/.test(password)) ||
                          (k === "num" && /\d/.test(password));
                        return (
                          <div key={i} className={`h-1.5 flex-1 rounded-full ${ok ? "bg-[#1e3a8a]" : "bg-gray-200"}`} />
                        );
                      })}
                    </div>
                    <Button
                      onClick={handleSetPassword}
                      disabled={!pwStrong || password !== password2 || loading}
                      loading={loading}
                    >
                      Guardar nueva contraseña
                    </Button>
                  </>
                )}

                {step === "DONE" && (
                  <div className="text-center">
                    <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-emerald-100 text-emerald-600 text-xl">✓</div>
                    <p className="font-semibold text-[#1e3a8a]">¡Contraseña actualizada!</p>
                    <p className="text-sm text-gray-500 mb-4">Ya puedes ingresar con tu nueva clave.</p>
                    <Button onClick={() => { onDone?.(); onClose(); }}>Volver al inicio</Button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
