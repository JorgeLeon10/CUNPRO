import api from "./api";

export const getSchools = async () => {
  const response = await api.get("/schools");
  return response.data;
};
