// apps/frontend/src/pages/onboarding/variants.ts
import type { Variants } from "framer-motion";

/** Secciones que entran suaves desde abajo (en PX, no %) */
export const sectionVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

/** Botones / elementos inline */
export const buttonVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: "easeOut" },
  },
};

/** Útil si quieres un slide-up configurable */
export const slideUp = (offset = 60): Variants => ({
  hidden: { opacity: 0, y: offset },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
});
