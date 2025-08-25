// src/pages/services/registry.ts
import React from 'react';

// Plantilla 1
import Interactiva from '@/pages/Dashboard/Materias/Preguntas/Plantilla1/interactiva';
import Opcionmultiple from '@/pages/Dashboard/Materias/Preguntas/Plantilla1/Opcionmultiple';
import CasoEstudio from '@/pages/Dashboard/Materias/Preguntas/Plantilla1/CasoEstudio';


// Plantilla 2
import Interactiva2 from '@/pages/Dashboard/Materias/Preguntas/Plantilla2/interactiva2';
import Opcionmultiple2 from '@/pages/Dashboard/Materias/Preguntas/Plantilla2/Opcionmultiple2';
import CasoEstudioV2 from '@/pages/Dashboard/Materias/Preguntas/Plantilla2/CasoEstudio2';

import Interactiva3 from '@/pages/Dashboard/Materias/Preguntas/Plantilla3/interactiva3';
import Opcionmultiple3 from '@/pages/Dashboard/Materias/Preguntas/Plantilla3/Opcionmultiple3';
import CasoEstudioV3 from '@/pages/Dashboard/Materias/Preguntas/Plantilla3/CasoEstudio3';

export type TipoPlantilla =
  | 'interactiva'
  | 'multiple'
  | 'caso'
  | 'interactiva_v2'
  | 'multiple_v2'
  | 'caso_v2'
  | 'interactiva_v3'
  | 'multiple_v3'
  | 'caso_v3';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const PLANTILLAS: Record<TipoPlantilla, React.ComponentType<any>> = {
  // Plantilla 1
  interactiva: Interactiva,
  multiple: Opcionmultiple,
  caso: CasoEstudio,

  // Plantilla 2
  interactiva_v2: Interactiva2,
  multiple_v2: Opcionmultiple2,
  caso_v2: CasoEstudioV2,

  // Plantilla 3
  interactiva_v3: Interactiva3,
  multiple_v3: Opcionmultiple3,
  caso_v3: CasoEstudioV3,
};
