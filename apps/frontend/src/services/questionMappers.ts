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
  return hash32(parts.join("::")).toString(36); // ID corto/ opaco
}

/** BLANKs compatibles en FIB */
const BLANK_REGEX = /(?:__BLANK__|_BLANK_)/g;
function countBlanks(text: string) {
  return (text.match(BLANK_REGEX) ?? []).length;
}

/* ===========================================================
   1) Tipos locales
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
export function mapQuestionBE(
  q: { id: number; text: string; type: QuestionTypeBE; options?: Record<string, unknown>; answer?: unknown; },
  attemptId: string
): PreguntaConfig {
  const seedKey = `${attemptId}:${q.id}`;

  // === MULTIPLE CHOICE =======================================================
  if (q.type === "MULTIPLE_CHOICE") {
    const opts = (q.options ?? {}) as MCQOptions;

    const enunciado = (opts.question ?? q.text ?? "").toString().trim();
    const contexto  = (opts.context  ?? "").toString().trim();

    const original = [opts.a, opts.b, opts.c, opts.d].filter(
      (v): v is string => typeof v === "string" && v.trim().length > 0
    );

    // IDs opacos (sin texto)
    const base = original.map((text, idx) => ({
      id: makeStableId([q.id, "mcq", idx]),
      text,
      originalIndex: idx,
      isCorrect: idx === 0, // A es la correcta en tu CSV actual
    }));

    const shuffled = seededShuffle(base, seedKey).map((o, i) => ({
      ...o,
      letter: String.fromCharCode(65 + i),
    }));

    const correctOptionId = base.find(o => o.isCorrect)!.id;

    return {
      id: String(q.id),
      tipo: "multiple",
      enunciado,
      contexto,
      pregunta: enunciado,
      opciones: shuffled.map(o => o.text),
      respuestaCorrecta: q.answer,
      __meta: {
        options: shuffled,                 // [{id,text,letter,isCorrect?}]
        correctOptionId,
        seedKey,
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
      const nBlanks = countBlanks(text);

      const bank = rawChoices
        .map((c, idx) => {
          const label = (c?.label ?? "").toString().trim();
          if (!label) return null;
          // si viene id lo respetamos; si no, ID opaco sin texto
          const id = (c?.id ?? makeStableId([q.id, "fib", idx])).toString();
          return { id, label, originalIndex: idx };
        })
        .filter(Boolean) as { id: string; label: string; originalIndex: number }[];

      const correctSequenceIds = bank.slice(0, nBlanks).map(b => b.id);
      const shuffledBank = seededShuffle(bank, seedKey);

      return {
        id: String(q.id),
        tipo: "interactiva",
        enunciado: (q.text ?? "").toString().trim(),
        contexto: "",
        textoPrincipal: text,
        opciones: shuffledBank.map(b => b.label),
        pregunta: (opts.question ?? "").toString().trim() || undefined,
        palabrasClave: shuffledBank.map(b => ({ id: b.id, texto: b.label })),
        respuestaCorrecta: q.answer,
        __meta: {
          variant: "FILL_IN_BLANKS",
          bank: shuffledBank,
          correctSequenceIds,
          numBlanks: nBlanks,
          seedKey,
          labelToId: Object.fromEntries(shuffledBank.map(b => [b.label, b.id])),
        },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } as any;
    }

    // --- ORDERING / ELIMINATION ----------------------------------------------
    const items = (Array.isArray(opts.items) ? opts.items : []).map((it, i) => ({
      // si viene id lo respetamos; si no, ID opaco sin texto
      id: String(it?.id ?? makeStableId([q.id, "it", i])),
      label: (it?.label ?? `Item ${i + 1}`).toString(),
      icon: (it?.icon ?? "FaBolt") as string,
      originalIndex: i,
    }));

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
      opciones: shuffledItems,
      respuestaCorrecta: q.answer,
      __meta: {
        variant,
        seedKey,
        originalItems: items,
        labelToId: Object.fromEntries(items.map(b => [b.label, b.id])),
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any;
  }

  // === CASE_STUDY ============================================================
  const opts = (q.options ?? {}) as CaseStudyOptions;
  const choices = Array.isArray(opts.choices) ? opts.choices : [];

  const shuffledChoices = seededShuffle(
    choices.map((t, i) => ({ id: makeStableId([q.id, "case", i]), text: t })),
    seedKey
  );

  return {
    id: String(q.id),
    tipo: "caso",
    contexto: opts.context ?? "",
    pregunta: opts.question ?? q.text,
    contextoAmpliado: opts.contextExtended,
    opciones: shuffledChoices.map(o => o.text),
    respuestaCorrecta: q.answer,
    __meta: {
      options: shuffledChoices, // [{id,text}]
      seedKey,
      textToId: Object.fromEntries(shuffledChoices.map(o => [o.text, o.id])),
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any;
}
