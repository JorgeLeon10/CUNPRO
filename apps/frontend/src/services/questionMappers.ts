// apps/frontend/src/services/questionMappers.ts
import type { PreguntaConfig } from "./semestres.config";
import type { QuestionTypeBE } from "@/types/backend";

/* ===== Tipos BE ===== */
type MCQOptions = {
  a?: string; b?: string; c?: string; d?: string; correct?: string;
  context?: string;
  question?: string;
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
  context?: string;
  contextExtended?: string;
  question?: string;
  choices?: string[];
};

export function mapQuestionBE(q: {
  id: number;
  text: string;
  type: QuestionTypeBE;
  options?: Record<string, unknown>;
  answer?: unknown;
}): PreguntaConfig {
  // ---------- MULTIPLE_CHOICE ----------
  if (q.type === "MULTIPLE_CHOICE") {
    const opts = (q.options ?? {}) as MCQOptions;
    const opciones = [opts.a, opts.b, opts.c, opts.d].filter(
      (v): v is string => typeof v === "string" && v.length > 0
    );

    return {
      id: String(q.id),
      tipo: "multiple",
      enunciado: "",                        // título grande oculto
      contexto: opts.context ?? "",         // burbuja
      pregunta: opts.question ?? q.text,    // pregunta principal
      opciones,
      respuestaCorrecta: q.answer,          // string con la correcta
    };
  }

  // ---------- INTERACTIVE ----------
  if (q.type === "INTERACTIVE") {
    const opts = (q.options ?? {}) as InteractiveOptions;
    const variant = (opts.variant ?? "ORDERING") as string;

    // P3: FILL_IN_BLANKS → usa textoPrincipal + palabrasClave
    if (variant === "FILL_IN_BLANKS") {
      const palabrasClave = (opts.choices ?? []).map((c, i) => ({
        id: String(c?.id ?? i),
        texto: c?.label ?? `Opción ${i + 1}`,
      }));

      return {
        id: String(q.id),
        tipo: "interactiva",
        enunciado: q.text,
        contexto: opts.instruction ?? "Completa los espacios en blanco.",
        textoPrincipal: opts.text ?? "",
        palabrasClave,                       // <- lo que la plantilla P3 espera
        respuestaCorrecta: q.answer,         // array de ids correctos
      };
    }

    // P2: ELIMINATION → opciones: string[] (solo labels)
    if (variant === "ELIMINATION") {
      const opciones = (opts.items ?? [])
        .map((it) => it?.label ?? "")
        .filter((s): s is string => !!s);

      return {
        id: String(q.id),
        tipo: "interactiva",
        enunciado: q.text,
        contexto: opts.instruction ?? "Elimina las opciones incorrectas y deja la correcta.",
        opciones,                            // <- lo que OpcionMultipleV2 usa
        respuestaCorrecta: q.answer,         // id correcto (string)
      };
    }

    // P1: ORDERING → items con icono (dejamos ambos nombres por compat)
    const items = (opts.items ?? []).map((it, i) => ({
      id: String(it.id ?? i),
      label: it.label ?? `Item ${i + 1}`,
      icon: (it.icon ?? "FaBolt") as string,
    }));

    return {
      id: String(q.id),
      tipo: "interactiva",
      enunciado: q.text,
      contexto: opts.instruction ?? "Ordena los elementos.",
      items,
      opciones: items,                       // por si alguna plantilla lee 'opciones'
      respuestaCorrecta: q.answer,           // array de ids ordenados
    };
  }

  // ---------- CASE_STUDY ----------
  const opts = (q.options ?? {}) as CaseStudyOptions;
  const choices = Array.isArray(opts.choices) ? opts.choices : [];

  return {
    id: String(q.id),
    tipo: "caso",
    contexto: opts.context ?? "",
    pregunta: opts.question ?? q.text,
    contextoAmpliado: opts.contextExtended,
    opciones: choices,
    respuestaCorrecta: q.answer, // string
  };
}
