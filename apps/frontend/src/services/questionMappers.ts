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
  /** instrucción visible en la UI (preferimos prompt, pero mantenemos instruction) */
  prompt?: string;
  instruction?: string;
  /** texto/contexto adicional opcional */
  context?: string;
  /** número de slots (si no se envía, usamos items.length) */
  slots?: number;
  /** items a arrastrar */
  items?: InteractiveItem[];
  /** usado en FILL_IN_BLANKS como texto principal */
  text?: string;
  /** usado en FILL_IN_BLANKS (ids + labels) */
  choices?: { id?: string; label?: string }[];
  /** ⬅️ NUEVO: pregunta proveniente del CSV (options.question) */
  question?: string;
};

type CaseStudyOptions = {
  context?: string; contextExtended?: string; question?: string; choices?: string[];
};

export function mapQuestionBE(q: {
  id: number; text: string; type: QuestionTypeBE;
  options?: Record<string, unknown>; answer?: unknown;
}): PreguntaConfig {
  // === MULTIPLE CHOICE =======================================================
  if (q.type === "MULTIPLE_CHOICE") {
    const opts = (q.options ?? {}) as MCQOptions;

    const enunciado = (opts.question ?? q.text ?? "").toString().trim();
    const contexto  = (opts.context  ?? "").toString().trim();

    const opciones = [opts.a, opts.b, opts.c, opts.d].filter(
      (v): v is string => typeof v === "string" && v.trim().length > 0
    );

    return {
      id: String(q.id),
      tipo: "multiple",
      enunciado,
      contexto,
      pregunta: enunciado,
      opciones,
      respuestaCorrecta: q.answer,
    };
  }

  // === INTERACTIVE ===========================================================
  if (q.type === "INTERACTIVE") {
    const opts = (q.options ?? {}) as InteractiveOptions;
    const variant = (opts.variant ?? "ORDERING").toString().toUpperCase();

    // --- FILL_IN_BLANKS ---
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
        enunciado: (q.text ?? "").toString().trim(),
        contexto: (opts.context ?? "Completa.").toString().trim(),
        textoPrincipal: (opts.text ?? "").toString().trim(),
        opciones: labels,
        // ⬇️ ahora tipado, sin any
        pregunta: (opts.question ?? "").toString().trim() || undefined,
        palabrasClave,
        respuestaCorrecta: q.answer,
      };
    }

    // --- ORDERING / ELIMINATION ---
    const items = (Array.isArray(opts.items) ? opts.items : []).map((it, i) => ({
      id: String(it?.id ?? i),
      label: (it?.label ?? `Item ${i + 1}`).toString(),
      icon: (it?.icon ?? "FaBolt") as string,
    }));

    // instrucción "corta" por si no hay question
    const prompt =
      (opts.prompt ?? opts.instruction ?? "").toString().trim() ||
      (variant === "ORDERING"
        ? "Arrastra y ordena los elementos"
        : "Selecciona los elementos que corresponden");

    const contexto =
      (opts.context ?? "").toString().trim() ||
      (variant === "ORDERING" ? "Ordena los elementos" : "Elimina los incorrectos");

    const questionText = (opts.question ?? "").toString().trim();

    return {
      id: String(q.id),
      tipo: "interactiva",
      enunciado: (q.text ?? "").toString().trim(),
      contexto,
      // ⬇️ preferimos la pregunta del CSV; si no viene, usamos prompt/instruction
      pregunta: questionText || prompt,
      opciones: items,
      respuestaCorrecta: q.answer,
    };
  }

  // === CASE_STUDY ============================================================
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
