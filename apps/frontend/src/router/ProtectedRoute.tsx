import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/useAuth";
import type { User } from "@/types/User";

type UserRole = User["role"];

interface Props {
  children: React.ReactElement;
  roles?: UserRole[];
}

export default function ProtectedRoute({ children, roles }: Props) {
  const { isAuthenticated, user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen w-screen bg-[#0B0B2E]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-blue-500" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Lock de examen (opcional)
  const attempt = sessionStorage.getItem("EXAM_ATTEMPT_ID");
  if (user?.role === "STUDENT" && attempt) {
    const must = `/exam/${attempt}`;
    if (!location.pathname.startsWith(must)) return <Navigate to={must} replace />;
  }

  if (roles && user?.role && !roles.includes(user.role)) {
    const redirectTo = user.role === "ADMIN" ? "/admin/dashboard" : "/dashboard";
    return <Navigate to={redirectTo} replace />;
  }

  return children;
}
