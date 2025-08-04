// pages/RegisterPage.jsx
import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { setCredentials } from "../../redux/authSlice";
import styles from "../../styles/Login.module.css";
import AuthForm from "../../components/AuthForm/AuthForm";
import { Link } from "react-router-dom";

const RegisterPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [passwordError, setPasswordError] = useState(""); // Ошибка для пароля
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Функция для проверки пароля
  const validatePassword = (password) => {
    const hasMinLength = password.length >= 8; // Минимум 8 символов
    const hasNumber = /\d/.test(password); // Должен содержать хотя бы одну цифру
    const hasLetter = /[a-zA-Z]/.test(password); // Должен содержать хотя бы одну английскую букву

    if (!hasMinLength) return "Пароль должен содержать минимум 8 символов.";
    if (!hasNumber) return "Пароль должен содержать хотя бы одну цифру.";
    if (!hasLetter) return "Пароль должен содержать хотя бы одну английскую букву.";

    return ""; // Если все проверки пройдены
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Проверяем пароль перед отправкой
    const passwordValidationMessage = validatePassword(password);
    if (passwordValidationMessage) {
      setPasswordError(passwordValidationMessage); // Устанавливаем сообщение об ошибке
      return;
    }

    setError(""); // Сбрасываем глобальную ошибку
    setPasswordError(""); // Сбрасываем ошибку пароля

    try {
      const response = await fetch("http://localhost:5000/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, username }),
      });
      if (!response.ok) throw new Error(await response.text());
      const data = await response.json();
      if (data.user) {
        dispatch(setCredentials(data.user));
        navigate("/");
      }
    } catch (error) {
      setError(error.message || "Ошибка при регистрации");
    }
  };

  const fields = [
    {
      name: "email",
      type: "email",
      value: email,
      onChange: (e) => setEmail(e.target.value),
      placeholder: "Email",
    },
    {
      name: "password",
      type: "password",
      value: password,
      onChange: (e) => {
        setPassword(e.target.value);
        setPasswordError(""); // Сбрасываем ошибку при изменении пароля
      },
      placeholder: "Пароль",
    },
    {
      name: "username",
      type: "text",
      value: username,
      onChange: (e) => setUsername(e.target.value),
      placeholder: "Имя пользователя",
    },
  ];

  return (
    <div className={styles.loginPage}>
      <div className={styles.leftPanel}>
        <h1>Добро пожаловать!</h1>
      </div>
      <div className={styles.rightPanel}>
        <h2>Регистрация</h2>
        <p>Создайте новый аккаунт.</p>
        {passwordError && <p className={styles.error}>{passwordError}</p>}
        <AuthForm fields={fields} onSubmit={handleSubmit} buttonText="Зарегистрироваться" error={error} />
        {/* Выводим ошибку пароля */}
        
        <p className={styles.switch}>
          Уже есть аккаунт? <Link to="/login">Войти</Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;