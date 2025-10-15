// src/components/Ui/iconPools.ts
import type { IconName } from "./IconRegistry";

/** Pool neutro para Administración/Negocio */
export const SAFE_BUSINESS_POOL: IconName[] = [
  "FaTruck","FaShoppingCart","FaBoxOpen","FaFileInvoiceDollar","FaLandmark","FaExchangeAlt",
  "FaSearch","FaBullseye","FaChess","FaChartLine","FaEye","FaHandPointRight",
  "FaList","FaBook","FaIndustry","FaStickyNote","FaReceipt","MdPrecisionManufacturing",
  "FaPaperPlane",
];

/** Pool tech (opcional) */
export const SAFE_TECH_POOL: IconName[] = [
  "FaReact","FaVuejs","FaAngular","FaJsSquare","FaHtml5","FaCss3Alt","FaPython","FaNodeJs",
];

/** Placeholder → forzar selección desde pool */
export const PLACEHOLDER_ICONS: IconName[] = ["FaBolt", "FaQuestion"];
export function isPlaceholder(name?: string): boolean {
  if (!name) return true;
  return PLACEHOLDER_ICONS.includes(name as IconName);
}

/* ---------------- PRNG determinístico (seed string) ---------------- */
function hashSeed(str: string) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^= h >>> 16) >>> 0;
  };
}
function rngFrom(key: string) {
  const seed = hashSeed(key)();
  let t = seed;
  return () => {
    t += 0x6D2B79F5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/** Selección 1 a 1 (se mantiene por compatibilidad) */
export function pickIcon(seedKey: string, pool: IconName[] = SAFE_BUSINESS_POOL): IconName {
  if (!pool.length) return "FaQuestion";
  const rnd = rngFrom(seedKey)();
  const idx = Math.floor(rnd * pool.length);
  return pool[idx] ?? "FaQuestion";
}

/** Baraja determinística del pool según `seedKey`. */
export function shuffledPool(seedKey: string, pool: IconName[]): IconName[] {
  const rnd = rngFrom(seedKey);
  const arr = [...pool];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Devuelve `count` iconos únicos del pool (determinísticos), evitando `avoid`. */
export function deterministicUniqueIcons(
  seedKey: string,
  count: number,
  pool: IconName[] = SAFE_BUSINESS_POOL,
  avoid: Set<IconName> = new Set()
): IconName[] {
  const baraja = shuffledPool(seedKey, pool);
  const out: IconName[] = [];
  for (const ic of baraja) {
    if (!avoid.has(ic)) {
      out.push(ic);
      if (out.length === count) break;
    }
  }
  while (out.length < count) out.push("FaQuestion");
  return out;
}

/** 🔑 Seed enriquecido: garantiza variación entre preguntas */
export function buildSeedKey(args: {
  questionId?: string | number;
  enunciado?: string;
  contexto?: string;
  opcionesIds?: string[];
  opcionesLabels?: string[];
}): string {
  const parts = [
    args.questionId ?? "",
    args.enunciado ?? "",
    args.contexto ?? "",
    (args.opcionesIds ?? []).join("|"),
    (args.opcionesLabels ?? []).join("|"),
  ];
  return parts.join("::");
}
