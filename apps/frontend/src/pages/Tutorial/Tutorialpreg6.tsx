// src/pages/tutorial/Tutorialpreg6.tsx
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Lottie from "lottie-react";
import { AnimatePresence, motion } from "framer-motion";

import IconRegistry from "@/components/Ui/IconRegistry";
import PersonajeInteractivo from "@/components/Interactive/Chat";

import tutorialVideo from "@/assets/Videos/Tutorial/interactivacuatro.mp4";
import TutorialCursor from "@/assets/Animations/TutorialCursor.json";
import barraTiempoJson from "@/assets/Animations/BarraTiempoNew.json";

/* =============================================================================
   COMPONENTES MODALES (idénticos a Intro/preg4/preg5)
============================================================================= */
const ActionButton = ({
  onClick,
  children,
}: {
  onClick: () => void;
  children: React.ReactNode;
}) => (
  <motion.button
    onClick={onClick}
    className="relative group px-10 py-3 font-semibold text-white text-lg rounded-full
               bg-sky-500 hover:bg-sky-400 transition-all duration-300 ease-in-out
               shadow-[0_0_25px_rgba(56,189,248,0.3)]
               focus:outline-none focus:ring-4 focus:ring-sky-500/50"
    whileHover={{
      scale: 1.05,
      y: -2,
      boxShadow: "0 0 35px rgba(56,189,248,0.5)",
    }}
    whileTap={{ scale: 0.95, y: 0 }}
  >
    <span className="absolute inset-0 overflow-hidden rounded-full">
      <span className="absolute inset-0 -translate-x-full bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.4),transparent)] transition-transform duration-1000 ease-out group-hover:translate-x-full" />
    </span>
    <span className="relative">{children}</span>
  </motion.button>
);

const FloatingLottie = () => (
  <motion.div
    animate={{ y: [-10, 10, -10], scale: [1, 1.05, 1], rotate: [-3, 3, -3] }}
    transition={{ repeat: Infinity, duration: 8, ease: "easeInOut" }}
    className="absolute -top-40 z-10"
  >
    <Lottie
      animationData={TutorialCursor}
      loop
      autoplay
      style={{ width: 200, height: 200 }}
    />
  </motion.div>
);

const ContentModal = ({ children }: { children: React.ReactNode }) => (
  <motion.div
    initial={{ scale: 0.95, opacity: 0, y: 20 }}
    animate={{
      scale: 1,
      opacity: 1,
      y: 0,
      transition: { type: "spring", stiffness: 90, damping: 20, delay: 0.2 },
    }}
    exit={{ scale: 0.95, opacity: 0, y: 20 }}
    className="relative p-8 text-center w-full max-w-md rounded-3xl
               bg-slate-900/60 border border-sky-300/20
               shadow-2xl shadow-sky-500/10"
  >
    <motion.div
      animate={{ opacity: [0, 0.6, 0] }}
      transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
      className="absolute inset-0 rounded-3xl border-2 border-sky-400/80 blur-lg pointer-events-none"
    />
    <div className="relative z-10">{children}</div>
  </motion.div>
);

const TutorialPrompt6 = ({ onStart }: { onStart: () => void }) => (
  <motion.div
    key="prompt-view-6"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="fixed inset-0 z-50 flex items-center justify-center p-4"
  >
    <div className="absolute inset-0 bg-slate-900/50 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(56,189,248,0.2),rgba(255,255,255,0))] backdrop-blur-xl" />
    <div className="relative flex flex-col items-center">
      <FloatingLottie />
      <ContentModal>
        <h2 className="text-3xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-white to-slate-300 sm:text-4xl">
          ¡Ahora inténtalo tú!
        </h2>
        <p className="mt-4 text-base font-medium text-slate-400 leading-relaxed">
          Navega entre las opciones y envía tu respuesta.
        </p>
        <div className="mt-10">
          <ActionButton onClick={onStart}>Iniciar</ActionButton>
        </div>
      </ContentModal>
    </div>
  </motion.div>
);

