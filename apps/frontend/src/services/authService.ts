// src/services/authService.ts
import api from "./api";
import type { User } from "../types/User";

export const loginUser = (email: string, password: string) =>
  api.post<{ message: string; user: User }>("/auth/login", { email, password });

export const getUserProfile = (email: string) =>
  api.get<User>("/users/profile", { params: { email } });
