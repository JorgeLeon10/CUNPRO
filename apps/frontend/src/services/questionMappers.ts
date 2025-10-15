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
            contexto: "", // ✅ Forzamos vacío: la plantilla muestra el header fijo
            textoPrincipal: (opts.text ?? "").toString().trim(),
            opciones: labels,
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

      // instrucción corta para el encabezado (enunciado)
      const prompt =
        (opts.prompt ?? opts.instruction ?? "").toString().trim() ||
        (variant === "ORDERING"
          ? "Arrastra y ordena los elementos"
          : "Selecciona los elementos que corresponden");

      // ⬅️ Usa SOLO el contexto real; si no viene, queda vacío
      const contexto = (opts.context ?? "").toString().trim();

      // pregunta principal (lo que hoy estás viendo como título)
      const questionText =
        (opts.question ?? "").toString().trim() ||
        (q.text ?? "").toString().trim();

      // Evita duplicados por si prompt == pregunta
      const pregunta =
        questionText && prompt && questionText.trim() === prompt.trim()
          ? questionText
          : questionText;

      return {
        id: String(q.id),
        tipo: "interactiva",
        enunciado: prompt,      // ⬅️ antes usabas q.text
        contexto,               // ⬅️ sin fallback “Ordena los elementos”
        pregunta,               // ⬅️ ahora sí muestra tu pregunta real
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
