// src/pages/Dashboard/Materias/Minijuegos/templates/JuegoDeMemoria.tsx
import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import IconRegistry, { type IconName } from '@/components/Ui/IconRegistry'; // ← ruta corregida

type CardType = {
  id: number;
  icon: IconName;      // ← usa el tipo exportado por IconRegistry
  isMatched: boolean;
};

// Pool de íconos disponibles (todos existen en IconRegistry)
const ICON_POOL: IconName[] = [
  'FaReact',
  'FaVuejs',
  'FaAngular',
  'FaJsSquare',
  'FaHtml5',
  'FaCss3Alt',
  'FaPython',
  'FaNodeJs',
];

const Card = ({
  card,
  isFlipped,
  onClick,
}: {
  card: CardType;
  isFlipped: boolean;
  onClick: () => void;
}) => (
  <div className="w-full h-full cursor-pointer" style={{ perspective: 1000 }} onClick={onClick}>
    <motion.div
      className="relative w-full h-full"
      style={{ transformStyle: 'preserve-3d' }}
      initial={false}
      animate={{ rotateY: isFlipped ? 180 : 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Reverso */}
      <div
        style={{ backfaceVisibility: 'hidden' }}
        className="absolute w-full h-full rounded-lg bg-indigo-800/50 backdrop-blur-md border border-indigo-500/50 flex items-center justify-center"
      >
        <IconRegistry name="FaQuestion" className="text-4xl text-indigo-300" /> {/* ← ahora existe */}
      </div>
      {/* Anverso */}
      <div
        style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
        className={`absolute w-full h-full rounded-lg flex items-center justify-center ${
          card.isMatched ? 'bg-green-500/70 border-green-400' : 'bg-slate-900/50 border-white/20'
        }`}
      >
        <IconRegistry name={card.icon} className="text-5xl text-white" />
      </div>
    </motion.div>
  </div>
);

const JuegoDeMemoria = () => {
  const [cards, setCards] = useState<CardType[]>([]);
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [isChecking, setIsChecking] = useState(false);

  const setupGame = () => {
    const gameIcons = [...ICON_POOL, ...ICON_POOL]; // parejas
    const shuffledCards: CardType[] = gameIcons
      .sort(() => Math.random() - 0.5)
      .map((icon, index) => ({
        id: index,
        icon,
        isMatched: false,
      }));
    setCards(shuffledCards);
    setFlippedCards([]);
    setMoves(0);
  };

  useEffect(() => {
    setupGame();
  }, []);

  useEffect(() => {
    if (flippedCards.length === 2) {
      setIsChecking(true);
      const [aIdx, bIdx] = flippedCards;
      const a = cards[aIdx];
      const b = cards[bIdx];

      if (a.icon === b.icon) {
        setCards(prev => prev.map(c => (flippedCards.includes(c.id) ? { ...c, isMatched: true } : c)));
        setFlippedCards([]);
        setIsChecking(false);
      } else {
        setTimeout(() => {
          setFlippedCards([]);
          setIsChecking(false);
        }, 1000);
      }
      setMoves(prev => prev + 1);
    }
  }, [flippedCards, cards]);

  const handleCardClick = (index: number) => {
    if (isChecking || flippedCards.includes(index) || cards[index].isMatched) return;
    setFlippedCards(prev => [...prev, index]);
  };

  const allMatched = useMemo(() => cards.length > 0 && cards.every(c => c.isMatched), [cards]);

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-4 text-white">
        <p className="font-semibold">
          Movimientos: <span className="text-xl text-amber-400">{moves}</span>
        </p>
        <button
          onClick={setupGame}
          className="text-sm font-semibold bg-white/10 px-3 py-1 rounded-md hover:bg-white/20"
        >
          Reiniciar
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 h-[18rem] sm:h-80">
        {cards.map((card, index) => (
          <Card
            key={card.id}
            card={card}
            isFlipped={flippedCards.includes(index) || card.isMatched}
            onClick={() => handleCardClick(index)}
          />
        ))}
      </div>

      <AnimatePresence>
        {allMatched && (
          <motion.p
            className="text-center text-2xl font-bold text-green-400 mt-4"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            ¡Juego Completado!
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
};

export default JuegoDeMemoria;
