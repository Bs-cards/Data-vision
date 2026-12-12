import { Navigate, Outlet } from "react-router-dom";

import { useAuth } from "../hooks/AuthContext";
import { Loading } from "./StatusMessage";

export function ProtectedRoute() {
  const { user, loading } = useAuth();
  if (loading) return <Loading text="Verificando sesión…" />;
  if (!user) return <Navigate to="/login" replace />;
  return <Outlet />;
}
