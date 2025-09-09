// src/types/credits.ts
import type { Materia } from "@/types/academico";

export type Subject = { code: string; credits: number };

export function sumCredits(
  subjectCodes: string[],
  subjects: Subject[],
): number {
  const dict = new Map(subjects.map((s) => [s.code, s.credits]));
  return subjectCodes.reduce((acc, code) => acc + (dict.get(code) ?? 0), 0);
}

export function sumCreditsByMateriaId(ids: string[], all: Materia[]): number {
  const dict = new Map(all.map((m) => [m.id, m.creditos]));
  return ids.reduce((acc, id) => acc + (dict.get(id) ?? 0), 0);
}

export function sumCreditsBySemester(
  ids: string[],
  all: Materia[],
): Record<number, number> {
  const dict = new Map(all.map((m) => [m.id, m])); // id -> Materia
  const acc: Record<number, number> = {};
  for (const id of ids) {
    const m = dict.get(id);
    if (!m) continue;
    acc[m.semestre] = (acc[m.semestre] ?? 0) + m.creditos;
  }
  return acc;
}
