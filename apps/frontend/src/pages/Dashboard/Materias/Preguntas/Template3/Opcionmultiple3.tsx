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

// --- Subcomponentes  ---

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
      className={`flex items-end gap-3 w-full ${isTutor ? "justify-start" : "justify-end"}`}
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

export default function OpcionMultipleV3({
  contexto,
  pregunta,
  opciones,
  onChange,
  onValidityChange,
}: Props) {
  const [chatMessages, setChatMessages] = useState<
    { text: string; from: "tutor" }[]
  >([]);
  const [currentOptionIndex, setCurrentOptionIndex] = useState(0);
  const [sentAnswer, setSentAnswer] = useState<string | null>(null);
  const optionLetters = ["A", "B", "C", "D"];

  // --- Lógica ---
  useEffect(() => {
    setChatMessages([]);
    const messages = [
      { text: contexto, from: "tutor" as const },
      { text: pregunta, from: "tutor" as const },
    ];
    const delay = 1000;
    messages.forEach((msg, index) => {
      setTimeout(
        () => {
          setChatMessages((prev) => [...prev, msg]);
        },
        delay * (index + 1),
      );
    });
  }, [contexto, pregunta]);

  useEffect(() => {
    onChange(sentAnswer);
    onValidityChange(sentAnswer !== null);
  }, [sentAnswer, onChange, onValidityChange]);

  const handleNextOption = () =>
    setCurrentOptionIndex((prev) => (prev + 1) % opciones.length);
  const handlePrevOption = () =>
    setCurrentOptionIndex(
      (prev) => (prev - 1 + opciones.length) % opciones.length,
    );
  const handleSendAnswer = () => setSentAnswer(opciones[currentOptionIndex]);
  const handleEditAnswer = () => setSentAnswer(null);

  return (
    <div className="w-full h-full p-4 flex items-center justify-center">
      <div className="w-full max-w-7xl mx-auto text-white font-inter flex flex-col h-[calc(85vh-80px)] bg-slate-900/30 backdrop-blur-xl border border-[#00c3ff] rounded-3xl overflow-hidden">
        {/* Área del Chat con scroll estilizado */}
        <div className="flex-grow flex gap-5 overflow-y-auto p-10 custom-scrollbar">
          {/* Personaje Animado */}

          {/* El componente Alejito ahora tiene un espacio definido para renderizarse */}
          <div className="w-60 h-60 flex-shrink-0 relative z-50">
            {" "}
            {/* <-- Contenedor con tamaño fijo y protección flexbox */}
            <PersonajeInteractivo />
          </div>

          {/* Burbujas de Chat */}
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

        {/* Área de Input*/}
        <motion.div
          className="relative flex-shrink-0 bg-black/30 backdrop-blur-lg border-t-2 border-indigo-500/30 p-6 rounded-t-3xl mt-4"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
        >
          {/* Efecto de brillo */}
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
    </div>
  );
}
