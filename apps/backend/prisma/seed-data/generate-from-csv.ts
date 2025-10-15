/* apps/backend/prisma/seed-data/generate-from-csv.ts */
import * as fs from "node:fs";
import * as path from "node:path";
import { parse } from "csv-parse/sync";

/* ---------- Rutas ---------- */
const CSV_FILE = path.resolve(__dirname, "./data/questions.csv");
const OUT_FILE = path.resolve(__dirname, "./questions.data.ts");
fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });

/* =========================================================
   =============== Utils de codificación ====================
   ========================================================= */

// Mapa de bytes especiales de Windows-1252
const CP1252_MAP: Record<number, string> = {
  0x80:"€",0x82:"‚",0x83:"ƒ",0x84:"„",0x85:"…",0x86:"†",0x87:"‡",0x88:"ˆ",0x89:"‰",
  0x8A:"Š",0x8B:"‹",0x8C:"Œ",0x8E:"Ž",0x91:"‘",0x92:"’",0x93:"“",0x94:"”",0x95:"•",
  0x96:"–",0x97:"—",0x98:"˜",0x99:"™",0x9A:"š",0x9B:"›",0x9C:"œ",0x9E:"ž",0x9F:"Ÿ"
};

// Decodifica un Buffer como Windows-1252 (respeta 0x80..0x9F)
function decodeWin1252(buf: Buffer) {
  let out = "";
  for (const b of buf) {
    if (b < 0x80 || b >= 0xA0) out += String.fromCharCode(b);
    else out += CP1252_MAP[b] ?? String.fromCharCode(b);
  }
  return out;
}

/** Heurística: elige UTF-8 o CP1252 según “menor mojibake” */
function readCsvSmart(file: string) {
  const buf = fs.readFileSync(file);
  const utf8 = buf.toString("utf8");
  const win  = decodeWin1252(buf);
  const score = (s: string) =>
    ((s.match(/\uFFFD/g) || []).length) + ((s.match(/[ÃÂ]/g) || []).length);
  return score(utf8) <= score(win) ? utf8 : win;
}

/* =========================================================
   ==================== Utils generales ====================
   ========================================================= */

type Row = Record<string, any>;

const val = (x?: unknown) => (x ?? "").toString().trim();
const looksMoji = (s: string) => /[ÃÂ]/.test(s);
const take = (s: string, n = 160) => (s && s.length > n ? s.slice(0, n) : (s ?? ""));

// Hash simple (djb2 xor) → hex corto estable
const hashStr = (s: string) => {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h) ^ s.charCodeAt(i);
  return (h >>> 0).toString(16).slice(0, 6);
};

// base no vacía y uniq estable a partir del payload
const safe = (s?: string) => (s ?? "").trim();
const baseText = (...cands: (string | undefined)[]) =>
  safe(cands.find((x) => safe(x)) || "Pregunta sin título");
const uniqText = (base: string, payload: unknown) =>
  `${take(base)} • ${hashStr(JSON.stringify(payload))}`;

