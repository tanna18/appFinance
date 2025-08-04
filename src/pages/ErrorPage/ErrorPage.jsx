// src/components/ErrorPage/ErrorPage.js
import React from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../utils/routes';
import styles from '../../styles/ErrorPage.module.css';

const ErrorPage = () => {
  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <h1 className={styles.title}>404</h1>
        <p className={styles.message}>Страница не найдена</p>
        <p className={styles.description}>
          Запрашиваемая вами страница не существует или была перемещена.
        </p>
        <Link to={ROUTES.HOME} className={styles.homeLink}>
          Вернуться на главную
        </Link>
      </div>
    </div>
  );
};

export default ErrorPage;