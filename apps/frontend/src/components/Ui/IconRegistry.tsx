// src/components/IconRegistry.tsx
import React from "react";
import {
  // Base / UI
  FaQuestion,
  FaCheck,
  FaTimes,
  FaChevronLeft,
  FaChevronRight,
  FaPaperPlane,

  // E-commerce / negocio
  FaTruck,
  FaShoppingCart,
  FaBoxOpen,
  FaFileInvoiceDollar,
  FaLandmark,
  FaExchangeAlt,

  // Marketing / Análisis
  FaSearch,
  FaBullseye,
  FaChess,
  FaChartLine,
  FaEye,
  FaHandPointRight,
  FaHeart,
  FaGoogle,
  FaAd,
  FaShareAlt,
  FaEnvelope,

  // Contenido/Flujos genéricos
  FaList,
  FaBook,

  // Tech
  FaReact,
  FaVuejs,
  FaAngular,
  FaJsSquare,
  FaHtml5,
  FaCss3Alt,
  FaPython,
  FaNodeJs,

  // 👇 FALTABAN ESTOS (usados en seeds)
  FaIndustry,
  FaStickyNote,
} from "react-icons/fa";

// Para alias de "FaReceipt" (si tu paquete no trae FaReceipt en 'react-icons/fa')
import { MdPrecisionManufacturing, MdReceipt } from "react-icons/md";

// Mapa único de iconos disponibles por nombre (string)
export const ICONS = {
  // Base / UI
  FaQuestion,
  FaCheck,
  FaTimes,
  FaChevronLeft,
  FaChevronRight,
  FaPaperPlane,

  // E-commerce / negocio
  FaTruck,
  FaShoppingCart,
  FaBoxOpen,
  FaFileInvoiceDollar,
  FaLandmark,
  FaExchangeAlt,

  // Marketing / Análisis
  FaSearch,
  FaBullseye,
  FaChess,
  FaChartLine,
  FaEye,
  FaHandPointRight,
  FaHeart,
  FaGoogle,
  FaAd,
  FaShareAlt,
  FaEnvelope,

  // Contenido/Flujos
  FaList,
  FaBook,

  // Tech
  FaReact,
  FaVuejs,
  FaAngular,
  FaJsSquare,
  FaHtml5,
  FaCss3Alt,
  FaPython,
  FaNodeJs,

  // Manufactura / documentos (faltantes)
  FaIndustry,              // ← usado en "El Circuito Económico"
  FaStickyNote,            // ← usado en AED02 (Memorando)
  FaReceipt: MdReceipt,    // ← alias para "FaReceipt" (si no existe en tu set FA)
  MdPrecisionManufacturing // lo dejas si además lo usas en otras vistas
} as const;

export type IconName = keyof typeof ICONS;

type IconProps = {
  name?: IconName | string;
  className?: string;
  size?: number | string;
  title?: string;
};

const IconRegistry: React.FC<IconProps> = ({ name, className, size, title }) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const IconComponent = (name && (ICONS as Record<string, React.ComponentType<any>>)[name]) || FaQuestion;

  if (!name || !(name in ICONS)) {
    console.warn(`Icono "${name}" no encontrado en el registro. Usando FaQuestion.`);
  }

  return <IconComponent className={className} size={size} title={title} />;
};

export default IconRegistry;
