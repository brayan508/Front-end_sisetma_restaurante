import { Navigate, Outlet } from "react-router";

export const RequireAuth = () => {
  const user = localStorage.getItem("user");
  return user ? <Outlet /> : <Navigate to="/" replace />;
};