/* =============================================================================
   COMPONENTE DE LA PREGUNTA (diseño nuevo) – integrado aquí
============================================================================= */
type OpcionObj = { id?: string; text: string };
type ItemsNorm = { id: string; text: string; letter: string };

function indexToLetters(index: number) {
  let n = index;
  let s = "";
  while (true) {
    const rem = n % 26;
    s = String.fromCharCode(65 + rem) + s;
    n = Math.floor(n / 26) - 1;
    if (n < 0) break;
  }
  return s;
}

const TypingIndicator = () => (
  <motion.div
    key="typing"
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    className="flex items-center gap-2"
  >
    {[0, 1, 2].map((i) => (
      <motion.div
        key={i}
        className="rounded-full bg-white/50 w-[clamp(6px,0.6vw,8px)] h-[clamp(6px,0.6vw,8px)]"
        animate={{ y: [0, -4, 0] }}
        transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
      />
    ))}
    <span className="text-[clamp(11px,0.9vw,14px)] text-white/50">
      Escribiendo...
    </span>
  </motion.div>
);

const ChatBubble = ({
  text,
  from,
}: {
  text: string;
  from: "tutor" | "user";
}) => {
  const isTutor = from === "tutor";
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20, x: isTutor ? -20 : 20 }}
      animate={{ opacity: 1, y: 0, x: 0 }}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
      className={`flex items-end gap-3 w-full ${
        isTutor ? "justify-start" : "justify-end"
      }`}
    >
      <div
        className={`w-fit max-w-[min(92vw,900px)] xl:max-w-[900px]
                    rounded-2xl px-[clamp(12px,1.2vw,16px)] py-[clamp(10px,1vw,16px)]
                    text-white shadow-lg border
                    text-[clamp(13px,1.1vw,16px)] leading-[clamp(1.15rem,1.6vw,1.55rem)]
                    ${
                      isTutor
                        ? "bg-indigo-600/50 backdrop-blur-md border-indigo-500/50 rounded-bl-none"
                        : "bg-orange-500/70 backdrop-blur-md border-orange-400/50 rounded-br-none"
                    }`}
      >
        <p className="text-pretty">{text}</p>
      </div>
    </motion.div>
  );
};

function useNormalizedOptions(
  opciones: Array<string | OpcionObj>
): ItemsNorm[] {
  return useMemo<ItemsNorm[]>(
    () =>
      opciones.map((op, i) => {
        const base =
          typeof op === "string"
            ? { id: String(i), text: op }
            : { id: op.id ?? String(i), text: op.text };
        return { ...base, letter: indexToLetters(i) };
      }),
    [opciones]
  );
}

