// src/components/Ui/icon-pools.ts
import type { IconName } from "./IconRegistry";

export function hashStr(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h << 5) - h + s.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

export const POOLS: Record<string, IconName[]> = {
  INTERACTIVE: ["FaHandPointRight", "FaBolt", "FaList", "FaExchangeAlt", "FaChess", "FaChartLine"],
  MULTIPLE_CHOICE: ["FaQuestion", "FaBullseye", "FaEye", "FaHeart", "FaAd", "FaShareAlt"],
  CASE_STUDY: ["FaBook", "FaStickyNote", "FaFileInvoiceDollar", "FaIndustry", "FaLandmark", "FaSearch"],
};

export function pickIconNameForQuestion(params: {
  questionId?: number;
  type: keyof typeof POOLS;
  text?: string;
  fallback?: IconName;
}): IconName {
  const pool = POOLS[params.type] ?? ["FaQuestion"];
  const key = String(params.questionId ?? params.text ?? "fallback");
  const idx = hashStr(key) % pool.length;
  return (pool[idx] as IconName) ?? (params.fallback ?? "FaQuestion");
}
