// src/pages/Dashboard/Materias/Preguntas/templates.registry.ts
import OpcionMultipleP1 from "../Preguntas/Template1/Opcionmultiple";                         // Plantilla 1
import CasoEstudioP1 from "../Preguntas/Template1/CasoEstudio";                  // si tu P1 usa esta, ajusta
import InteractivaP1 from "../Preguntas/Template1/interactiva";                               // P1

import OpcionMultipleP2 from "../Preguntas/Template2/Opcionmultiple2";            // P2
import CasoEstudioP2 from "../Preguntas/Template2/CasoEstudio2";
import InteractivaP2 from "../Preguntas/Template2/interactiva2";

import OpcionMultipleP3 from "../Preguntas/Template3/Opcionmultiple3";            // P3
import CasoEstudioP3 from "../Preguntas/Template3/CasoEstudio3";
import InteractivaP3 from "../Preguntas/Template3/interactiva3";

export type UiTemplate = 'P1' | 'P2' | 'P3';
export type TipoPreguntaFE = 'multiple' | 'caso' | 'interactiva';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const TEMPLATE_COMPONENTS: Record<UiTemplate, Record<TipoPreguntaFE, any>> = {
  P1: {
    multiple: OpcionMultipleP1,
    caso:     CasoEstudioP1,
    interactiva: InteractivaP1,
  },
  P2: {
    multiple: OpcionMultipleP2,
    caso:     CasoEstudioP2,
    interactiva: InteractivaP2,
  },
  P3: {
    multiple: OpcionMultipleP3,
    caso:     CasoEstudioP3,
    interactiva: InteractivaP3,
  },
};

