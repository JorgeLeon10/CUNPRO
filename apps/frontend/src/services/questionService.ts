import api from "./api";
import type { Question } from "../types";

export const getQuestionsByProgram = async (
  programId: string,
): Promise<Question[]> => {
  const response = await api.get(`/programs/${programId}/questions`);
  return response.data;
};
