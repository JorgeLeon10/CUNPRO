// src/pages/Dashboard/Materias/Preguntas/Plantilla3/OpcionMultipleV3.tsx
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import IconRegistry from "@/components/Ui/IconRegistry";
import PersonajeInteractivo from "@/components/Interactive/Chat";

type Props = {
  contexto: string;
  pregunta: string;
  opciones: string[];
  onChange: (value: string | null) => void;
  onValidityChange: (ok: boolean) => void;
};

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
    <span className="text-xs md:text-sm text-white/50">Escribiendo...</span>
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
      className={`flex items-end gap-2 md:gap-3 w-full ${isTutor ? "justify-start" : "justify-end"}`}
    >
      <div
        className={`w-fit max-w-[90vw] md:max-w-[1000px] rounded-2xl px-3 py-2.5 md:p-4 text-white shadow-lg border text-[13px] md:text-base leading-snug md:leading-normal ${
          isTutor
            ? "bg-indigo-600/50 backdrop-blur-md border-indigo-500/50 rounded-bl-none"
            : "bg-orange-500/70 backdrop-blur-md border-orange-400/50 rounded-br-none"
        }`}
      >
        <p className="text-pretty">
          {letter && <span className="font-bold mr-1.5 md:mr-2">{letter}.</span>}
          {text}
        </p>
      </div>
    </motion.div>
  );
};

export default function OpcionMultipleV3({
  contexto,
  pregunta,
  opciones,
  onChange,
  onValidityChange,
}: Props) {
  const [chatMessages, setChatMessages] = useState<{ text: string; from: "tutor" }[]>([]);
  const [currentOptionIndex, setCurrentOptionIndex] = useState(0);
  const [sentAnswer, setSentAnswer] = useState<string | null>(null);

  const optionLetters = ["A", "B", "C", "D"];

  // Mensajes “tipo chat”
  useEffect(() => {
    setChatMessages([]);
    const messages = [
      { text: contexto, from: "tutor" as const },
      { text: pregunta, from: "tutor" as const },
    ];
    const delay = 700;
    messages.forEach((msg, index) => {
      setTimeout(() => setChatMessages((prev) => [...prev, msg]), delay * (index + 1));
    });
  }, [contexto, pregunta]);

  // Validez
  useEffect(() => {
    onChange(sentAnswer);
    onValidityChange(sentAnswer !== null);
  }, [sentAnswer, onChange, onValidityChange]);

  // Handlers de navegación (usados en desktop)
  const handleNextOption = () => setCurrentOptionIndex((p) => (p + 1) % opciones.length);
  const handlePrevOption = () =>
    setCurrentOptionIndex((p) => (p - 1 + opciones.length) % opciones.length);
  const handleSendAnswer = () => setSentAnswer(opciones[currentOptionIndex]);

  // Móvil: un tap envía la respuesta
  const handlePickOnMobile = (opt: string) => setSentAnswer(opt);

  return (
    <div className="w-full max-w-full mx-auto p-3 md:p-6 text-white font-inter flex flex-col">
      <div className="w-full max-w-[1500px] mx-auto flex flex-col bg-slate-900/30 backdrop-blur-xl border border-[#00c3ff] rounded-2xl md:rounded-3xl z-0">
        {/* ZONA DE CONTENIDO */}
        <div className="flex-1 min-h-[420px] flex flex-col md:flex-row gap-3 md:gap-5 p-3 md:p-5">
          {/* Personaje */}
          <div className="w-24 h-24 sm:w-32 sm:h-32 md:w-60 md:h-60 flex-shrink-0 relative z-[1] mx-auto md:mx-0">
            <PersonajeInteractivo />
          </div>

          {/* Burbujas y typing */}
          <div className="flex-1 min-h-0 flex flex-col gap-3 md:gap-5 overflow-y-auto custom-scrollbar">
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
                    <div className="w-fit rounded-2xl px-3 py-2.5 md:p-4 bg-slate-700/50 backdrop-blur-md border border-slate-600/50 rounded-br-none">
                      <TypingIndicator />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            )}
          </div>
        </div>

        {/* PANEL DE OPCIONES */}
        <motion.div
          className="relative flex-shrink-0 bg-black/30 backdrop-blur-lg border-t-2 border-indigo-500/30
                     px-3 md:px-6 py-4 md:py-6 rounded-b-2xl md:rounded-b-3xl"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-2/3 md:w-1/2 h-1 bg-indigo-400/40 blur-lg z-[1]" />

          <AnimatePresence mode="wait">
            {sentAnswer ? (
              <motion.div
                key="sent-view"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex flex-col items-center justify-center gap-2.5 md:gap-4"
              >
                <p className="font-semibold text-base md:text-lg text-green-400 flex items-center gap-2">
                  <IconRegistry name="FaCheck" /> Respuesta enviada
                </p>
                <button
                  onClick={() => setSentAnswer(null)}
                  className="font-bold text-xs md:text-sm text-[#cfcfcf] hover:text-amber-300 transition-colors"
                >
                  Eliminar Mensaje
                </button>
              </motion.div>
            ) : (
              <>
                {/* === MÓVIL: LISTA === */}
                <div className="md:hidden">
                  <div className="max-h-56 overflow-y-auto pr-1 space-y-2 custom-scrollbar">
                    {opciones.map((opt, i) => (
                      <motion.button
                        key={i}
                        onClick={() => handlePickOnMobile(opt)}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.15, delay: i * 0.05 }}
                        className="w-full text-left rounded-2xl border border-white/10 bg-white/5
                                   px-3.5 py-3 active:scale-[0.99] transition-all
                                   hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-400/40"
                      >
                        <div className="flex items-start gap-3">
                          <span className="shrink-0 mt-0.5 inline-flex h-7 w-7 items-center justify-center
                                           rounded-full bg-indigo-500/35 border border-indigo-400/50 font-extrabold text-[13px]">
                            {optionLetters[i] || String.fromCharCode(65 + i)}
                          </span>
                          <p className="text-[14px] leading-snug text-pretty">{opt}</p>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                  <p className="mt-2 text-[11px] text-white/55">Toca una opción para enviarla.</p>
                </div>

                {/* === DESKTOP: CARRUSEL === */}
                <motion.div
                  key="select-view-desktop"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="hidden md:flex items-center justify-between gap-4 h-24"
                >
                  <motion.button
                    whileTap={{ scale: 0.92 }}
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
                    whileTap={{ scale: 0.92 }}
                    onClick={handleNextOption}
                    className="p-3 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
                  >
                    <IconRegistry name="FaChevronRight" className="text-2xl" />
                  </motion.button>

                  <motion.button
                    whileTap={{ scale: 0.92 }}
                    whileHover={{ scale: 1.03 }}
                    onClick={handleSendAnswer}
                    className="p-4 rounded-full bg-gradient-to-br from-orange-500 to-amber-600 hover:from-orange-400 shadow-lg shadow-orange-500/30 transition-all ml-4"
                  >
                    <IconRegistry name="FaPaperPlane" className="text-2xl" />
                  </motion.button>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
