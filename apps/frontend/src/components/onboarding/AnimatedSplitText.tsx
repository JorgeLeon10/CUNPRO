import { motion } from "framer-motion";

interface AnimatedSplitTextProps {
  text: string;
  className?: string;
  as?: React.ElementType;// h1, h2, p, etc.
  letterDelay?: number;   // ⏳ cuánto tarda entre letras
  duration?: number; 
}

const AnimatedSplitText: React.FC<AnimatedSplitTextProps> = ({
  text,
  className = "",
  as: Tag = "h2",
  letterDelay = 0.05,   // valor por defecto
  duration = 0.4,
}) => {
  const letters = Array.from(text);

  return (
    <Tag className={`${className} flex flex-wrap justify-center`}>
      {letters.map((char, i) => (
        <motion.span
          key={i}
          initial={{ y: "100%", opacity: 0, scale: 0.8  }}
          whileInView={{ y: "0%", opacity: 1, scale: 1  }}
          
          transition={{
            type: "spring",
            stiffness: 500,
            damping: 20,   
            duration: duration,        // 👈 duración controlable
            delay: i * letterDelay,    // 👈 retraso controlable
            ease: "easeOut",
          }}
          viewport={{ once: false, amount: 0.6 }}
          className="inline-block"
        >
          {char === " " ? "\u00A0" : char}
        </motion.span>
      ))}
    </Tag>
  );
};


export default AnimatedSplitText;