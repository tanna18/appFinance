import React from 'react';
import { useSelector } from 'react-redux';
import Calendar from '../../components/Calendar/Calendar';
import Goal from '../../components/Goal/Goal';
import QuoteOfTheDay from '../../components/QuoteOfTheDay/QuoteOfTheDay';
import styles from '../../styles/Home.module.css';

const Home = () => {
  const theme = useSelector((state) => state.theme.theme);

  return (
    <div className={`${styles.container} ${theme === 'dark' ? styles.darkTheme : ''}`}>
      <div className={styles.content}>
        <div className={styles.leftColumn}>
          <Goal />
        </div>
        <div className={styles.rightColumn}>
          <Calendar />
          <QuoteOfTheDay />
        </div>
      </div>
    </div>
  );
};

export default Home;