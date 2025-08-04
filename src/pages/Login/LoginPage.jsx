// pages/Login/LoginPage.jsx
import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux"; // Добавьте useSelector
import { useNavigate } from "react-router-dom";
import { setCredentials } from "../../redux/authSlice";
import styles from "../../styles/Login.module.css";
import { Link, Navigate } from "react-router-dom"; // Добавьте Navigate
import { ROUTES } from "../../utils/routes";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isError, setIsError] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector((state) => state.auth); // Проверяем авторизацию

  // Если пользователь уже авторизован, перенаправляем на главную
  if (isAuthenticated) {
    return <Navigate to={ROUTES.HOME} />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsError(false);
    try {
      const response = await fetch("http://localhost:5000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (data.user) {
        dispatch(setCredentials(data.user));
        navigate(ROUTES.HOME);
      }
    } catch {
      setIsError(true);
    }
  };

  return (
    <div className={styles.loginPage}>
      <div className={styles.leftPanel}>
        <h1>Добро пожаловать!</h1>
      </div>
      <div className={styles.rightPanel}>
        <h2>Вход</h2>
        <p>Добро пожаловать! Пожалуйста, войдите в свой аккаунт.</p>
        <form onSubmit={handleSubmit}>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className={styles.input}
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Пароль"
            className={styles.input}
          />
          {isError && (
            <p className={styles.error}>Неверный логин или пароль</p>
          )}
          <button type="submit" className={styles.button}>
            Войти
          </button>
        </form>
        <p className={styles.switch}>
          Новый пользователь?{" "}
          <Link to={ROUTES.REGISTER}>Зарегистрироваться</Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;