// src/pages/Dashboard/Materias/Preguntas/Plantilla3/OpcionMultipleV3.tsx
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import IconRegistry from "@/components/Ui/IconRegistry";
import PersonajeInteractivo from "@/components/Interactive/Chat";

type OpcionObj = { id: string; text: string; letter?: string };

type Props = {
  contexto: string;
  pregunta: string;
  /** Compatible: string[] o { id, text, letter? }[] */
  opciones: Array<string | OpcionObj>;
  /** Enviamos id si existe; si no, texto (compat) */
  onChange: (value: string | null) => void;
  onValidityChange: (ok: boolean) => void;
};

/* ---------- Typing ---------- */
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

/* ---------- Bubble ---------- */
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
        <p className="text-pretty">
          {letter && (
            <span className="font-bold mr-[clamp(6px,0.6vw,10px)]">
              {letter}.
            </span>
          )}
          {text}
        </p>
      </div>
    </motion.div>
  );
};

/* ---------- Normalizador: siempre a [{id,text,letter}] ---------- */
function useNormalizedOptions(opciones: Array<string | OpcionObj>) {
  return useMemo<OpcionObj[]>(() => {
    const objs = opciones.map((op, i) =>
      typeof op === "string" ? { id: `opt-${i}-${op}`, text: op } : op
    );
    return objs.map((o, i) => ({
      ...o,
      letter: o.letter ?? String.fromCharCode(65 + i), // A,B,C,D...
    }));
  }, [opciones]);
}

export default function OpcionMultipleV3({
  contexto,
  pregunta,
  opciones,
  onChange,
  onValidityChange,
}: Props) {
  const items = useNormalizedOptions(opciones);

  const [chatMessages, setChatMessages] = useState<
    { text: string; from: "tutor" }[]
  >([]);
  const [currentOptionIndex, setCurrentOptionIndex] = useState(0);

  // guardamos la respuesta enviada como ID (preferimos id sobre texto)
  const [sentId, setSentId] = useState<string | null>(null);

  const currentItem = items[currentOptionIndex] ?? null;
  const sentItem = useMemo(
    () => (sentId ? items.find((o) => o.id === sentId) ?? null : null),
    [sentId, items]
  );

  /* mensajes “tipo chat” */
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

  /* validez: enviamos id si existe; si no, texto (compat) */
  useEffect(() => {
    onChange(sentItem ? sentItem.id || sentItem.text : null);
    onValidityChange(!!sentItem);
  }, [sentItem, onChange, onValidityChange]);

  /* handlers desktop */
  const handleNextOption = () =>
    setCurrentOptionIndex((p) => (items.length ? (p + 1) % items.length : 0));
  const handlePrevOption = () =>
    setCurrentOptionIndex((p) =>
      items.length ? (p - 1 + items.length) % items.length : 0
    );
  const handleSendAnswer = () => {
    if (currentItem) setSentId(currentItem.id);
  };

  /* móvil: tap envía (por id) */
  const handlePickOnMobile = (id: string) => setSentId(id);

  return (
    <div className="w-full mx-auto p-3 md:p-6 text-white font-inter">
      <div
        className="w-full max-w-[min(92vw,1280px)] mx-auto flex flex-col
                      bg-slate-900/30 backdrop-blur-xl border border-[#00c3ff]
                      rounded-2xl md:rounded-3xl z-0"
      >
        {/* ZONA DE CONTENIDO */}
        <div
          className="
            flex-1 min-h-[clamp(420px,58vh,720px)]
            flex flex-col md:flex-row gap-[clamp(12px,1.2vw,20px)]
            p-[clamp(12px,1.4vw,24px)]
          "
        >
          {/* Personaje */}
          <div
            className="
              relative z-[1] mx-auto md:mx-0 flex-shrink-0
              w-[clamp(96px,12vw,180px)] h-[clamp(96px,12vw,180px)]
            "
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
                {sentItem ? (
                  <ChatBubble
                    key="sent"
                    text={sentItem.text}
                    from="user"
                    letter={sentItem.letter}
                  />
                ) : (
                  <motion.div key="typing" className="flex justify-end">
                    <div
                      className="w-fit rounded-2xl
                                    px-[clamp(12px,1.2vw,16px)]
                                    py-[clamp(10px,1vw,16px)]
                                    bg-slate-700/50 backdrop-blur-md
                                    border border-slate-600/50 rounded-br-none"
                    >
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
          className="
            relative flex-shrink-0
            bg-black/30 backdrop-blur-lg border-t-2 border-indigo-500/30
            px-[clamp(12px,1.6vw,24px)] py-[clamp(14px,1.8vw,28px)]
            rounded-b-2xl md:rounded-b-3xl
          "
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-2/3 md:w-1/2 h-[1px] bg-indigo-400/40 blur-lg z-[1]" />

          <AnimatePresence mode="wait">
            {sentItem ? (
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
                  onClick={() => setSentId(null)}
                  className="font-bold text-[clamp(11px,1vw,14px)] text-[#cfcfcf] hover:text-amber-300 transition-colors"
                >
                  Eliminar Mensaje
                </button>
              </motion.div>
            ) : (
              <>
                {/* === MÓVIL: LISTA === */}
                <div className="md:hidden">
                  <div className="max-h-56 overflow-y-auto pr-1 space-y-2 custom-scrollbar">
                    {items.map((opt, i) => (
                      <motion.button
                        key={opt.id}
                        onClick={() => handlePickOnMobile(opt.id)}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.15, delay: i * 0.05 }}
                        className="w-full text-left rounded-2xl border border-white/10 bg-white/5
                                   px-[clamp(12px,1.4vw,18px)] py-[clamp(12px,1.4vw,16px)]
                                   active:scale-[0.99] transition-all
                                   hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-400/40"
                      >
                        <div className="flex items-start gap-[clamp(10px,1vw,14px)]">
                          <span
                            className="
                              shrink-0 mt-[2px] inline-flex
                              h-[clamp(28px,2.5vw,32px)] w-[clamp(28px,2.5vw,32px)]
                              items-center justify-center rounded-full
                              bg-indigo-500/35 border border-indigo-400/50 font-extrabold
                              text-[clamp(12px,1vw,14px)]
                            "
                          >
                            {opt.letter}
                          </span>
                          <p className="text-[clamp(14px,1.2vw,16px)] leading-snug text-pretty">
                            {opt.text}
                          </p>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                  <p className="mt-2 text-[clamp(10px,0.9vw,12px)] text-white/55">
                    Toca una opción para enviarla.
                  </p>
                </div>

                {/* === DESKTOP: CARRUSEL === */}
                <motion.div
                  key="select-view-desktop"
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

                  <div
                    className="relative flex-grow h-full bg-[#1900ff2a] rounded-lg
                               p-[clamp(8px,0.9vw,12px)] overflow-hidden"
                  >
                    <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-b from-white/5 to-transparent" />
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={currentOptionIndex}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="h-full flex items-center justify-center text-center text-pretty
                                   px-[clamp(12px,1.2vw,20px)]"
                      >
                        <span className="font-bold text-[clamp(18px,1.6vw,22px)] text-white mr-[clamp(8px,0.8vw,12px)]">
                          {currentItem?.letter}
                        </span>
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
                  >
                    <IconRegistry
                      name="FaPaperPlane"
                      className="text-[clamp(18px,1.6vw,24px)]"
                    />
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
