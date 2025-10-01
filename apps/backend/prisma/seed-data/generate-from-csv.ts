/* apps/backend/prisma/seed-data/generate-from-csv.ts */
import * as fs from "node:fs";
import * as path from "node:path";
import { parse } from "csv-parse/sync";

/* ---------- Rutas ---------- */
const CSV_FILE = path.resolve(__dirname, "./data/questions.csv");
const OUT_FILE = path.resolve(__dirname, "./questions.data.ts");
fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });

/* ---------- Utils ---------- */
type Row = Record<string, any>;
const val = (x?: unknown) => (x ?? "").toString().trim();
const esc = (s?: string) => (s ?? "").replace(/\\/g, "\\\\").replace(/`/g, "\\`");

const looksMoji = (s: string) => /[ÃÂ]/.test(s);
const fixMoji = (s?: string) => {
  const v = (s ?? "");
  return looksMoji(v) ? Buffer.from(v, "latin1").toString("utf8") : v;
};

/** Normaliza cualquier variante a __BLANK__ para FILL_IN_BLANKS */
const normalizeBlanks = (s?: string) => {
  let v = (s ?? "");
  // __ BLANK __  -> __BLANK__
  v = v.replace(/__\s*BLANK\s*__/gi, "__BLANK__");
  // _BLANK_      -> __BLANK__
  v = v.replace(/_BLANK_/gi, "__BLANK__");
  // BLANK (suelto)-> __BLANK__
  v = v.replace(/\bBLANK\b/gi, "__BLANK__");
  return v;
};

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

function readCsvSmart(file: string) {
  const buf = fs.readFileSync(file);
  const utf8 = buf.toString("utf8");
  const latin1 = buf.toString("latin1");
  const bad = (s: string) => (s.match(/[ÃÂ]/g) || []).length;
  return bad(utf8) <= bad(latin1) ? utf8 : latin1;
}

function parseCsv(raw: string): Row[] {
  let rows = parse(raw, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
    relax_column_count: true,
  }) as Row[];
  if (rows.length && Object.keys(rows[0]).length <= 1) {
    rows = parse(raw, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
      relax_column_count: true,
      delimiter: ";",
    }) as Row[];
  }
  return rows;
}

function splitChoices(s?: string) {
  return val(s).split("|").map((x) => x.trim()).filter(Boolean);
}

/* ---------- Parsers de CHOICES ---------- */
/** items para ORDERING/ELIMINATION: soporta "items: (id:label),(id2:label2)" o "Label1 | Label2 ..." */
function parseItems(choicesCell?: string) {
  const s = val(choicesCell);
  if (!s) return { items: [] as { id: string; label: string; icon: string }[], defaultAns: [] as string[] };

  const m = s.match(/items\s*:\s*(.*)$/i);
  if (m) {
    const pairs = [...m[1].matchAll(/\(\s*([^:()]+)\s*:\s*([^()]+?)\s*\)/g)];
    const items = pairs.map(([, id, label]) => ({
      id: fixMoji(id.trim()),
      label: fixMoji(label.trim()),
      icon: "FaBolt",
    }));
    return { items, defaultAns: items.map((i) => i.id) };
  }

  const labels = splitChoices(s).map(fixMoji);
  const items = labels.map((label, i) => ({ id: `n${i + 1}`, label, icon: "FaBolt" }));
  return { items, defaultAns: items.map((i) => i.id) };
}

/** choices para FILL_IN_BLANKS: igual que parseItems pero sin icon */
function parseFillChoices(choicesCell?: string) {
  const s = val(choicesCell);
  if (!s) return { choices: [] as { id: string; label: string }[] };

  const m = s.match(/choices\s*:\s*(.*)$/i); // soporta "choices: (...)"
  const src = m ? m[1] : s;

  const pairs = [...src.matchAll(/\(\s*([^:()]+)\s*:\s*([^()]+?)\s*\)/g)];
  if (pairs.length) {
    const choices = pairs.map(([, id, label]) => ({
      id: fixMoji(id.trim()),
      label: fixMoji(label.trim()),
    }));
    return { choices };
  }

  const labels = splitChoices(src).map(fixMoji);
  const choices = labels.map((label, i) => ({ id: `n${i + 1}`, label }));
  return { choices };
}

