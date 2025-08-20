// apps/frontend/src/services/dashboardService.ts
import api from './api';
import type { User } from '../types/User';
import type { Subject } from '../types/entities';


// Podemos definir una forma básica para los datos que esperamos del backend.
// Puedes mejorar estos tipos más adelante.


type DashboardData = {
  user: User;
  subjects: Subject[];
};

/**
 * Obtiene los datos del dashboard (usuario y sus materias) desde el backend.
 */
export const getDashboardData = (email: string) => {
  return api.get<DashboardData>('/dashboard', {
    params: { email },
  });
};