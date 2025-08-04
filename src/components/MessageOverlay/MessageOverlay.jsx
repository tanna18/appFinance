import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { motion, AnimatePresence } from 'framer-motion';
import Lottie from 'react-lottie';
import styles from '../../styles/MessageOverlay.module.css';

const MessageOverlay = ({ message, isVisible, setShowOverlay }) => {
  const [showMessage, setShowMessage] = useState(false);
  const [displayedText, setDisplayedText] = useState(''); // Отображаемый текст
  const [isTyping, setIsTyping] = useState(false); // Флаг для процесса набора

  // Опции для Lottie-анимации
  const defaultOptions = {
    loop: true,
    autoplay: true,
    animationData: require('../../animation/dog-animation.json'), // Путь к вашему JSON-файлу
    rendererSettings: {
      preserveAspectRatio: 'xMidYMid slice',
    },
  };

  useEffect(() => {
    if (isVisible) {
      setShowOverlay(true); // Показываем фон
      setTimeout(() => {
        setShowMessage(true); // Показываем сообщение
        setIsTyping(true); // Начинаем процесс набора
      }, 300);
    }
  }, [isVisible, setShowOverlay]);

  // Эффект для имитации набора текста
  useEffect(() => {
    if (showMessage && isTyping && displayedText.length < message.length) {
      const timeout = setTimeout(() => {
        setDisplayedText(message.slice(0, displayedText.length + 1)); // Добавляем следующую букву
      }, 30); // Ускоряем набор текста до 30 мс на букву
      return () => clearTimeout(timeout);
    } else if (displayedText.length === message.length) {
      // Когда текст полностью набран, начинаем процесс исчезновения
      setIsTyping(false);
      setTimeout(() => {
        setShowMessage(false);
        setTimeout(() => {
          setShowOverlay(false); // Скрываем фон
          setDisplayedText(''); // Сбрасываем текст
        }, 300);
      }, 2000); // Показываем полный текст 2 секунды перед исчезновением
    }
  }, [showMessage, isTyping, displayedText, message, setShowOverlay]);

  const messageVariants = {
    hidden: { y: 50, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.5,
        ease: 'easeOut',
      },
    },
    exit: {
      y: -50,
      opacity: 0,
      transition: {
        duration: 0.5,
        ease: 'easeIn',
      },
    },
  };

  return (
    <AnimatePresence>
      {showMessage && (
        <motion.div
          className={styles.congratsMessage}
          variants={messageVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
        >
          <div className={styles.messageContent}>
            <div className={styles.textWrapper}>
              {displayedText.split('').map((char, i) => (
                <span
                  key={`char-${i}`}
                  className={`${styles.congratsText} ${char === ' ' ? styles.space : ''}`}
                >
                  {char}
                </span>
              ))}
              {isTyping && displayedText.length < message.length && (
                <span className={styles.cursor}>|</span> // Курсор
              )}
            </div>
            <Lottie options={defaultOptions} height={300} width={300} /> {/* Увеличен размер анимации */}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

MessageOverlay.propTypes = {
  message: PropTypes.string.isRequired,
  isVisible: PropTypes.bool.isRequired,
  setShowOverlay: PropTypes.func.isRequired,
};

export default MessageOverlay;