import api from "./api";

export interface Program {
  id: string;
  name: string;
}

export const getProgramsBySchool = async (
  schoolId: string,
): Promise<Program[]> => {
  const response = await api.get<Program[]>(`/schools/${schoolId}/programs`);
  return response.data;
};
