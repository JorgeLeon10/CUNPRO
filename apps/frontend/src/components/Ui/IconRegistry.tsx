import type { IconType } from "react-icons";
import {
  FaQuestion, FaCheck, FaTimes, FaChevronLeft, FaChevronRight, FaChevronDown,
  FaPaperPlane, FaBolt, FaTruck, FaShoppingCart, FaBoxOpen, FaFileInvoiceDollar,
  FaLandmark, FaExchangeAlt, FaSearch, FaBullseye, FaChess, FaChartLine, FaEye,
  FaHandPointRight, FaHeart, FaGoogle, FaAd, FaShareAlt, FaEnvelope, FaList, FaBook,
  FaReact, FaVuejs, FaAngular, FaJsSquare, FaHtml5, FaCss3Alt, FaPython, FaNodeJs,
  FaIndustry, FaStickyNote
} from "react-icons/fa";
import { MdPrecisionManufacturing, MdReceipt } from "react-icons/md";

/**
 * Registro local de iconos.
 * Mantén este archivo SOLO con componentes (y tipos).
 * No exportes constantes/funciones de utilidad para que no se queje react-refresh.
 */
const ICONS = {
  // Base / UI
  FaQuestion, FaCheck, FaTimes, FaChevronLeft, FaChevronRight, FaChevronDown,
  FaPaperPlane, FaBolt,
  // E-commerce / negocio
  FaTruck, FaShoppingCart, FaBoxOpen, FaFileInvoiceDollar, FaLandmark, FaExchangeAlt,
  // Marketing / análisis
  FaSearch, FaBullseye, FaChess, FaChartLine, FaEye, FaHandPointRight, FaHeart,
  FaGoogle, FaAd, FaShareAlt, FaEnvelope,
  // Contenido / flujos
  FaList, FaBook,
  // Tech
  FaReact, FaVuejs, FaAngular, FaJsSquare, FaHtml5, FaCss3Alt, FaPython, FaNodeJs,
  // Manufactura / docs
  FaIndustry, FaStickyNote,
  FaReceipt: MdReceipt,
  MdPrecisionManufacturing,
} satisfies Record<string, IconType>;

export type IconName = keyof typeof ICONS;

type Props = {
  name?: IconName | string;
  className?: string;
  size?: number | string;
  title?: string;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const isDev = typeof import.meta !== "undefined" && (import.meta as any).env?.DEV === true;

/** Renderiza un icono por `name`; si no existe, cae a FaQuestion. */
export default function IconRegistry({ name, className, size, title }: Props) {
  const dict = ICONS as Record<string, IconType>;
  const IconComponent = (name && dict[name]) || dict.FaQuestion;

  if (isDev && name && !(name in dict)) {
    console.warn(`Icono "${name}" no encontrado en el registro. Usando FaQuestion.`);
  }
  return <IconComponent className={className} size={size} title={title} />;
}
