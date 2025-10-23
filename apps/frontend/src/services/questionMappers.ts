// apps/frontend/src/services/questionMappers.ts
import type { PreguntaConfig } from "./semestres.config";
import type { QuestionTypeBE } from "@/types/backend";

/* ===========================================================
   0) Utils: hash, PRNG y shuffle determinista
   =========================================================== */
function hash32(str: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  h += h << 13; h ^= h >>> 7;
  h += h << 3;  h ^= h >>> 17;
  h += h << 5;
  return h >>> 0;
}
function mulberry32(seed: number) {
  let t = seed >>> 0;
  return function rand() {
    t += 0x6D2B79F5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
function seededShuffle<T>(arr: readonly T[], seedKey: string): T[] {
  const rand = mulberry32(hash32(seedKey));
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function makeStableId(parts: (string | number)[]) {
  return hash32(parts.join("::")).toString(36);
}
function countBlanks(text: string) {
  // cuenta ocurrencias de _BLANK_ en el texto
  return (text.match(/_BLANK_/g) ?? []).length;
}

/* ===========================================================
   1) Tipos locales (igual a los tuyos, sin romper nada)
   =========================================================== */
type MCQOptions = {
  a?: string; b?: string; c?: string; d?: string;
  correct?: string; context?: string; question?: string;
};

type InteractiveItem = { id?: string | number; label?: string; icon?: string };
type InteractiveOptions = {
  variant?: "ORDERING" | "ELIMINATION" | "FILL_IN_BLANKS" | string;
  prompt?: string;
  instruction?: string;
  context?: string;
  slots?: number;
  items?: InteractiveItem[];
  text?: string;
  choices?: { id?: string; label?: string }[];
  question?: string;
};

type CaseStudyOptions = {
  context?: string; contextExtended?: string; question?: string; choices?: string[];
};

/* ===========================================================
   2) MAPPER con barajado determinista por attemptId + questionId
   =========================================================== */

// ✅ Overloads + parámetro opcional
export function mapQuestionBE(
  q: { id: number; text: string; type: QuestionTypeBE; options?: Record<string, unknown>; answer?: unknown; },
): PreguntaConfig;
export function mapQuestionBE(
  q: { id: number; text: string; type: QuestionTypeBE; options?: Record<string, unknown>; answer?: unknown; },
  attemptId: string,
): PreguntaConfig;

// ✅ Implementación con attemptId opcional
export function mapQuestionBE(
  q: { id: number; text: string; type: QuestionTypeBE; options?: Record<string, unknown>; answer?: unknown; },
  attemptId?: string
): PreguntaConfig {
  // fallback estable cuando se usa fuera del runner (e.g., MateriaView)
  const seedKey = `${attemptId ?? "preview"}:${q.id}`;

  // === MULTIPLE CHOICE =======================================================
  if (q.type === "MULTIPLE_CHOICE") {
    const opts = (q.options ?? {}) as MCQOptions;

    const enunciado = (opts.question ?? q.text ?? "").toString().trim();
    const contexto  = (opts.context  ?? "").toString().trim();

    // En tus datos actuales TODAS las correctas están como "A" → índice 0.
    const original = [opts.a, opts.b, opts.c, opts.d].filter(
      (v): v is string => typeof v === "string" && v.trim().length > 0
    );

    // Generamos objetos con id estable y flag de correcto antes de barajar
    const base = original.map((text, idx) => ({
      id: makeStableId([q.id, "mcq", idx, text]),
      text,
      originalIndex: idx,
      isCorrect: idx === 0, // <-- A es la correcta en tu CSV actual
    }));

    // Barajamos SOLO para UI, determinista por intento+pregunta
    const shuffled = seededShuffle(base, seedKey).map((o, i) => ({
      ...o,
      letter: String.fromCharCode(65 + i), // A,B,C,D decorativo según orden visible
    }));

    // Mantengo compatibilidad: `opciones` sigue siendo string[]
    // y agrego metadatos no disruptivos en `__meta`
    const correctOptionId = base.find(o => o.isCorrect)!.id;

    return {
      id: String(q.id),
      tipo: "multiple",
      enunciado,
      contexto,
      pregunta: enunciado,
      opciones: shuffled.map(o => o.text), // lo que tus componentes esperan hoy
      respuestaCorrecta: q.answer,         // si hoy validas por “A/B/C/D” o texto
      __meta: {
        // datos útiles para nueva corrección por id
        options: shuffled,                 // [{id,text,letter,isCorrect?}]
        correctOptionId,
        seedKey,
        // helper: mapa text->id por si aún reportas texto desde UI
        textToId: Object.fromEntries(shuffled.map(o => [o.text, o.id])),
      },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any;
  }

  // === INTERACTIVE ===========================================================
  if (q.type === "INTERACTIVE") {
    const opts = (q.options ?? {}) as InteractiveOptions;
    const variant = (opts.variant ?? "ORDERING").toString().toUpperCase();

    // --- FILL_IN_BLANKS ------------------------------------------------------
    if (variant === "FILL_IN_BLANKS") {
      const text = (opts.text ?? "").toString().trim();
      const rawChoices = Array.isArray(opts.choices) ? opts.choices : [];
      // Si en tus CSV las primeras N opciones son la secuencia correcta:
      const nBlanks = countBlanks(text);

      // Construimos banco con ids estables (si ya viene id, lo respetamos)
      const bank = rawChoices
        .map((c, idx) => {
          const label = (c?.label ?? "").toString().trim();
          if (!label) return null;
          const id = (c?.id ?? makeStableId([q.id, "fib", idx, label])).toString();
          return { id, label, originalIndex: idx };
        })
        .filter(Boolean) as { id: string; label: string; originalIndex: number }[];

      // Secuencia correcta = primeros N del arreglo original (tu caso actual)
      const correctSequenceIds = bank.slice(0, nBlanks).map(b => b.id);

      // Banco visible barajado de forma determinista
      const shuffledBank = seededShuffle(bank, seedKey);

      return {
        id: String(q.id),
        tipo: "interactiva",
        enunciado: (q.text ?? "").toString().trim(), // header fijo de tu UI
        contexto: "",
        textoPrincipal: text,                         // párrafo con _BLANK_
        opciones: shuffledBank.map(b => b.label),     // si hoy tu UI espera string[]
        pregunta: (opts.question ?? "").toString().trim() || undefined,
        palabrasClave: shuffledBank.map(b => ({ id: b.id, texto: b.label })), // ids + labels
        respuestaCorrecta: q.answer, // (puede ignorarse si validarás por ids)
        __meta: {
          variant: "FILL_IN_BLANKS",
          bank: shuffledBank,           // [{id,label}]
          correctSequenceIds,           // orden correcto por ids
          numBlanks: nBlanks,
          seedKey,
          // Mapa label->id por si la UI aún devuelve texto
          labelToId: Object.fromEntries(shuffledBank.map(b => [b.label, b.id])),
        },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } as any;
    }

    // --- ORDERING / ELIMINATION ----------------------------------------------
    const items = (Array.isArray(opts.items) ? opts.items : []).map((it, i) => ({
      id: String(it?.id ?? makeStableId([q.id, "it", i, it?.label ?? ""])),
      label: (it?.label ?? `Item ${i + 1}`).toString(),
      icon: (it?.icon ?? "FaBolt") as string,
      originalIndex: i,
    }));

    // Baraja determinista para UI
    const shuffledItems = seededShuffle(items, seedKey);

    const prompt =
      (opts.prompt ?? opts.instruction ?? "").toString().trim() ||
      (variant === "ORDERING"
        ? "Arrastra y ordena los elementos"
        : "Selecciona los elementos que corresponden");

    const contexto  = (opts.context ?? "").toString().trim();
    const questionText = (opts.question ?? "").toString().trim() || (q.text ?? "").toString().trim();
    const pregunta =
      questionText && prompt && questionText.trim() === prompt.trim()
        ? questionText
        : questionText;

    return {
      id: String(q.id),
      tipo: "interactiva",
      enunciado: prompt,
      contexto,
      pregunta,
      opciones: shuffledItems,      // ya barajados, con ids estables
      respuestaCorrecta: q.answer,
      __meta: {
        variant,
        seedKey,
        // Si ORDERING: el orden correcto suele ser 0..n en items originales
        // Si ELIMINATION: q.answer puede traer ids/labels; aquí tienes el puente
        originalItems: items,
        labelToId: Object.fromEntries(items.map(b => [b.label, b.id])),
      },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any;
  }

  // === CASE_STUDY ============================================================
  const opts = (q.options ?? {}) as CaseStudyOptions;
  const choices = Array.isArray(opts.choices) ? opts.choices : [];
  // Barajamos también si quieres evitar patrón (opcional):
  const shuffledChoices = seededShuffle(
    choices.map((t, i) => ({ id: makeStableId([q.id, "case", i, t]), text: t })),
    seedKey
  );

  return {
    id: String(q.id),
    tipo: "caso",
    contexto: opts.context ?? "",
    pregunta: opts.question ?? q.text,
    contextoAmpliado: opts.contextExtended,
    opciones: shuffledChoices.map(o => o.text), // compat: string[]
    respuestaCorrecta: q.answer,
    __meta: {
      options: shuffledChoices, // [{id,text}]
      seedKey,
      textToId: Object.fromEntries(shuffledChoices.map(o => [o.text, o.id])),
    },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any;
}
