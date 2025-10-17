import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import Lottie from "lottie-react";
import IconRegistry from "@/components/Ui/IconRegistry";
import PersonajeInteractivo from "@/components/Interactive/Chat";

// Importaciones para el flujo del tutorial
import tutorialVideo from "@/assets/Videos/Tutorial/interactivacuatro.mp4"; // Video para esta pregunta
import TutorialCursor from "@/assets/Animations/TutorialCursor.json";

// ============================================================================
// --- NUEVOS COMPONENTES MODULARES PARA EL PROMPT ---
// ============================================================================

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
                 bg-sky-500 hover:bg-sky-400
                 transition-all duration-300 ease-in-out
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

const TutorialPrompt6 = ({
  handleStartInteraction,
}: {
  handleStartInteraction: () => void;
}) => (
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
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{
          scale: 1,
          opacity: 1,
          y: 0,
          transition: {
            type: "spring",
            stiffness: 90,
            damping: 20,
            delay: 0.2,
          },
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
        <div className="relative z-10 pt-8">
          <h2 className="text-3xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-white to-slate-300 sm:text-4xl">
            ¡Ahora inténtalo tú!
          </h2>
          <p className="mt-4 text-base font-medium text-slate-400 leading-relaxed">
            Navega entre las opciones y envía tu respuesta.
          </p>
          <div className="mt-10">
            <ActionButton onClick={handleStartInteraction}>
              Iniciar
            </ActionButton>
          </div>
        </div>
      </motion.div>
    </div>
  </motion.div>
);

// --- Subcomponentes Locales (Completos y funcionales) ---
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
        className="w-2 h-2 bg-white/50 rounded-full"
        animate={{ y: [0, -4, 0] }}
        transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
      />
    ))}
    <span className="text-sm text-white/50">Escribiendo...</span>
  </motion.div>
);

const ChatBubble = ({
  text,
  from,
  letter,
}: {
  text: string;
  from: "tutor" | "user";
  letter?: string;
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
        className={`w-fit max-w-lg rounded-2xl p-4 text-white shadow-lg border ${
          isTutor
            ? "bg-indigo-600/50 backdrop-blur-md border-indigo-500/50 rounded-bl-none"
            : "bg-orange-500/70 backdrop-blur-md border-orange-400/50 rounded-br-none"
        }`}
      >
        <p className="text-pretty">
          {letter && <span className="font-bold mr-2">{letter}.</span>}
          {text}
        </p>
      </div>
    </motion.div>
  );
};

