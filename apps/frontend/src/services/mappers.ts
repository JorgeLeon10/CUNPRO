import type { PreguntaConfig } from "./semestres.config";
import type { TipoPlantilla } from "./registry";
import type { QuestionTypeBE } from "@/types/backend";

/** Tipos de options que envía el backend (sin cambios) */
type MCQOptions = {
  a?: string; b?: string; c?: string; d?: string; correct?: string;
  context?: string;
  question?: string;
};
type InteractiveOptions = {
  instruction?: string;
  items?: { id?: string | number; label?: string; icon?: string }[];
};
type CaseStudyOptions = {
  context?: string;
  contextExtended?: string;
  question?: string;
  choices?: string[];
};

const tipoMap: Record<QuestionTypeBE, TipoPlantilla> = {
  MULTIPLE_CHOICE: "multiple",
  INTERACTIVE: "interactiva",
  CASE_STUDY: "caso",
};

/**
 * Mapea una pregunta del formato del Backend al formato que usa el Frontend (PreguntaConfig).
 * @param q La pregunta en formato Backend.
 * @returns La pregunta transformada en formato Frontend.
 */
export function mapQuestionBE(q: {
  id: number;
  text: string;
  type: QuestionTypeBE;
  options?: Record<string, unknown>;
  answer?: unknown;
}): PreguntaConfig {

  // ==========================================================
  //                TIPO: MULTIPLE_CHOICE
  // ==========================================================
  if (q.type === "MULTIPLE_CHOICE") {
    const opts = (q.options ?? {}) as MCQOptions;
    const opciones = [opts.a, opts.b, opts.c, opts.d].filter(
      (v): v is string => typeof v === "string" && v.length > 0
    );

    return {
      id: String(q.id),
      tipo: tipoMap[q.type],
      // Lógica Principal:
      // - El título grande (enunciado) es la 'question' si existe, si no, el 'text' principal.
      // - La burbuja (contexto) es el 'context' de las opciones.
      enunciado: opts.question ?? q.text,
      contexto: opts.context,
      pregunta: "Selecciona la respuesta correcta", // Texto genérico para el área de opciones
      opciones: opciones,
      respuestaCorrecta: opts.correct ?? q.answer,
    };
  }

  // ==========================================================
  //                  TIPO: INTERACTIVE
  // ==========================================================
  if (q.type === "INTERACTIVE") {
    const opts = (q.options ?? {}) as InteractiveOptions;
    const opciones = (opts.items ?? []).map((it, i) => ({
      id: String(it.id ?? i),
      label: it.label ?? `Item ${i + 1}`,
      icon: (it.icon ?? "FaBolt") as string,
    }));
    
    // Simplificación: guardamos el orden correcto como un array de strings
    const respuestaCorrecta = Array.isArray(q.answer) ? q.answer.map(String) : [];

    return {
      id: String(q.id),
      tipo: tipoMap[q.type],
      enunciado: q.text,
      contexto: opts.instruction ?? "Ordena los elementos.",
      pregunta: "Arrastra los conceptos a la secuencia correcta",
      opciones: opciones,
      respuestaCorrecta: respuestaCorrecta,
    };
  }

  // ==========================================================
  //                   TIPO: CASE_STUDY
  // ==========================================================
  const opts = (q.options ?? {}) as CaseStudyOptions;
  const choices = Array.isArray(opts.choices) ? opts.choices : [];

  return {
    id: String(q.id),
    tipo: tipoMap[q.type],
    // Lógica Principal:
    // - El título grande (enunciado) es la 'question'.
    // - La burbuja (contexto) es el 'context'.
    // - El texto del modal es el 'contextExtended'.
    enunciado: opts.question ?? q.text,
    contexto: opts.context,
    contextoAmpliado: opts.contextExtended,
    pregunta: "Analiza el caso y selecciona la mejor opción",
    opciones: choices,
    respuestaCorrecta: q.answer,
  };
}
