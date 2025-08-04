// Routes/Routes.jsx
import React from "react";
import { Routes, Route } from "react-router-dom";
import Home from "../pages/Home/Home";
import Balance from "../pages/Balance/Balance";
import Budget from "../pages/Budget/Budget";
import Reports from "../pages/Reports/Reports";
import LoginPage from "../pages/Login/LoginPage";
import RegisterPage from "../pages/Register/RegisterPage";
import ErrorPage from "../pages/ErrorPage/ErrorPage";
import {  PublicRoute } from "./ProtectedRoutes";
import { ROUTES } from "../utils/routes";

const AppRoutes = () => {
  return (
    <Routes>
      <Route path={ROUTES.HOME} element={<Home />} />
        <Route path={ROUTES.BALANCE} element={<Balance />} />
        <Route path={ROUTES.BUDGET} element={<Budget />} />
        <Route path={ROUTES.REPORTS} element={<Reports />} />
      <Route element={<PublicRoute />}>
        <Route path={ROUTES.LOGIN} element={<LoginPage />} />
        <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
      </Route>
      <Route path={ROUTES.ERROR} element={<ErrorPage />} />
    </Routes>
  );
};

export default AppRoutes;