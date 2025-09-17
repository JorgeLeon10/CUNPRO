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

  // Contenido/Flujos genéricos que también usas en seeds
  FaList,
  FaBook,

  // Tech (por si los usas en otras pantallas)
  FaReact,
  FaVuejs,
  FaAngular,
  FaJsSquare,
  FaHtml5,
  FaCss3Alt,
  FaPython,
  FaNodeJs,
} from "react-icons/fa";
import { MdPrecisionManufacturing } from "react-icons/md";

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

  // Manufactura (usado en tus preguntas interactivas)
  MdPrecisionManufacturing,
} as const;

// Tipo de nombre de icono válido
export type IconName = keyof typeof ICONS;

type IconProps = {
  name?: IconName | string; // tolera string libre y cae a fallback si no está
  className?: string;
  size?: number | string;   // opcional: atajo para tamaño
  title?: string;           // accesibilidad
};

/**
 * IconRegistry: renderiza el icono por nombre (ej. "FaSearch").
 * Si no existe, cae a FaQuestion y loguea un warning.
 */
const IconRegistry: React.FC<IconProps> = ({ name, className, size, title }) => {
  const IconComponent =
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (name && (ICONS as Record<string, React.ComponentType<any>>)[name]) || FaQuestion;

  if (!name || !(name in ICONS)) {
    console.warn(`Icono "${name}" no encontrado en el registro. Usando FaQuestion.`);
  }

  return <IconComponent className={className} size={size} title={title} />;
};

export default IconRegistry;