function OpcionMultipleV3({
  contexto,
  pregunta,
  opciones,
  onChange,
  onValidityChange,
}: {
  contexto: string;
  pregunta: string;
  opciones: Array<string | OpcionObj>;
  onChange: (value: string | null) => void;
  onValidityChange: (ok: boolean) => void;
}) {
  const items = useNormalizedOptions(opciones);
  const [desktopMode, setDesktopMode] = useState<"carousel" | "grid">(() => {
    if (typeof window === "undefined") return "carousel";
    const saved = window.localStorage.getItem("opv3_desktop_mode");
    if (!saved) window.localStorage.setItem("opv3_desktop_mode", "carousel");
    return saved === "carousel" || saved === "grid"
      ? (saved as "carousel" | "grid")
      : "grid";
  });
  useEffect(() => {
    try {
      if (typeof window !== "undefined") {
        window.localStorage.setItem("opv3_desktop_mode", desktopMode);
      }
    } catch {
      /* noop */
    }
  }, [desktopMode]);

  const [chatMessages, setChatMessages] = useState<
    { text: string; from: "tutor" }[]
  >([]);
  const [currentOptionIndex, setCurrentOptionIndex] = useState(0);
  const [sentText, setSentText] = useState<string | null>(null);
  const currentItem = items[currentOptionIndex] ?? null;

  useEffect(() => {
    setChatMessages([]);
    const messages = [
      { text: contexto, from: "tutor" as const },
      { text: pregunta, from: "tutor" as const },
    ];
    const delay = 700;
    messages.forEach((msg, index) => {
      setTimeout(
        () => setChatMessages((prev) => [...prev, msg]),
        delay * (index + 1)
      );
    });
  }, [contexto, pregunta]);

  useEffect(() => {
    onChange(sentText ?? null);
    onValidityChange(!!sentText);
  }, [sentText, onChange, onValidityChange]);

  const handleNextOption = () =>
    setCurrentOptionIndex((p) => (items.length ? (p + 1) % items.length : 0));
  const handlePrevOption = () =>
    setCurrentOptionIndex((p) =>
      items.length ? (p - 1 + items.length) % items.length : 0
    );
  const handleSendAnswer = () => {
    if (currentItem) setSentText(currentItem.text);
  };

  // 👇 se usa en móvil (para evitar warning 'unused')
  const handlePickOnMobile = (text: string) => setSentText(text);

  // 👇 se usa en móvil, grid y carrusel (para evitar warning 'unused')
  const LetterBadge = ({ letter }: { letter: string }) => (
    <span
      className="inline-flex items-center justify-center
                 rounded-full border border-white/20 bg-white/10
                 text-[clamp(11px,0.95vw,13px)] font-extrabold w-7 h-7 mr-2
                 shrink-0 select-none"
      aria-hidden
    >
      {letter}
    </span>
  );

  return (
    <div className="w-full mx-auto p-3 md:p-6 text-white font-inter">
      <div
        className="w-full max-w-[min(92vw,1280px)] mx-auto flex flex-col
                   bg-slate-900/30 backdrop-blur-xl border border-[#00c3ff]
                   rounded-2xl md:rounded-3xl z-0"
      >
        {/* Zona contenido */}
        <div
          className="flex-1 min-h-[clamp(420px,58vh,720px)]
                     flex flex-col md:flex-row gap-[clamp(12px,1.2vw,20px)]
                     p-[clamp(12px,1.4vw,24px)]"
        >
          {/* Personaje */}
          <div
            className="relative z-[1] mx-auto md:mx-0 flex-shrink-0
                       w-[clamp(96px,12vw,180px)] h-[clamp(96px,12vw,180px)]"
          >
            <PersonajeInteractivo />
          </div>

          {/* Burbujas + typing */}
          <div className="flex-1 min-h-0 flex flex-col gap-[clamp(10px,1vw,20px)] overflow-y-auto custom-scrollbar">
            <AnimatePresence>
              {chatMessages.map((msg, index) => (
                <ChatBubble key={index} text={msg.text} from={msg.from} />
              ))}
            </AnimatePresence>

            {chatMessages.length >= 2 && (
              <AnimatePresence>
                {sentText ? (
                  <ChatBubble key="sent" text={sentText} from="user" />
                ) : (
                  <motion.div key="typing" className="flex justify-end">
                    <div
                      className="w-fit rounded-2xl px-[clamp(12px,1.2vw,16px)]
                                 py-[clamp(10px,1vw,16px)] bg-slate-700/50
                                 backdrop-blur-md border border-slate-600/50 rounded-br-none"
                    >
                      <TypingIndicator />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            )}
          </div>
        </div>

        {/* Panel opciones */}
        <motion.div
          className="relative flex-shrink-0 bg-black/30 backdrop-blur-lg border-t-2 border-indigo-500/30
                     px-[clamp(12px,1.6vw,24px)] py-[clamp(14px,1.8vw,28px)]
                     rounded-b-2xl md:rounded-b-3xl"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-2/3 md:w-1/2 h-[1px] bg-indigo-400/40 blur-lg z-[1]" />

          <AnimatePresence mode="wait">
            {sentText ? (
              <motion.div
                key="sent-view"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex flex-col items-center justify-center gap-[clamp(10px,1vw,16px)]"
              >
                <p className="font-semibold text-[clamp(14px,1.2vw,18px)] text-green-400 flex items-center gap-2">
                  <IconRegistry name="FaCheck" /> Respuesta enviada
                </p>
                <button
                  onClick={() => setSentText(null)}
                  className="font-bold text-[clamp(11px,1vw,14px)] text-[#cfcfcf] hover:text-amber-300 transition-colors"
                >
                  Eliminar Mensaje
                </button>
              </motion.div>
            ) : (
              <>
                {/* Móvil: lista (usa handlePickOnMobile y LetterBadge) */}
                <div className="md:hidden">
                  <div className="max-h-56 overflow-y-auto pr-1 space-y-2 custom-scrollbar">
                    {items.map((opt, i) => (
                      <motion.button
                        key={opt.id}
                        onClick={() => handlePickOnMobile(opt.text)}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.15, delay: i * 0.05 }}
                        className="w-full text-left rounded-2xl border border-white/10 bg-white/5
                                   px-[clamp(12px,1.4vw,18px)] py-[clamp(12px,1.4vw,16px)]
                                   active:scale-[0.99] transition-all hover:bg-white/10
                                   focus:outline-none focus:ring-2 focus:ring-indigo-400/40
                                   flex items-start gap-2"
                      >
                        <LetterBadge letter={opt.letter} />
                        <p className="text-[clamp(14px,1.2vw,16px)] leading-snug text-pretty">
                          {opt.text}
                        </p>
                      </motion.button>
                    ))}
                  </div>
                  <p className="mt-2 text-[clamp(10px,0.9vw,12px)] text-white/55">
                    Toca una opción para enviarla.
                  </p>
                </div>

                {/* Desktop: carousel/lista */}
                <div className="hidden md:flex items-center justify-end gap-2 mb-[clamp(10px,1vw,14px)]">
                  <span className="text-xs text-white/60 mr-2">Vista:</span>
                  <div className="inline-flex overflow-hidden rounded-full border border-white/10 bg-white/5">
                    <button
                      onClick={() => setDesktopMode("carousel")}
                      className={`px-3 py-1.5 text-xs font-semibold transition-colors ${
                        desktopMode === "carousel"
                          ? "bg-white/10 text-white"
                          : "text-white/70 hover:text-white"
                      }`}
                      title="Carrusel"
                    >
                      <span className="inline-flex items-center gap-2">
                        <IconRegistry name="FaExchangeAlt" /> Carrusel
                      </span>
                    </button>
                    <button
                      onClick={() => setDesktopMode("grid")}
                      className={`px-3 py-1.5 text-xs font-semibold transition-colors ${
                        desktopMode === "grid"
                          ? "bg-white/10 text-white"
                          : "text-white/70 hover:text-white"
                      }`}
                      title="Lista completa"
                    >
                      <span className="inline-flex items-center gap-2">
                        <IconRegistry name="FaList" /> Lista
                      </span>
                    </button>
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  {desktopMode === "grid" ? (
                    <motion.div
                      key="grid-desktop"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      className="hidden md:grid grid-cols-2 lg:grid-cols-4 gap-[clamp(10px,1.2vw,18px)]"
                    >
                      {items.map((opt, i) => (
                        <motion.button
                          key={opt.id}
                          onClick={() => setSentText(opt.text)}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.15, delay: i * 0.04 }}
                          className="group text-left rounded-2xl border border-white/10 bg-white/5
                                     px-[clamp(12px,1.2vw,16px)] py-[clamp(12px,1.2vw,16px)]
                                     hover:bg-white/10 active:scale-[0.99] transition-all
                                     focus:outline-none focus:ring-2 focus:ring-indigo-400/40
                                     flex items-start gap-2"
                        >
                          <LetterBadge letter={opt.letter} />
                          <p className="text-[clamp(14px,1.1vw,16px)] leading-snug text-pretty">
                            {opt.text}
                          </p>
                        </motion.button>
                      ))}
                    </motion.div>
                  ) : (
                    <motion.div
                      key="carousel-desktop"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="hidden md:flex items-center justify-between gap-[clamp(10px,1.2vw,18px)]
                                 min-h-[clamp(84px,7.5vw,120px)]"
                    >
                      <motion.button
                        whileTap={{ scale: 0.92 }}
                        onClick={handlePrevOption}
                        className="rounded-full border border-white/10 bg-white/5 hover:bg-white/10 transition-colors
                                   p-[clamp(10px,1vw,14px)]"
                      >
                        <IconRegistry
                          name="FaChevronLeft"
                          className="text-[clamp(18px,1.6vw,24px)]"
                        />
                      </motion.button>

                      <div className="relative flex-grow h-full bg-[#1900ff2a] rounded-lg p-[clamp(8px,0.9vw,12px)] overflow-hidden">
                        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-b from-white/5 to-transparent" />
                        <AnimatePresence mode="wait">
                          <motion.div
                            key={currentOptionIndex}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.2 }}
                            className="h-full flex items-center justify-center text-center text-pretty
                                       px-[clamp(12px,1.2vw,20px)] gap-2"
                          >
                            {currentItem && (
                              <LetterBadge letter={currentItem.letter} />
                            )}
                            <span className="font-semibold text-[clamp(15px,1.3vw,18px)] text-white">
                              {currentItem?.text}
                            </span>
                          </motion.div>
                        </AnimatePresence>
                      </div>

                      <motion.button
                        whileTap={{ scale: 0.92 }}
                        onClick={handleNextOption}
                        className="rounded-full border border-white/10 bg-white/5 hover:bg-white/10 transition-colors
                                   p-[clamp(10px,1vw,14px)]"
                      >
                        <IconRegistry
                          name="FaChevronRight"
                          className="text-[clamp(18px,1.6vw,24px)]"
                        />
                      </motion.button>

                      <motion.button
                        whileTap={{ scale: 0.92 }}
                        whileHover={{ scale: 1.03 }}
                        onClick={handleSendAnswer}
                        className="ml-[clamp(10px,1vw,16px)]
                                   rounded-full shadow-lg shadow-orange-500/30
                                   bg-gradient-to-br from-orange-500 to-amber-600 hover:from-orange-400
                                   p-[clamp(12px,1.2vw,16px)]"
                        title={`Enviar ${
                          currentItem ? currentItem.letter : ""
                        }`}
                      >
                        <IconRegistry
                          name="FaPaperPlane"
                          className="text-[clamp(18px,1.6vw,24px)]"
                        />
                      </motion.button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}

/* =============================================================================
   PÁGINA: TUTORIAL PREGUNTA 6 (header unificado + overlays + pregunta)
============================================================================= */
const Tutorialpreg6: React.FC = () => {
  const navigate = useNavigate();

  // Fases
  const [phase, setPhase] = useState<"video" | "prompt" | "interactive">(
    "video"
  );

  // Timer (solo en interacción)
  const [secondsLeft, setSecondsLeft] = useState(85);
  useEffect(() => {
    if (phase !== "interactive") return;
    const id = setInterval(
      () => setSecondsLeft((s) => (s > 0 ? s - 1 : 0)),
      1000
    );
    return () => clearInterval(id);
  }, [phase]);

  const timeLabel = useMemo(() => {
    const m = Math.floor(secondsLeft / 60)
      .toString()
      .padStart(2, "0");
    const s = (secondsLeft % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  }, [secondsLeft]);

  // Contenido
  const contexto =
    "Imagina que eres un asesor económico. El gobierno quiere fomentar el crecimiento a largo plazo.";
  const pregunta =
    "De las siguientes opciones, ¿cuál política es más efectiva para lograr un crecimiento económico sostenible?";
  const opciones = [
    "Aumentar los subsidios al consumo a corto plazo.",
    "Invertir en educación y tecnología.",
    "Implementar barreras comerciales para proteger la industria local.",
    "Imprimir más dinero para aumentar la liquidez.",
  ];

  // Validación (el valor de respuesta no se usa; no definimos 'answer' para evitar warning)
  const [isComplete, setIsComplete] = useState(false);

  const handleShowPrompt = () => setPhase("prompt");
  const handleStartInteraction = () => setPhase("interactive");
  const handleContinue = () => navigate("/PerfilUsuario");

  return (
    <div className="relative min-h-screen w-full bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] text-white">
      {/* Overlays */}
      <AnimatePresence>
        {phase === "video" && (
          <motion.div
            key="video"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4 bg-black/50 backdrop-blur-lg"
          >
            <motion.div
              className="relative bg-white/10 p-4 md:p-6 rounded-2xl shadow-2xl w-full max-w-6xl text-center"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
            >
              <h2 className="text-xl md:text-2xl font-bold text-white mb-4">
                Así funciona una pregunta tipo chat
              </h2>
              <div className="aspect-video w-full bg-black rounded-lg overflow-hidden border border-white/20">
                <video
                  src={tutorialVideo}
                  className="w-full h-full object-cover"
                  autoPlay
                  muted
                  loop
                  playsInline
                />
              </div>
              <motion.button
                onClick={handleShowPrompt}
                className="mt-6 bg-green-600 hover:bg-green-700 text-white px-8 py-2 rounded-lg text-base font-semibold transition shadow-lg"
              >
                Siguiente
              </motion.button>
            </motion.div>
          </motion.div>
        )}

        {phase === "prompt" && (
          <TutorialPrompt6 onStart={handleStartInteraction} />
        )}
      </AnimatePresence>

      {/* HEADER unificado */}
      <header className="w-full px-5 md:px-10 pt-6">
        <div className="mx-auto max-w-6xl grid grid-cols-2 items-center">
          <div className="text-sm md:text-base text-white/80">
            Fundamentos de Mercadeo
          </div>
          <div className="flex items-center justify-end gap-2 text-xs md:text-sm text-white/80">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400" />
            <span>RACHA 1</span>
          </div>
        </div>

        {/* Barra Lottie con cronómetro a la derecha y etiqueta DEBAJO */}
        <div className="mx-auto max-w-6xl mt-2 relative">
          <Lottie
            animationData={barraTiempoJson}
            loop
            autoplay
            style={{ width: "100%", height: 64 }}
          />
          {/* cronómetro pegado al extremo derecho de la animación */}
          <div className="absolute right-0 top-1/2 -translate-y-1/2 pr-1">
            <span className="font-semibold text-white text-sm md:text-base tabular-nums">
              {timeLabel}
            </span>
          </div>
          {/* etiqueta debajo de la barra */}
          <div className="mt-1 w-full flex items-center justify-center">
            <span className="text-xs md:text-sm text-white/90">
              Pregunta 4 / 6
            </span>
          </div>
        </div>
      </header>

      {/* CONTENIDO */}
      <main className="w-full max-w-7xl mx-auto flex flex-col items-center justify-start p-4">
        <OpcionMultipleV3
          contexto={contexto}
          pregunta={pregunta}
          opciones={opciones}
          onChange={() => {}} // no almacenamos la respuesta para evitar 'unused'
          onValidityChange={(ok) => setIsComplete(ok)}
        />

        {/* Continuar */}
        <div className="mt-4 h-16 flex justify-center items-center">
          {isComplete && phase === "interactive" && (
            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={handleContinue}
              className="bg-green-600 text-white text-xl font-bold px-12 py-3 rounded-lg hover:bg-green-700 transition"
            >
              ¡Tutorial completado! Ir al Dashboard
            </motion.button>
          )}
        </div>
      </main>
    </div>
  );
};

export default Tutorialpreg6;
