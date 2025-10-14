// src/pages/onboarding/components/TermsModal.tsx
import React, { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

type Props = {
  open: boolean;
  onClose: () => void;
  onAccept: () => void;
  /** Si true, exige llegar al final del scroll para habilitar Aceptar.
   *  Si false, Aceptar está siempre habilitado. Default: true */
  requireScroll?: boolean;
};

export default function TermsModal({
  open,
  onClose,
  onAccept,
  requireScroll = true,
}: Props) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [canAccept, setCanAccept] = useState(!requireScroll);

  const computeCanAccept = useCallback(() => {
    if (!requireScroll) return true;
    const el = scrollRef.current;
    if (!el) return false;
    // Si no hay overflow, habilitar
    const noOverflow = el.scrollHeight <= el.clientHeight + 2;
    if (noOverflow) return true;
    // Si hay overflow, verificar si está al fondo (con tolerancia)
    const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 12;
    return atBottom;
  }, [requireScroll]);

  // Recalcular cuando se abre el modal
  useEffect(() => {
    if (!open) return;
    const el = scrollRef.current;
    // Reset provisional
    setCanAccept(!requireScroll);
    // Chequeo inmediato
    setTimeout(() => setCanAccept(computeCanAccept()), 0);
    // Chequeo tardío (por fuentes/imágenes que cambian el layout)
    const t = setTimeout(() => setCanAccept(computeCanAccept()), 250);

    // Listener de scroll (si aplica)
    const onScroll = () => setCanAccept(computeCanAccept());
    el?.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      clearTimeout(t);
      el?.removeEventListener("scroll", onScroll);
    };
  }, [open, requireScroll, computeCanAccept]);

  const handleAccept = () => {
    if (!canAccept) return;
    onAccept();
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (!canAccept) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onAccept();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* overlay */}
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

          {/* modal */}
          <motion.div
            className="relative z-10 w-full max-w-3xl rounded-2xl bg-[#0b1220] border border-white/10 shadow-2xl overflow-hidden"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            role="dialog"
            aria-modal="true"
          >
            <div className="px-6 py-5 border-b border-white/10">
              <h3 className="text-xl font-semibold text-white">Términos y Condiciones</h3>
              <p className="text-white/70 text-sm mt-1">
                Lee el documento y acepta para continuar.
              </p>
            </div>

            {/* contenido scroll */}
            <div
              ref={scrollRef}
              className="max-h-[60vh] overflow-y-auto px-6 py-5 space-y-4 text-white/80"
            >
              <p>
                Bienvenido/a. Este documento describe el uso aceptable de la plataforma, el tratamiento de datos,
                responsabilidades y propiedad intelectual. Al aceptar, confirmas que has leído y entendido estos términos.
              </p>
              <p>
                Protección de datos: tratamos tu información conforme a la ley aplicable y políticas institucionales.
                No compartimos datos con terceros salvo obligación legal o para prestar el servicio.
              </p>
              <p>
                Propiedad intelectual: los contenidos y el software son propiedad de la institución o sus licenciantes.
                No está permitido copiar, distribuir o modificar sin autorización.
              </p>
              <p>
                Uso responsable: está prohibido el fraude, la suplantación, intento de alterar resultados o afectar la disponibilidad del servicio.
              </p>
              <p>
                Actualizaciones: podremos modificar estos términos y te notificaremos cambios relevantes.
              </p>
              <p className="text-xs text-white/60">Última actualización: 2025.</p>
            </div>

            {/* acciones */}
            <div className="px-6 py-5 border-t border-white/10 flex flex-col sm:flex-row gap-3 justify-end">
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white/90 hover:bg-white/10"
              >
                Cerrar
              </button>
              <button
                onClick={handleAccept}
                onKeyDown={handleKey}
                disabled={!canAccept}
                className={`px-5 py-2 rounded-lg font-semibold ${
                  canAccept
                    ? "text-white bg-gradient-to-r from-emerald-500 to-emerald-600 shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30"
                    : "bg-gray-700/60 text-gray-300 cursor-not-allowed"
                }`}
                title={
                  canAccept
                    ? "Aceptar términos y condiciones"
                    : requireScroll
                    ? "Desplázate hasta el final para habilitar"
                    : "Aceptar"
                }
              >
                Aceptar términos y condiciones
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
