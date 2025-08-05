import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3000", // ajusta si usas otro puerto
});

export default api;
