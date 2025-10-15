// src/types/preguntas.ts
export type TipoPregunta = "interactiva" | "multiple" | "caso";

export type PreguntaBase = {
  id: string;
  tipo: TipoPregunta;
  enunciado: string;
};

export type OpcionInteractiva = { id: string; label: string; icon: string };

export type PreguntaInteractiva = PreguntaBase & {
  tipo: "interactiva";
  contexto?: string; // <- viene del CSV (options.context)
  textoPrincipal?: string; // <- "A __BLANK__ B ..."
  palabrasClave?: { id: string; texto: string }[]; // <- options.choices mapeadas

  // Variantes con items (ORDERING / ELIMINATION)
  opciones: OpcionInteractiva[] | string[];

  respuestaCorrecta?: string[]; // en FILL_IN_BLANKS es array
};

export type PreguntaMultiple = PreguntaBase & {
  tipo: "multiple";
  contexto?: string; // Burbuja junto al personaje
  opciones: string[];
  respuestaCorrecta?: string;
};

export type PreguntaCaso = PreguntaBase & {
  tipo: "caso";
  texto: string; // Burbuja junto al personaje (resumen del caso)
  contextoAmpliado?: string; // Texto del modal "Leer más"
  opciones: string[];
  respuestaCorrecta?: string;
};

export type Pregunta = PreguntaInteractiva | PreguntaMultiple | PreguntaCaso;
