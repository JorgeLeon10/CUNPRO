import { motion } from "framer-motion";

interface AnimatedSplitTextProps {
  text: string;
  className?: string;
  as?: React.ElementType;// h1, h2, p, etc.
}

const AnimatedSplitText: React.FC<AnimatedSplitTextProps> = ({
  text,
  className = "",
  as: Tag = "h2",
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
            duration: 0.4,
            delay: i * 0.05,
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