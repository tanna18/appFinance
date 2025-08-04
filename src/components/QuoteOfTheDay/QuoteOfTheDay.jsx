import React, { useState, useEffect } from 'react';
import quotes from '../../data/quotes.json';
import styles from '../../styles/QuoteOfTheDay.module.css';

const QuoteOfTheDay = () => {
  const [quote, setQuote] = useState(null);

  const updateQuote = () => {
    const today = new Date();
    const dayOfMonth = today.getDate();
    const quoteIndex = (dayOfMonth - 1) % quotes.length;
    setQuote(quotes[quoteIndex]);
  };

  useEffect(() => {
    // Устанавливаем цитату сразу
    updateQuote();

    // Проверяем смену дня каждые 60 секунд
    const interval = setInterval(() => {
      const now = new Date();
      const storedDay = localStorage.getItem('lastQuoteDay');
      if (storedDay !== now.getDate().toString()) {
        updateQuote();
        localStorage.setItem('lastQuoteDay', now.getDate().toString());
      }
    }, 60000); // Проверяем каждую минуту

    return () => clearInterval(interval); // Очищаем интервал при размонтировании
  }, []);

  if (!quote) return null;

  return (
    <div className={styles.quoteContainer}>
      <h3>Цитата дня</h3>
      <p className={styles.quoteText}>"{quote.text}"</p>
      <p className={styles.quoteAuthor}>- {quote.author}</p>
    </div>
  );
};

export default QuoteOfTheDay;