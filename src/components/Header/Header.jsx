import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { ROUTES } from "../../utils/routes";
import styles from "../../styles/Header.module.css";
import avatarIcon from "../../img/avatar.png";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../../redux/authSlice";
import { toggleTheme } from "../../redux/themeSlice";

const Header = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const { theme } = useSelector((state) => state.theme);

  console.log('Состояние авторизации в Header:', { user, isAuthenticated });

  const handleLogout = () => {
    dispatch(logout());
    navigate(ROUTES.LOGIN, { replace: true });
  };

  const handleLoginClick = () => {
    navigate(ROUTES.LOGIN);
  };

  return (
    <div className={styles.header}>
      <div className={styles.info}>
        <img
          src={avatarIcon}
          alt="User Avatar"
          className={styles.avatar}
        />
        <p className={styles.username}>
          {isAuthenticated && user?.username ? user.username : 'Гость'}
        </p>
        <button onClick={() => dispatch(toggleTheme())} className={styles.themeToggle}>
          {theme === 'light' ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#4d5095"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#a3bffa"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="5" />
              <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
            </svg>
          )}
        </button>
      </div>
      <div className={styles.pages}>
        <Link to={ROUTES.HOME} className={styles.link}>
          Главная
        </Link>
        <Link to={ROUTES.BALANCE} className={styles.link}>
          Баланс
        </Link>
        <Link to={ROUTES.BUDGET} className={styles.link}>
          Бюджет
        </Link>
        <Link to={ROUTES.REPORTS} className={styles.link}>
          Отчёты
        </Link>
      </div>
      <div className={styles.controls}>
        {!isAuthenticated ? (
          <div className={styles.login}>
            <button onClick={handleLoginClick} className={styles.loginButton}>
              Войти
            </button>
          </div>
        ) : (
          <div className={styles.exit}>
            <button onClick={handleLogout} className={styles.logoutButton}>
              Выйти
            </button>
          </div>
        )}
       
      </div>
    </div>
  );
};

export default Header;