// ============================================================================
// --- Componente Principal ---
// ============================================================================
const Tutorialpreg6: React.FC = () => {
  const navigate = useNavigate();
  const [chatMessages, setChatMessages] = useState<
    { text: string; from: "tutor" }[]
  >([]);
  const [currentOptionIndex, setCurrentOptionIndex] = useState(0);
  const [sentAnswer, setSentAnswer] = useState<string | null>(null);
  const [isComplete, setIsComplete] = useState(false);
  const [tutorialPhase, setTutorialPhase] = useState<
    "video" | "prompt" | "interactive"
  >("video");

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
  const optionLetters = ["A", "B", "C", "D"];

  useEffect(() => {
    if (tutorialPhase === "interactive") {
      setChatMessages([]);
      const messages = [
        { text: contexto, from: "tutor" as const },
        { text: pregunta, from: "tutor" as const },
      ];
      const delay = 1000;
      messages.forEach((msg, index) => {
        setTimeout(
          () => setChatMessages((prev) => [...prev, msg]),
          delay * (index + 1)
        );
      });
    }
  }, [tutorialPhase]);

  useEffect(() => {
    setIsComplete(sentAnswer !== null);
  }, [sentAnswer]);

  const handleNextOption = () =>
    setCurrentOptionIndex((prev) => (prev + 1) % opciones.length);
  const handlePrevOption = () =>
    setCurrentOptionIndex(
      (prev) => (prev - 1 + opciones.length) % opciones.length
    );
  const handleSendAnswer = () => setSentAnswer(opciones[currentOptionIndex]);
  const handleEditAnswer = () => setSentAnswer(null);

  const handleShowPrompt = () => setTutorialPhase("prompt");
  const handleStartInteraction = () => setTutorialPhase("interactive");
  const handleContinue = () => navigate("/PerfilUsuario");

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-[#001f4d] via-[#0b0046] to-[#0a1a2f] flex flex-col items-center justify-center p-4">
      <AnimatePresence>
        {tutorialPhase !== "interactive" && (
          <div className="fixed inset-0 z-40" />
        )}
        {tutorialPhase === "video" && (
          <motion.div
            key="video-view"
            className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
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

        {/* ----> INICIO DEL CAMBIO <---- */}
        {tutorialPhase === "prompt" && (
          <TutorialPrompt6 handleStartInteraction={handleStartInteraction} />
        )}
        {/* ----> FIN DEL CAMBIO <---- */}
      </AnimatePresence>

      <div className="w-full max-w-7xl mx-auto text-white font-inter flex flex-col h-[calc(85vh-80px)] bg-slate-900/30 backdrop-blur-xl border border-[#00c3ff] rounded-3xl overflow-hidden">
        <div className="flex-grow flex gap-5 overflow-y-auto p-10 custom-scrollbar">
          <div className="w-60 h-60 flex-shrink-0 relative z-50">
            <PersonajeInteractivo />
          </div>
          <div className="flex-grow flex flex-col gap-5">
            <AnimatePresence>
              {chatMessages.map((msg, index) => (
                <ChatBubble key={index} text={msg.text} from={msg.from} />
              ))}
            </AnimatePresence>
            {chatMessages.length >= 2 && (
              <AnimatePresence>
                {sentAnswer ? (
                  <ChatBubble
                    key="sent"
                    text={sentAnswer}
                    from="user"
                    letter={optionLetters[opciones.indexOf(sentAnswer)]}
                  />
                ) : (
                  <motion.div key="typing" className="flex justify-end">
                    <div className="w-fit rounded-2xl p-4 bg-slate-700/50 backdrop-blur-md border border-slate-600/50 rounded-br-none">
                      <TypingIndicator />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            )}
          </div>
        </div>
        <motion.div
          className="relative flex-shrink-0 bg-black/30 backdrop-blur-lg border-t-2 border-indigo-500/30 p-6 rounded-t-3xl mt-4"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
        >
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-1 bg-indigo-400/50 blur-lg" />
          <AnimatePresence mode="wait">
            {sentAnswer ? (
              <motion.div
                key="sent-view"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="flex flex-col items-center justify-center gap-4 h-24"
              >
                <p className="font-semibold text-lg text-green-400 flex items-center gap-2">
                  <IconRegistry name="FaCheck" /> Respuesta enviada
                </p>
                <button
                  onClick={handleEditAnswer}
                  className="font-bold text-sm text-[#cfcfcf] hover:text-amber-300 transition-colors"
                >
                  Eliminar Mensaje
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="select-view"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="flex items-center justify-between gap-4 h-24"
              >
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={handlePrevOption}
                  className="p-3 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
                >
                  <IconRegistry name="FaChevronLeft" className="text-2xl" />
                </motion.button>
                <div className="relative flex-grow h-full bg-[#1900ff2a] rounded-lg p-2 overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-white/5 to-transparent" />
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentOptionIndex}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className="h-full flex items-center justify-center text-center text-pretty px-4"
                    >
                      <span className="font-bold text-xl text-white mr-3">
                        {optionLetters[currentOptionIndex]}.
                      </span>
                      <span className="font-semibold text-white">
                        {opciones[currentOptionIndex]}
                      </span>
                    </motion.div>
                  </AnimatePresence>
                </div>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={handleNextOption}
                  className="p-3 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
                >
                  <IconRegistry name="FaChevronRight" className="text-2xl" />
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  whileHover={{ scale: 1.05 }}
                  onClick={handleSendAnswer}
                  className="p-4 rounded-full bg-gradient-to-br from-orange-500 to-amber-600 hover:from-orange-400 shadow-lg shadow-orange-500/30 transition-all ml-4"
                >
                  <IconRegistry name="FaPaperPlane" className="text-2xl" />
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      <div className="mt-4 h-16">
        {isComplete && tutorialPhase === "interactive" && (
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
    </div>
  );
};

export default Tutorialpreg6;
