// apps/frontend/src/services/semestres.config.ts

export type TipoPreguntaFE = "multiple" | "caso" | "interactiva";

type PalabraClave = { id: string; texto: string };
type ItemConIcono = { id: string; label: string; icon?: string };

export type PreguntaConfig =
  | {
      id: string;                 // 🔧 unificado como string
      tipo: "multiple";
      enunciado: string;          // normalmente vacío para no mostrar título
      contexto?: string;          // cuadro 1
      pregunta?: string;          // 🔧 cuadro 2 (antes no existía)
      opciones: string[];         // A, B, C, D
      respuestaCorrecta?: unknown;
    }
  | {
      id: string;                 // 🔧 antes era number
      tipo: "caso";
      contexto: string;           // texto principal
      pregunta: string;           // pregunta directa
      contextoAmpliado?: string;  // modal opcional
      opciones: string[];         // opciones
      respuestaCorrecta?: unknown;
    }
  | {
      id: string;                 // 🔧 antes era number
      tipo: "interactiva";
      enunciado: string;
      contexto?: string;

      // ⬇️ NUEVO: instrucción visible debajo del enunciado (para tus plantillas)
      pregunta?: string;

      // Variantes con items (ORDERING / ELIMINATION)
      items?: ItemConIcono[];               // si tu UI lo usa
      opciones?: ItemConIcono[] | string[]; // la UI actual lee desde 'opciones'

      // Variante FILL_IN_BLANKS
      textoPrincipal?: string;     // "A __BLANK__ B __BLANK__"
      palabrasClave?: PalabraClave[];

      respuestaCorrecta?: unknown; // array (ORDERING/FILL) o string (ELIMINATION)
    };

export type RachaConfig = {
  id: string;
  nombre: string;
  preguntas: PreguntaConfig[];
};

export type MateriaConfig = {
  id: string;
  nombre: string;
  creditos: 2 | 3;
  rachas: RachaConfig[];
};
