// src/types/preguntas.ts
export type TipoPregunta = 'interactiva' | 'multiple' | 'caso';

export type PreguntaBase = {
  id: string;
  tipo: TipoPregunta;
  enunciado: string;
};

export type OpcionInteractiva = { id: string; label: string; icon: string };

export type PreguntaInteractiva = PreguntaBase & {
  tipo: 'interactiva';
  opciones: OpcionInteractiva[];
  respuestaCorrecta?: string[];
};

export type PreguntaMultiple = PreguntaBase & {
  tipo: 'multiple';
  contexto?: string;           // Burbuja junto al personaje
  opciones: string[];
  respuestaCorrecta?: string;
};

export type PreguntaCaso = PreguntaBase & {
  tipo: 'caso';
  texto: string;               // Burbuja junto al personaje (resumen del caso)
  contextoAmpliado?: string;   // Texto del modal "Leer más"
  opciones: string[];
  respuestaCorrecta?: string;
};

export type Pregunta = PreguntaInteractiva | PreguntaMultiple | PreguntaCaso;