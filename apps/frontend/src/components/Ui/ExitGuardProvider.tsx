// src/components/Ui/ExitGuardProvider.tsx
import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FiShield, FiAlertTriangle } from "react-icons/fi";

type Variant = "exam" | "intermission";

type ExitGuardConfig = {
  open: boolean;
  variant: Variant;
  title?: string;
  message?: string;
  primaryLabel?: string;   // botón para “seguir aquí”
  allowLeave?: boolean;    // si quisieras mostrar botón secundario
  secondaryLabel?: string; // texto de “salir de todos modos”
  // callbacks:
  onStay?: () => void;
  onLeave?: () => void;
};

type Ctx = {
  show: (variant: Variant, opts?: Partial<ExitGuardConfig>) => void;
  hide: () => void;
};

const ExitGuardContext = createContext<Ctx | null>(null);

const defaultTexts: Record<Variant, Pick<ExitGuardConfig, "title" | "message" | "primaryLabel">> = {
  exam: {
    title: "Estás en una racha",
    message: "No puedes salir durante la racha. Si cierras ahora podrías perder tu progreso.",
    primaryLabel: "Seguir respondiendo",
  },
  intermission: {
    title: "Descanso / Minijuego activo",
    message: "No puedes salir durante el descanso o el minijuego.",
    primaryLabel: "Seguir aquí",
  },
};

export const ExitGuardProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cfg, setCfg] = useState<ExitGuardConfig>({
    open: false,
    variant: "exam",
  });

  const show = useCallback<Ctx["show"]>((variant, opts) => {
        setCfg(() => ({
    open: true,
    variant,
    title: opts?.title ?? defaultTexts[variant].title,
    message: opts?.message ?? defaultTexts[variant].message,
    primaryLabel: opts?.primaryLabel ?? defaultTexts[variant].primaryLabel,
    allowLeave: opts?.allowLeave ?? false,
    secondaryLabel: opts?.secondaryLabel ?? "Salir de todos modos",
    onStay: opts?.onStay,
    onLeave: opts?.onLeave,
    }));
  }, []);

  const hide = useCallback(() => setCfg((p) => ({ ...p, open: false })), []);

  const value = useMemo(() => ({ show, hide }), [show, hide]);

  return (
    <ExitGuardContext.Provider value={value}>
      {children}
      <ExitGuardPortal cfg={cfg} onClose={hide} />
    </ExitGuardContext.Provider>
  );
};
 // eslint-disable-next-line react-refresh/only-export-components
export const useExitGuard = () => {
  const ctx = useContext(ExitGuardContext);
  if (!ctx) throw new Error("useExitGuard must be used inside ExitGuardProvider");
  return ctx;
};

const ExitGuardPortal: React.FC<{ cfg: ExitGuardConfig; onClose: () => void }> = ({ cfg, onClose }) => {
  if (typeof document === "undefined") return null;
  return createPortal(
    <AnimatePresence>
      {cfg.open && (
        <>
          {/* overlay */}
          <motion.div
            key="overlay"
            className="fixed inset-0 z-[9998] bg-[radial-gradient(ellipse_at_center,rgba(0,180,255,.12),rgba(0,0,0,.7))] backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          {/* card */}
          <motion.div
            key="dialog"
            className="fixed inset-0 z-[9999] flex items-center justify-center px-4"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 220, damping: 22 }}
          >
            <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-cyan-300/20 bg-white/5 p-6 shadow-[0_20px_80px_rgba(0,0,0,.6)]">
              {/* glow ring */}
              <div className="pointer-events-none absolute -inset-px rounded-2xl bg-gradient-to-r from-cyan-500/30 via-fuchsia-500/30 to-cyan-500/30 opacity-60 blur-2xl" />
              <div className="relative">
                <div className="mb-4 flex items-center gap-3">
                  <div className="grid h-12 w-12 place-items-center rounded-xl bg-cyan-500/15 ring-1 ring-cyan-400/30">
                    {cfg.variant === "exam" ? (
                      <FiShield className="text-cyan-300 text-2xl" />
                    ) : (
                      <FiAlertTriangle className="text-amber-300 text-2xl" />
                    )}
                  </div>
                  <h3 className="text-xl font-extrabold text-white">{cfg.title}</h3>
                </div>

                <p className="text-white/80 leading-relaxed">{cfg.message}</p>

                <div className="mt-6 flex items-center justify-end gap-3">
                  {cfg.allowLeave && (
                    <button
                      onClick={() => {
                        cfg.onLeave?.();
                        onClose();
                      }}
                      className="px-4 py-2 rounded-xl border border-white/15 text-white/80 hover:bg-white/10"
                    >
                      {cfg.secondaryLabel}
                    </button>
                  )}
                  <button
                    onClick={() => {
                      cfg.onStay?.();
                      onClose();
                    }}
                    className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl font-semibold
                               text-white bg-cyan-500 hover:bg-cyan-400 active:bg-cyan-600
                               shadow-[0_10px_30px_rgba(34,211,238,.25)]"
                  >
                    {cfg.primaryLabel}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
};
