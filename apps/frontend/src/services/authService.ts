// apps/frontend/src/services/authService.ts
import api from "./api";
import type { User } from "@/types/User";

/**
 * Hacemos el tipo de respuesta FLEXIBLE para soportar:
 * - token en body con nombres distintos
 * - user como "user" o "profile"
 * - backends que envían un "data" anidado
 */
export interface LoginResponse {
  message?: string;
  user?: User;
  profile?: User;
  access_token?: string;
  token?: string;
  accessToken?: string;
  jwt?: string;
  // algunos backends envían otro objeto dentro de "data"
  data?: {
    user?: User;
    profile?: User;
    access_token?: string;
    token?: string;
    accessToken?: string;
    jwt?: string;
    [k: string]: unknown;
  };
  [k: string]: unknown;
}

export function loginUser(email: string, password: string) {
  // Tipamos el post para evitar el warning de "tipo no usado"
  return api.post<LoginResponse>("/auth/login", { email, password });
}

export const getUserProfile = (email: string) => {
  return api.get<User>("/users/profile", { params: { email } });
};