function parseAnswerIds(answerCell?: string): string[] | undefined {
  const s = val(answerCell);
  if (!s) return undefined;
  if (s.startsWith("[") && s.endsWith("]")) {
    try { return JSON.parse(s.replace(/'/g, '"')); } catch { return undefined; }
  }
  if (s.includes(",")) return s.split(",").map(t => t.trim()).filter(Boolean);
  return [s];
}

function parseSingleId(answerCell?: string): string | undefined {
  const list = parseAnswerIds(answerCell);
  return list && list.length ? list[0] : undefined;
}

/* ---------- Leer CSV ---------- */
const raw = readCsvSmart(CSV_FILE);
const rows = parseCsv(raw);

/* ---------- Agrupar por subject ---------- */
const bySubject: Record<string, Row[]> = {};
for (const r of rows) {
  const subject = val(getField(r, "subject", "Subject", "code", "Code", "subjectCode"));
  if (!subject) continue;
  (bySubject[subject] ||= []).push(r);
}

/* ---------- Plantilla del archivo generado ---------- */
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
  questionText = ""         // ⬅️ NUEVO
): QuestionSeedData => ({
  text,
  type: QuestionType.INTERACTIVE,
  block,
  options: {
    variant: "ORDERING",
    instruction,
    question: questionText, // ⬅️ NUEVO
    items,
  } as Prisma.InputJsonValue,
  answer: (ans && ans.length ? ans : items.map((i) => i.id)) as Prisma.InputJsonValue,
});


/* ---------- INTERACTIVE: ELIMINATION ---------- */
const interactiveElimination = (
  text: string,
  block: number,
  items: InteractiveItemSeed[],
  correctId: string,
  instruction = "Elimina todas las opciones incorrectas y deja la correcta",
  questionText = ""         // ⬅️ NUEVO
): QuestionSeedData => ({
  text,
  type: QuestionType.INTERACTIVE,
  block,
  options: {
    variant: "ELIMINATION",
    instruction,
    question: questionText, // ⬅️ NUEVO
    items,
  } as Prisma.InputJsonValue,
  answer: correctId as Prisma.InputJsonValue,
});

/* ---------- INTERACTIVE: FILL_IN_BLANKS ---------- */
type FillChoice = { id: string; label: string };

const interactiveFillBlanks = (
  text: string,
  block: number,
  textWithBlanks: string, // usa __BLANK__ para los huecos
  choices: FillChoice[],
  answerIds: string[],
  questionText = ""         // ⬅️ NUEVO
): QuestionSeedData => ({
  text,
  type: QuestionType.INTERACTIVE,
  block,
  options: {
    variant: "FILL_IN_BLANKS",
    text: textWithBlanks,
    question: questionText, // ⬅️ NUEVO
    choices,
  } as Prisma.InputJsonValue,
  answer: answerIds as Prisma.InputJsonValue,
});

type CaseStudySeed = {
  context: string; contextExtended?: string; question: string; choices?: string[]; answer: string;
};

const caseStudy = (text: string, block: number, opts: CaseStudySeed): QuestionSeedData => ({
  text, type: QuestionType.CASE_STUDY, block,
  options: { context: opts.context, contextExtended: opts.contextExtended ?? "", question: opts.question, choices: opts.choices ?? [] } as Prisma.InputJsonValue,
  answer: opts.answer as Prisma.InputJsonValue,
});

export const questionsBySubjectCode: Record<string, QuestionSeedData[]> = {
`;

/* ---------- Construir por materia ---------- */
for (const [subject, list] of Object.entries(bySubject)) {
  body += `  "${subject}": [\n`;

  for (const r of list) {
    const typeRaw = val(getField(r, "type", "Type")).toUpperCase();

    const text = esc(fixMoji(val(getField(r, "Text", "text"))));
    const context   = esc(fixMoji(val(getField(r, "Context", "context"))));
    const contextExt = esc(
      fixMoji(val(getField(
        r,
        "ContextExtended", "contextExtended",
        "ContextoExtendido", "ContextoAmpliado",
        "Context Extended", "Context_2", "Context2"
      )))
    );
    const questionRaw = fixMoji(val(getField(r, "Question", "question")));
    const question = esc(questionRaw);
    const choicesCell = fixMoji(val(getField(r, "choices", "Choices")));
    const answerCell = fixMoji(val(getField(r, "answer", "Answer")));
    const block = Number(val(getField(r, "block", "Block", "blo", "Blo"))) || 1;

    if (typeRaw === "MULTIPLE_CHOICE") {
      const parts = choicesCell.split("|").map((s) => s.trim()).filter(Boolean);
      const pref = (p: string) =>
        parts.find((x) => x.toLowerCase().startsWith(p))?.split(")").slice(1).join(")").trim() ?? "";
      let a = pref("a)"), b = pref("b)"), c = pref("c)"), d = pref("d)");
      if (![a, b, c, d].some(Boolean)) [a, b, c, d] = [parts[0] ?? "", parts[1] ?? "", parts[2] ?? "", parts[3] ?? ""];
      a = fixMoji(a); b = fixMoji(b); c = fixMoji(c); d = fixMoji(d);
      const correct = fixMoji(answerCell);

      body += `    mcq(\`${text}\`, ${block}, { question: \`${question}\`, context: \`${context}\`, a: \`${esc(a)}\`, b: \`${esc(b)}\`, c: \`${esc(c)}\`, d: \`${esc(d)}\`, correct: \`${esc(correct)}\` }),\n`;

    } else if (["INTERACTIVE", "ORDERING", "INTERACTIVE_ORDERING"].includes(typeRaw)) {
      const { items, defaultAns } = parseItems(choicesCell);
      let ans = parseAnswerIds(answerCell);
      const valid = new Set(items.map(i => i.id));
      if (!ans || !ans.length || !ans.every(id => valid.has(id))) ans = defaultAns;

      const itemsTs = items.map(it => `{ id: "${esc(it.id)}", label: "${esc(it.label)}", icon: "${it.icon}" }`).join(", ");
      const instr = context || "Ordena los elementos";
      body += `    interactiveOrdering(\`${text}\`, ${block}, [ ${itemsTs} ], \`${esc(instr)}\`, [${(ans ?? []).map(a => `"${esc(a)}"`).join(",")}], \`${question}\`),\n`;

    } else if (["ELIMINATION", "INTERACTIVE_ELIMINATION"].includes(typeRaw)) {
      const { items } = parseItems(choicesCell);
      const itemsTs = items.map(it => `{ id: "${esc(it.id)}", label: "${esc(it.label)}", icon: "${it.icon}" }`).join(", ");
      let correctId = parseSingleId(answerCell) ?? (items[0]?.id ?? "");
      if (!items.find(i => i.id === correctId)) correctId = items[0]?.id ?? "";
      const instr = context || "Elimina todas las opciones incorrectas y deja la correcta";
      body += `    interactiveElimination(\`${text}\`, ${block}, [ ${itemsTs} ], "${esc(correctId)}", \`${esc(instr)}\`, \`${question}\`),\n`;

    } else if (["FILL_IN_BLANKS", "FILLINBLANKS", "FILL", "FILL_BLANKS"].includes(typeRaw)) {
      const { choices } = parseFillChoices(choicesCell);
      const choiceTs = choices.map(c => `{ id: "${esc(c.id)}", label: "${esc(c.label)}" }`).join(", ");

      // Normalizamos los huecos a __BLANK__
      let blanks = normalizeBlanks(questionRaw || "");
      const blanksCount = (blanks.match(/__BLANK__/g) || []).length;

      // Validamos/resolvemos respuestas
      let answerIds = parseAnswerIds(answerCell) ?? [];
      const valid = new Set(choices.map(c => c.id));
      answerIds = answerIds.filter(id => valid.has(id));

      if (answerIds.length !== blanksCount) {
        if (answerIds.length > blanksCount) {
          answerIds = answerIds.slice(0, blanksCount);
        } else {
          // completar con los primeros choices restantes
          const toAdd = choices
            .map(c => c.id)
            .filter(id => !answerIds.includes(id))
            .slice(0, Math.max(0, blanksCount - answerIds.length));
          answerIds = [...answerIds, ...toAdd];
        }
      }

      body += `    interactiveFillBlanks(\`${text}\`, ${block}, \`${esc(blanks)}\`, [ ${choiceTs} ], [${answerIds.map(a => `"${esc(a)}"`).join(",")}], \`${question}\`),\n`;

    } else {
      const chTs = splitChoices(choicesCell).map(c => `\`${esc(fixMoji(c))}\``).join(", ");
      body += `    caseStudy(\`${text}\`, ${block}, {
        context: \`${context}\`,
        contextExtended: \`${contextExt}\`,
        question: \`${question}\`,
        choices: [${chTs}],
        answer: \`${esc(answerCell)}\`
      }),\n`;
    }
  }

  body += `  ],\n`;
}

body += `};
`;

fs.writeFileSync(OUT_FILE, body, "utf8");
console.log("✔ CSV leído:", CSV_FILE);
console.log("✔ Generado:", OUT_FILE);
