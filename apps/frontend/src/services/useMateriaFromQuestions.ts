// apps/frontend/src/services/useMateriaFromQuestions.ts
import { useEffect, useState } from "react";
import { apiGetBlocks, apiGetQuestions as apiGetQuestionsByBlock } from "./questionService";
import { mapQuestionBE } from "./mappers";
import {
  getMateriaConfig,
  type MateriaConfig,
  type RachaConfig,
  type PreguntaConfig,
} from "./semestres.config";
import type { QuestionsByBlockBE } from "@/types/backend";

const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

/**
 * Hook para obtener la configuración completa de una materia.
 * - MOCK: subjectIdentifier debe ser string (código)
 * - BACKEND: subjectIdentifier debe ser number (id numérico)
 */
export function useMateriaFromQuestions(subjectIdentifier?: number | string) {
  const [materia, setMateria] = useState<MateriaConfig | null>(null);
  const [estado, setEstado] = useState<"cargando" | "ok" | "error">("cargando");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!subjectIdentifier) {
      setEstado("error");
      setError("ID de materia no proporcionado.");
      return;
    }

    let isCancelled = false;

    const fetchMateria = async () => {
      try {
        setEstado("cargando");

        // ===== MODO MOCK =====
        if (USE_MOCK) {
          if (typeof subjectIdentifier !== "string") {
            throw new Error(
              "En modo MOCK, se espera un ID de tipo string (código de materia)."
            );
          }
          const mockMateria = getMateriaConfig(subjectIdentifier);
          if (!mockMateria) {
            throw new Error(
              `Materia mock con código "${subjectIdentifier}" no encontrada.`
            );
          }
          if (!isCancelled) {
            setMateria(mockMateria);
            setEstado("ok");
          }
          return;
        }

        // ===== MODO BACKEND =====
        if (typeof subjectIdentifier !== "number") {
          throw new Error(
            "Para conectar al backend, el ID de la materia debe ser numérico."
          );
        }

        const subjectId = subjectIdentifier;

        // 1) bloques
        const blocks = await apiGetBlocks(subjectId);
        if (!blocks || blocks.length === 0) {
          throw new Error("Esta materia no tiene rachas de preguntas disponibles.");
        }

        // 2) preguntas por bloque (en paralelo) + tipado explícito
        const results = (await Promise.all(
          blocks.map((block) => apiGetQuestionsByBlock(subjectId, block))
        )) as unknown as QuestionsByBlockBE[];
        

        if (isCancelled) return;

        // 3) ordena por block por si el backend no los devuelve ordenados
        results.sort((a, b) => a.block - b.block);

        // 4) arma rachas y toma metadatos del primero
        const first = results[0];
        const rachas: RachaConfig[] = results.map((payload) => {
          const preguntas: PreguntaConfig[] = payload.items.map(mapQuestionBE);
          return {
            id: `block-${payload.block}`,
            nombre: `Racha ${payload.block}`,
            preguntas,
          };
        });

        const materiaFinal: MateriaConfig = {
          id: String(first.subject.id),
          nombre: first.subject.name,
          creditos: first.subject.credits as 2 | 3,
          rachas,
        };

        setMateria(materiaFinal);
        setEstado("ok");
      } catch (e: unknown) {
        if (!isCancelled) {
          const msg =
            e instanceof Error
              ? e.message
              : "Ocurrió un error inesperado al cargar la materia.";
          setError(msg);
          setEstado("error");
        }
      }
    };

    fetchMateria();

    return () => {
      isCancelled = true;
    };
  }, [subjectIdentifier]);

  return { materia, estado, error };
}
