import api from "./api";
import type { User } from "@/types/User";

/** Respuesta flexible del login */
export interface LoginResponse {
  message?: string;
  user?: User;
  profile?: User;
  access_token?: string;
  token?: string;
  accessToken?: string;
  jwt?: string;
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

export function loginUser(email: string, password: string): Promise<{ data: LoginResponse }> {
  return api.post<LoginResponse>("/auth/login", { email, password });
}

export function getUserProfile(email: string): Promise<{ data: User }> {
  return api.get<User>("/users/profile", { params: { email } });
}
