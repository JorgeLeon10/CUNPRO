// apps/frontend/src/services/questionMappers.ts
import type { PreguntaConfig } from "./semestres.config";
import type { QuestionTypeBE } from "@/types/backend";

type MCQOptions = {
  a?: string; b?: string; c?: string; d?: string;
  correct?: string; context?: string; question?: string;
};
type InteractiveItem = { id?: string | number; label?: string; icon?: string };
type InteractiveOptions = {
  variant?: "ORDERING" | "ELIMINATION" | "FILL_IN_BLANKS" | string;
  instruction?: string;
  items?: InteractiveItem[];
  text?: string;
  choices?: { id?: string; label?: string }[];
};
type CaseStudyOptions = {
  context?: string; contextExtended?: string; question?: string; choices?: string[];
};

export function mapQuestionBE(q: {
  id: number; text: string; type: QuestionTypeBE;
  options?: Record<string, unknown>; answer?: unknown;
}): PreguntaConfig {
      if (q.type === "MULTIPLE_CHOICE") {
      const opts = (q.options ?? {}) as MCQOptions;

      // Normalizamos pregunta y contexto
      const enunciado = (opts.question ?? q.text ?? "").toString().trim();
      const contexto  = (opts.context  ?? "").toString().trim();

      // Construimos el arreglo de opciones (solo strings no vacías)
      const opciones = [opts.a, opts.b, opts.c, opts.d].filter(
        (v): v is string => typeof v === "string" && v.trim().length > 0
      );

      return {
        id: String(q.id),
        tipo: "multiple",
        enunciado,            // <- ANTES estaba "", ahora trae la pregunta
        contexto,
        // Mantengo 'pregunta' por compatibilidad con otras plantillas que lo lean
        pregunta: enunciado,
        opciones,
        respuestaCorrecta: q.answer,
      };
    }

  if (q.type === "INTERACTIVE") {
    const opts = (q.options ?? {}) as InteractiveOptions;
    const variant = opts.variant ?? "ORDERING";

    // 👇 NUEVO: FILL_IN_BLANKS con ids + labels
    if (variant === "FILL_IN_BLANKS") {
      const rawChoices = Array.isArray(opts.choices) ? opts.choices : [];
      const palabrasClave = rawChoices
        .map((c) => {
          const id = (c?.id ?? "").toString().trim();
          const texto = (c?.label ?? "").toString().trim();
          return id && texto ? { id, texto } : null;
        })
        .filter(Boolean) as { id: string; texto: string }[];
      const labels = palabrasClave.map((c) => c.texto);

      return {
        id: String(q.id),
        tipo: "interactiva",
        enunciado: q.text,
        contexto: opts.instruction ?? "Completa.",
        textoPrincipal: opts.text ?? "",
        opciones: labels,           // para mostrar
        palabrasClave,              // para enviar ids al backend
        respuestaCorrecta: q.answer // backend espera ids
      };
    }

    // ORDERING / ELIMINATION
    const items = (opts.items ?? []).map((it, i) => ({
      id: String(it.id ?? i),
      label: it.label ?? `Item ${i + 1}`,
      icon: (it.icon ?? "FaBolt") as string,
    }));

    return {
      id: String(q.id),
      tipo: "interactiva",
      enunciado: q.text,
      contexto:
        opts.instruction ?? (variant === "ORDERING" ? "Ordena los elementos" : "Elimina incorrectos"),
      opciones: items,
      respuestaCorrecta: q.answer,
    };
  }

  // CASE_STUDY
  const opts = (q.options ?? {}) as CaseStudyOptions;
  const choices = Array.isArray(opts.choices) ? opts.choices : [];
  return {
    id: String(q.id),
    tipo: "caso",
    contexto: opts.context ?? "",
    pregunta: opts.question ?? q.text,
    contextoAmpliado: opts.contextExtended,
    opciones: choices,
    respuestaCorrecta: q.answer,
  };
}
