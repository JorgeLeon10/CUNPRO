// src/components//ui/IconRegistry.tsx
import React from 'react';
import {
  FaTruck,
  FaShoppingCart,
  FaCheck,
  FaTimes,
  FaBoxOpen,
  FaFileInvoiceDollar,
  FaLandmark,
  FaExchangeAlt,
  FaChevronLeft,
  FaChevronRight,
  FaPaperPlane,
  FaReact,
  FaVuejs,
  FaAngular,
  FaJsSquare,
  FaHtml5,
  FaCss3Alt,
  FaPython,
  FaNodeJs,
  FaQuestion,   
} from 'react-icons/fa';
import { MdPrecisionManufacturing } from 'react-icons/md';

const ICONS = {
  FaTruck,
  FaShoppingCart,
  MdPrecisionManufacturing,
  FaCheck,
  FaTimes,
  FaBoxOpen,
  FaFileInvoiceDollar,
  FaLandmark,
  FaExchangeAlt,
  FaChevronLeft,
  FaChevronRight,
  FaPaperPlane,
  FaReact,
  FaVuejs,
  FaAngular,
  FaJsSquare,
  FaHtml5,
  FaCss3Alt,
  FaPython,
  FaNodeJs,
  FaQuestion,     
} as const;

// Exporta el tipo de nombre válido:
export type IconName = keyof typeof ICONS;

type IconProps = {
  name: IconName;
  className?: string;
};

const IconRegistry: React.FC<IconProps> = ({ name, className }) => {
  const IconComponent = ICONS[name];
  if (!IconComponent) {
    console.warn(`Icono "${name}" no encontrado en el registro.`);
    return null;
  }
  return <IconComponent className={className} />;
};

export default IconRegistry;