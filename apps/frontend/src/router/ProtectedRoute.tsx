// src/router/ProtectedRoute.tsx
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import type { User } from '../types/User';

type UserRole = User['role'];

interface ProtectedRouteProps {
  children: React.ReactElement;
  roles?: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, roles }) => {
  const { isAuthenticated, user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <div>Verificando sesión...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 🔒 MODO EXAMEN: si hay intento activo y el usuario es STUDENT,
  // fuerza a permanecer en /exam/:id
  const activeAttempt = sessionStorage.getItem("EXAM_ATTEMPT_ID");
  if (user?.role === 'STUDENT' && activeAttempt) {
    const mustBePath = `/exam/${activeAttempt}`;
    if (!location.pathname.startsWith(mustBePath)) {
      return <Navigate to={mustBePath} replace />;
    }
  }

  // Roles/autorización
  if (roles && user?.role && !roles.includes(user.role)) {
    const redirectTo = user.role === 'ADMIN' ? '/admin/dashboard' : '/dashboard';
    return <Navigate to={redirectTo} replace />;
  }

  return children;
};