/** PRNG determinístico y barajar */
function xorshift32(seed: number) {
  let x = seed || 123456789;
  return () => {
    x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
    return ((x >>> 0) % 1_000_000) / 1_000_000;
  };
}
function detShuffle<T>(arr: T[], seedStr: string) {
  const seedNum = parseInt(hashStr(seedStr), 16) || 1;
  const rnd = xorshift32(seedNum);
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Normaliza tipografía “inteligente” y espacios duros */
function normalizeTypography(s?: string) {
  return (s ?? "")
    .replace(/\u201C|\u201D/g, '"')  // “ ”
    .replace(/\u2018|\u2019/g, "'")  // ‘ ’
    .replace(/\u00A0/g, " ")         // NBSP → espacio normal
    .normalize("NFC");
}

/** Intenta reparar mojibake dentro de celdas sueltas y escapa para template literals */
function esc(s?: string) {
  let v = normalizeTypography(s ?? "");
  if (looksMoji(v)) v = Buffer.from(v, "latin1").toString("utf8");
  v = normalizeTypography(v);
  return v.replace(/\\/g, "\\\\").replace(/`/g, "\\`");
}

/** Normaliza variantes a __BLANK__ para FILL_IN_BLANKS */
function normalizeBlanks(s?: string) {
  let v = esc(s ?? "");
  v = v.replace(/__\s*BLANK\s*__/gi, "__BLANK__");
  v = v.replace(/_BLANK_/gi, "__BLANK__");
  v = v.replace(/\bBLANK\b/gi, "__BLANK__");
  return v;
}
 
function getField(row: Row, ...names: string[]) {
  const keys = Object.keys(row);
  const norm = (s: string) => s.toLowerCase().replace(/\s|_/g, "");
  for (const n of names) {
    const k = keys.find((k) => norm(k) === norm(n));
    if (k && row[k] != null) return row[k];
  }
  for (const n of names) {
    const k = keys.find((k) => norm(k).includes(norm(n)));
    if (k && row[k] != null) return row[k];
  }
  return undefined;
}

/* ======= CSV parser tolerante (coma y fallback a ';' y comillas rotas) ======= */
function tryParse(raw: string, opts: any) { return parse(raw, opts) as Row[]; }
function parseCsv(raw: string): Row[] {
  const base = { columns:true, skip_empty_lines:true, trim:true, relax_column_count:true, bom:true, relax_quotes:true, relax:true };
  try { return tryParse(raw, { ...base }); } catch {}
  try { return tryParse(raw, { ...base, delimiter: ";" }); } catch {}
  const fixed = raw.replace(/"([^"\n\r]*)(?=[,\n\r;])/g, (m) => m.replace(/"/g, '""'));
  return tryParse(fixed, { ...base });
}

function splitChoices(s?: string) {
  return esc(s)
    .split("|")
    .map((x) => x.trim())
    .filter(Boolean);
}

/* =========================================================
   ============== Parsers de CHOICES / VARIANTES ===========
   ========================================================= */

/** ORDERING/ELIMINATION: "items:(id:label),(id2:label2)" o "Label1 | Label2" */
function parseItems(choicesCell?: string) {
  const s = val(choicesCell);
  if (!s)
    return {
      items: [] as { id: string; label: string; icon: string }[],
      defaultAns: [] as string[],
    };

  const m = s.match(/items\s*:\s*(.*)$/i);
  if (m) {
    const pairs = [...m[1].matchAll(/\(\s*([^:()]+)\s*:\s*([^()]+?)\s*\)/g)];
    const items = pairs.map(([, id, label]) => ({
      id: esc(id.trim()),
      label: esc(label.trim()),
      icon: "FaBolt",
    }));
    return { items, defaultAns: items.map((i) => i.id) };
  }

  const labels = splitChoices(s);
  const items = labels.map((label, i) => ({
    id: `n${i + 1}`,
    label,
    icon: "FaBolt",
  }));
  return { items, defaultAns: items.map((i) => i.id) };
}

/** FILL_IN_BLANKS: igual que parseItems pero sin icon */
function parseFillChoices(choicesCell?: string) {
  const s = val(choicesCell);
  if (!s) return { choices: [] as { id: string; label: string }[] };

  const m = s.match(/choices\s*:\s*(.*)$/i);
  const src = m ? m[1] : s;

  const pairs = [...src.matchAll(/\(\s*([^:()]+)\s*:\s*([^()]+?)\s*\)/g)];
  if (pairs.length) {
    const choices = pairs.map(([, id, label]) => ({
      id: esc(id.trim()),
      label: esc(label.trim()),
    }));
    return { choices };
  }

  const labels = splitChoices(src);
  const choices = labels.map((label, i) => ({ id: `n${i + 1}`, label }));
  return { choices };
}

function parseAnswerIds(answerCell?: string): string[] | undefined {
  const s = esc(answerCell);
  if (!s) return undefined;
  if (s.startsWith("[") && s.endsWith("]")) {
    try { return JSON.parse(s.replace(/'/g, '"')); } catch { return undefined; }
  }
  if (s.includes(",")) return s.split(",").map((t) => t.trim()).filter(Boolean);
  return [s];
}
function parseSingleId(answerCell?: string): string | undefined {
  const list = parseAnswerIds(answerCell);
  return list && list.length ? list[0] : undefined;
}

/* =========================================================
   =================== Leer y agrupar CSV ==================
   ========================================================= */

const raw = readCsvSmart(CSV_FILE);
const rows = parseCsv(raw);

const bySubject: Record<string, Row[]> = {};
for (const r of rows) {
  const subject = esc(getField(r, "subject", "Subject", "code", "Code", "subjectCode"));
  if (!subject) continue;
  (bySubject[subject] ||= []).push(r);
}

/* =========================================================
   ============== Plantilla del archivo generado ===========
   ========================================================= */

let body = `import { Prisma, QuestionType } from "@prisma/client";

export type QuestionSeedData =
  Omit<Prisma.QuestionCreateManyInput, "subjectId" | "answer" | "options"> & {
    answer: Prisma.InputJsonValue;
    options?: Prisma.InputJsonValue;
  };

type MCQSeed = {
  a?: string; b?: string; c?: string; d?: string; correct?: string;
  context?: string; question?: string;
};

const mcq = (text: string, block: number, opts: MCQSeed): QuestionSeedData => {
  const norm = (s?: string) => (s ?? "").trim().toLowerCase();
  const choicesNorm = [opts.a, opts.b, opts.c, opts.d].map(norm);
  const correctIdx = choicesNorm.indexOf(norm(opts.correct));
  const correctKey = correctIdx >= 0 ? (["a","b","c","d"][correctIdx] as "a"|"b"|"c"|"d") : undefined;

  return {
    text,
    type: QuestionType.MULTIPLE_CHOICE,
    block,
    options: {
      context: opts.context ?? "",
      question: opts.question ?? "",
      a: opts.a ?? "",
      b: opts.b ?? "",
      c: opts.c ?? "",
      d: opts.d ?? "",
      correctKey,
      title: opts.question || opts.context || "Pregunta", // visible en UI
      uid: "", // lo rellenamos desde el generador
    } as Prisma.InputJsonValue,
    answer: (opts.correct ?? "") as Prisma.InputJsonValue,
  };
};

type InteractiveItemSeed = { id: string; label: string; icon: string };

const interactiveOrdering = (
  text: string,
  block: number,
  items: InteractiveItemSeed[],
  instruction = "Ordena los elementos",
  ans?: string[],
  questionText = ""
): QuestionSeedData => ({
  text,
  type: QuestionType.INTERACTIVE,
  block,
  options: {
    variant: "ORDERING",
    instruction,
    question: questionText,
    items,
    title: questionText || instruction || "Actividad", // visible en UI
    uid: "",
  } as Prisma.InputJsonValue,
  answer: (ans && ans.length ? ans : items.map((i) => i.id)) as Prisma.InputJsonValue,
});

const interactiveElimination = (
  text: string,
  block: number,
  items: InteractiveItemSeed[],
  correctId: string,
  instruction = "Elimina todas las opciones incorrectas y deja la correcta",
  questionText = ""
): QuestionSeedData => ({
  text,
  type: QuestionType.INTERACTIVE,
  block,
  options: {
    variant: "ELIMINATION",
    instruction,
    question: questionText,
    items,
    title: questionText || instruction || "Actividad",
    uid: "",
  } as Prisma.InputJsonValue,
  answer: correctId as Prisma.InputJsonValue,
});

type FillChoice = { id: string; label: string };

const interactiveFillBlanks = (
  text: string,
  block: number,
  textWithBlanks: string,
  choices: FillChoice[],
  answerIds: string[],
  questionText = ""
): QuestionSeedData => ({
  text,
  type: QuestionType.INTERACTIVE,
  block,
  options: {
    variant: "FILL_IN_BLANKS",
    text: textWithBlanks,
    question: questionText,
    choices,
    title: questionText || "Completa los espacios",
    uid: "",
  } as Prisma.InputJsonValue,
  answer: answerIds as Prisma.InputJsonValue,
});

type CaseStudySeed = {
  context: string; contextExtended?: string; question: string; choices?: string[]; answer: string;
};

const caseStudy = (text: string, block: number, opts: CaseStudySeed): QuestionSeedData => ({
  text, type: QuestionType.CASE_STUDY, block,
  options: {
    context: opts.context,
    contextExtended: opts.contextExtended ?? "",
    question: opts.question,
    choices: opts.choices ?? [],
    title: opts.question || "Estudio de caso",
    uid: "",
  } as Prisma.InputJsonValue,
  answer: opts.answer as Prisma.InputJsonValue,
});

export const questionsBySubjectCode: Record<string, QuestionSeedData[]> = {
`;

/* ============ Construir por materia ============ */
for (const [subject, list] of Object.entries(bySubject)) {
  body += `  "${subject}": [\n`;

  for (const r of list) {
    const typeRaw = val(getField(r, "type", "Type")).toUpperCase();

    // Campos comunes
    const textCell = esc(getField(r, "Text", "text")); // podría venir vacío
    const context = esc(getField(r, "Context", "context"));
    const contextExt = esc(
      getField(
        r,
        "ContextExtended","contextExtended",
        "ContextoExtendido","ContextoAmpliado",
        "Context Extended","Context_2","Context2"
      )
    );
    const questionRaw = esc(getField(r, "Question", "question"));
    const question = questionRaw;
    const choicesCell = esc(getField(r, "choices", "Choices"));
    const answerCell = esc(getField(r, "answer", "Answer"));
    const block = Number(val(getField(r, "block", "Block", "blo", "Blo"))) || 1;

    if (typeRaw === "MULTIPLE_CHOICE") {
      const parts = choicesCell.split("|").map((s) => s.trim()).filter(Boolean);
      const pref = (p: string) =>
        parts.find((x) => x.toLowerCase().startsWith(p))?.split(")").slice(1).join(")").trim() ?? "";
      let a = pref("a)"), b = pref("b)"), c = pref("c)"), d = pref("d)");
      if (![a, b, c, d].some(Boolean))
        [a, b, c, d] = [parts[0] ?? "", parts[1] ?? "", parts[2] ?? "", parts[3] ?? ""];

      // ===== Baraja determinística de A/B/C/D =====
      const seedStr = `${subject}|${block}|${question}|${context}|${a}|${b}|${c}|${d}|${answerCell}`;
      const shuffled = detShuffle(
        [
          { key: "a", val: a },
          { key: "b", val: b },
          { key: "c", val: c },
          { key: "d", val: d },
        ],
        seedStr
      );
      a = shuffled[0]?.val ?? a;
      b = shuffled[1]?.val ?? b;
      c = shuffled[2]?.val ?? c;
      d = shuffled[3]?.val ?? d;
      // ============================================

      const base = baseText(textCell, question, context);
      const payload = { kind:"MCQ", block, a, b, c, d, correct: answerCell };
      const uid = hashStr(JSON.stringify(payload));
      const textFinal = `${take(base)} • ${uid}`;

      body += `    (() => { const q = mcq(\`${textFinal}\`, ${block}, { question: \`${question}\`, context: \`${context}\`, a: \`${esc(a)}\`, b: \`${esc(b)}\`, c: \`${esc(c)}\`, d: \`${esc(d)}\`, correct: \`${esc(answerCell)}\` }); (q.options as any).title = \`${base}\`; (q.options as any).uid = "${uid}"; return q; })(),\n`;

    } else if (["INTERACTIVE", "ORDERING", "INTERACTIVE_ORDERING"].includes(typeRaw)) {
      const { items, defaultAns } = parseItems(choicesCell);
      let ans = parseAnswerIds(answerCell);
      const valid = new Set(items.map((i) => i.id));
      if (!ans || !ans.length || !ans.every((id) => valid.has(id))) ans = defaultAns;

      const itemsTs = items
        .map((it) => `{ id: "${esc(it.id)}", label: "${esc(it.label)}", icon: "${it.icon}" }`)
        .join(", ");
      const instr = context || "Ordena los elementos";

      const base = baseText(textCell, question, instr, items.map(i=>i.label).join(" · "));
      const payload = { kind:"ORDERING", block, items, ans };
      const uid = hashStr(JSON.stringify(payload));
      const textFinal = `${take(base)} • ${uid}`;

      body += `    (() => { const q = interactiveOrdering(\`${textFinal}\`, ${block}, [ ${itemsTs} ], \`${esc(instr)}\`, [${(ans ?? []).map((a) => `"${esc(a)}"`).join(",")}], \`${question}\`); (q.options as any).title = \`${base}\`; (q.options as any).uid = "${uid}"; return q; })(),\n`;

    } else if (["ELIMINATION", "INTERACTIVE_ELIMINATION"].includes(typeRaw)) {
        const { items } = parseItems(choicesCell);
        const itemsTs = items
          .map((it) => `{ id: "${esc(it.id)}", label: "${esc(it.label)}", icon: "${it.icon}" }`)
          .join(", ");

        let correctId = parseSingleId(answerCell) ?? (items[0]?.id ?? "");
        if (!items.find((i) => i.id === correctId)) correctId = items[0]?.id ?? "";

        // ✅ Para ELIMINATION:
        // - instruction = columna Question (la instrucción “Elimina todas…”)
        // - questionText = columna Context (el escenario “En un taller…”)
        const instructionFromCsv = question || "Elimina todas las opciones incorrectas y deja la correcta";
        const questionTextFromCsv = context;

        const base = baseText(textCell, instructionFromCsv, questionTextFromCsv, items.map(i => i.label).join(" · "));
        const payload = { kind: "ELIMINATION", block, items, correctId };
        const uid = hashStr(JSON.stringify(payload));
        const textFinal = `${take(base)} • ${uid}`;

        body += `    (() => { const q = interactiveElimination(\`${textFinal}\`, ${block}, [ ${itemsTs} ], "${esc(correctId)}", \`${esc(instructionFromCsv)}\`, \`${questionTextFromCsv}\`);
          (q.options as any).title = \`${base}\`;
          (q.options as any).uid = "${uid}";
          (q.options as any).context = \`${context}\`;
          return q; })(),\n`;

    } else if (["FILL_IN_BLANKS","FILLINBLANKS","FILL","FILL_BLANKS"].includes(typeRaw)) {
      const { choices } = parseFillChoices(choicesCell);
      const choiceTs = choices.map((c) => `{ id: "${esc(c.id)}", label: "${esc(c.label)}" }`).join(", ");

      let blanks = normalizeBlanks(questionRaw || "");
      const blanksCount = (blanks.match(/__BLANK__/g) || []).length;

      let answerIds = parseAnswerIds(answerCell) ?? [];
      const valid = new Set(choices.map((c) => c.id));
      answerIds = answerIds.filter((id) => valid.has(id));
      if (answerIds.length !== blanksCount) {
        if (answerIds.length > blanksCount) {
          answerIds = answerIds.slice(0, blanksCount);
        } else {
          const toAdd = choices.map((c) => c.id)
            .filter((id) => !answerIds.includes(id))
            .slice(0, Math.max(0, blanksCount - answerIds.length));
          answerIds = [...answerIds, ...toAdd];
        }
      }

      const base = baseText(textCell, blanks, question);
      const payload = { kind:"FILL_IN_BLANKS", block, blanks, choices, answerIds };
      const uid = hashStr(JSON.stringify(payload));
      const textFinal = `${take(base)} • ${uid}`;

      body += `    (() => { const q = interactiveFillBlanks(\`${textFinal}\`, ${block}, \`${blanks}\`, [ ${choiceTs} ], [${answerIds.map((a) => `"${esc(a)}"`).join(",")}], \`${question}\`);
        (q.options as any).title = \`${base}\`;
        (q.options as any).uid = "${uid}";
        (q.options as any).context = \`${context}\`; 
        return q; })(),\n`;

    } else {
      // CASE_STUDY
      const chTs = splitChoices(choicesCell).map((c) => `\`${esc(c)}\``).join(", ");

      const base = baseText(textCell, question, context);
      const payload = { kind:"CASE_STUDY", block, question, context };
      const uid = hashStr(JSON.stringify(payload));
      const textFinal = `${take(base)} • ${uid}`;

      body += `    (() => { const q = caseStudy(\`${textFinal}\`, ${block}, {
        context: \`${context}\`,
        contextExtended: \`${contextExt}\`,
        question: \`${question}\`,
        choices: [${chTs}],
        answer: \`${esc(answerCell)}\`
      }); (q.options as any).title = \`${base}\`; (q.options as any).uid = "${uid}"; return q; })(),\n`;
    }
  }

  body += `  ],\n`;
}

body += `};
`;

fs.writeFileSync(OUT_FILE, body, "utf8");
console.log("✔ CSV leído:", CSV_FILE);
console.log("✔ Generado:", OUT_FILE);
