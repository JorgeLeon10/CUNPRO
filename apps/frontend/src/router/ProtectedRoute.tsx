// src/router/ProtectedRoute.tsx
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import type { User } from '../types/User'; // Importa el tipo User aquí también

type UserRole = User['role']; // Deriva el tipo de rol desde el tipo User

interface ProtectedRouteProps {
  children: React.ReactElement;
  roles?: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, roles }) => {
  // Ahora estas propiedades existen y están correctamente tipadas
  const { isAuthenticated, user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <div>Verificando sesión...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // La lógica de roles ahora funciona sin errores de tipo
  if (roles && user?.role && !roles.includes(user.role)) {
    const redirectTo = user.role === 'ADMIN' ? '/admin/dashboard' : '/dashboard';
    return <Navigate to={redirectTo} replace />;
  }

  return children;
};