import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { hasAuthSession, getRole } from "@/services/session";
import { useAuth } from "@/context/useAuth";

type Props = { children: React.ReactNode };

export default function AnonymousOnly({ children }: Props) {
  const { isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <></>;

  if (hasAuthSession()) {
    const role = getRole();
    const to = role === "ADMIN" ? "/admin/dashboard" : "/dashboard";
    return <Navigate to={to} state={{ from: location }} replace />;
  }

  return <>{children}</>;
}
