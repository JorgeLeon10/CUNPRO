// src/components/IconRegistry.tsx
import React from 'react';

// 1. Importa todos los íconos que vayas a necesitar de las librerías.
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
  FaPaperPlane    
} from 'react-icons/fa';
import { MdPrecisionManufacturing } from 'react-icons/md';
// ...Añade aquí cualquier otro ícono que necesites en el futuro.

// 2. Define un tipo para las props, que incluye el nombre y el tamaño del ícono.
type IconProps = {
  name: string;
  className?: string;
};

// 3. Crea un mapa (objeto) que asocia el identificador de texto con el componente del ícono.
const ICONS: Record<string, React.ElementType> = {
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
};

/**
 * Este componente actúa como un "traductor". Recibe un nombre de ícono (string)
 * y renderiza el componente de ícono correspondiente de react-icons.
 */
const IconRegistry: React.FC<IconProps> = ({ name, className }) => {
  // Busca el componente del ícono en el mapa.
  const IconComponent = ICONS[name];

  // Si el ícono no se encuentra, muestra un ícono por defecto o nada para evitar errores.
  if (!IconComponent) {
    console.warn(`Icono "${name}" no encontrado en el registro.`);
    return null; // O un ícono de "pregunta" por defecto.
  }

  // Renderiza el componente del ícono encontrado, pasándole las clases de estilo.
  return <IconComponent className={className} />;
};

export default IconRegistry;