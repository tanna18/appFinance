// Routes/ProtectedRoutes.jsx
import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
import { ROUTES } from "../utils/routes";

const PublicRoute = () => {
  const { isAuthenticated } = useSelector((state) => state.auth);

  // Если пользователь авторизован, перенаправляем на главную страницу
  return isAuthenticated ? <Navigate to={ROUTES.HOME} replace /> : <Outlet />;
};

export { PublicRoute };