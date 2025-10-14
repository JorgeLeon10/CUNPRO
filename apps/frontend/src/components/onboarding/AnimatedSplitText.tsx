// apps/frontend/src/components/onboarding/AnimatedSplitText.tsx
import React from "react";
import { motion } from "framer-motion";
import type { Variants } from "framer-motion";

interface AnimatedSplitTextProps {
  text: string;
  className?: string;
  as?: React.ElementType;
  letterDelay?: number;
  duration?: number;
  distancePx?: number;
  once?: boolean;
}

const AnimatedSplitText: React.FC<AnimatedSplitTextProps> = ({
  text,
  className = "",
  as: Tag = "h2",
  letterDelay = 0.05,
  duration = 0.35,
  distancePx = 20,
  once = true,
}) => {
  const letters = Array.from(text);

  const container: Variants = {
    hidden: { opacity: 1 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: letterDelay },
    },
  };

  const char: Variants = {
    hidden: { y: distancePx, opacity: 0, scale: 0.92 },
    visible: {
      y: 0,
      opacity: 1,
      scale: 1,
      transition: { duration, ease: "easeOut" },
    },
  };

  return (
    <Tag className={className}>
      <motion.span
        variants={container}
        initial="hidden"
        whileInView="visible"
        viewport={{ once, amount: 0.6 }}
        style={{ display: "inline-block" }}
      >
        {letters.map((ch, i) => (
          <motion.span
            key={i}
            variants={char}
            style={{ display: "inline-block", whiteSpace: "pre" }}
          >
            {ch}
          </motion.span>
        ))}
      </motion.span>
    </Tag>
  );
};

export default AnimatedSplitText;
