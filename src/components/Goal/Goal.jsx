import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { FaTrash, FaEdit, FaCheck } from 'react-icons/fa'; // Добавляем FaCheck
import { motion, AnimatePresence } from 'framer-motion';
import EditModal from '../EditModal/EditModal';
import DeleteModal from '../DeleteModal/DeleteModal';
import MessageOverlay from '../MessageOverlay/MessageOverlay';
import styles from '../../styles/Goal.module.css';

const Goal = () => {
  const [goals, setGoals] = useState([]);
  const [newGoal, setNewGoal] = useState({ goalName: '', remainingAmount: '', collectedAmount: '' });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [goalToDelete, setGoalToDelete] = useState(null);
  const [editGoal, setEditGoal] = useState(null);
  const [error, setError] = useState(null);
  const [errorFields, setErrorFields] = useState([]);
  const [showCongrats, setShowCongrats] = useState(false);
  const [showEncouragement, setShowEncouragement] = useState(false);
  const [showOverlay, setShowOverlay] = useState(false);
  const [backgroundPosition, setBackgroundPosition] = useState({ x: 40, y: 50 });

  const { user, isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    if (user && user.id && isAuthenticated) {
      fetchGoals();
    } else {
      setGoals([]);
    }
  }, [user, isAuthenticated]);

  useEffect(() => {
    const handleMouseMove = (e) => {
      const cursorX = e.pageX;
      const cursorY = e.pageY;
      const tranX = (7 * cursorX) / 570 + 40;
      const tranY = (7 * cursorY) / 570 + 50;
      setBackgroundPosition({ x: tranX, y: tranY });
    };

    document.addEventListener('mousemove', handleMouseMove);
    return () => document.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const fetchGoals = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/goals', {
        headers: { 'user-id': user.id },
      });
      console.log('Данные от сервера (GET /api/goals):', response.data);
      setGoals(response.data);
    } catch (error) {
      setError('Не удалось загрузить цели: ' + (error.response?.data?.message || error.message));
    }
  };

  const validateGoalData = () => {
    const { goalName, remainingAmount, collectedAmount } = newGoal;
    let error = null;
    let errorFields = [];

    if (!goalName.trim()) {
      error = 'Название цели не может быть пустым';
      errorFields.push('goalName');
    }

    if (remainingAmount === '' || collectedAmount === '' || remainingAmount === undefined || collectedAmount === undefined) {
      error = 'Все поля сумм должны быть заполнены';
      if (remainingAmount === '' || remainingAmount === undefined) errorFields.push('remainingAmount');
      if (collectedAmount === '' || collectedAmount === undefined) errorFields.push('collectedAmount');
    }

    const remaining = parseFloat(remainingAmount);
    const collected = parseFloat(collectedAmount);
    if (isNaN(remaining) || isNaN(collected)) {
      error = 'Суммы должны быть числовыми значениями';
      if (isNaN(remaining)) errorFields.push('remainingAmount');
      if (isNaN(collected)) errorFields.push('collectedAmount');
    }

    if (remaining < 0 || collected < 0) {
      error = 'Суммы не могут быть отрицательными';
      if (remaining < 0) errorFields.push('remainingAmount');
      if (collected < 0) errorFields.push('collectedAmount');
    }

    if (!isNaN(remaining) && !isNaN(collected) && remaining > collected) {
      error = 'Некорректные данные';
      errorFields.push('remainingAmount');
      errorFields.push('collectedAmount');
    }

    return { error, errorFields };
  };

  const handleSubmit = async () => {
    if (!user || !user.id || !isAuthenticated) {
      setError('Пожалуйста, войдите в систему для создания целей');
      return;
    }

    const { error: validationError, errorFields } = validateGoalData();
    if (validationError) {
      setError(validationError);
      setErrorFields(errorFields);
      return;
    }

    try {
      const goalData = {
        goalName: newGoal.goalName,
        remainingAmount: parseFloat(newGoal.remainingAmount) || 0,
        collectedAmount: parseFloat(newGoal.collectedAmount) || 0,
        userId: user.id,
      };
      console.log('Отправляемые данные:', goalData);

      if (editGoal) {
        const oldRemaining = parseFloat(editGoal.remainingAmount);
        const newRemaining = parseFloat(newGoal.remainingAmount);
        if (newRemaining > oldRemaining) {
          setShowCongrats(true);
          setShowEncouragement(false);
        } else if (newRemaining < oldRemaining) {
          setShowEncouragement(true);
          setShowCongrats(false);
        }

        const response = await axios.put(`http://localhost:5000/api/goals/${editGoal._id}`, goalData);
        console.log('Ответ от сервера (PUT):', response.data);
        setGoals(goals.map((g) => (g._id === editGoal._id ? response.data : g)));
        console.log('Обновлённое состояние goals:', goals);
      } else {
        const response = await axios.post('http://localhost:5000/api/goals', goalData);
        console.log('Ответ от сервера (POST):', response.data);
        setGoals([...goals, response.data]);
        console.log('Обновлённое состояние goals:', goals);
      }
      resetForm();
    } catch (error) {
      setError(error.response?.data?.message || 'Ошибка при сохранении');
    }
  };

  const handleDelete = (id) => {
    setGoalToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    try {
      await axios.delete(`http://localhost:5000/api/goals/${goalToDelete}`, {
        data: { userId: user.id },
      });
      setGoals(goals.filter((goal) => goal._id !== goalToDelete));
      setIsDeleteModalOpen(false);
      setGoalToDelete(null);
    } catch (error) {
      setError('Не удалось удалить цель: ' + (error.response?.data?.message || error.message));
    }
  };

  const cancelDelete = () => {
    setIsDeleteModalOpen(false);
    setGoalToDelete(null);
  };

  const handleEdit = (goal) => {
    setEditGoal(goal);
    setNewGoal({
      goalName: goal.goalName || '',
      remainingAmount: goal.remainingAmount !== undefined ? goal.remainingAmount.toString() : '',
      collectedAmount: goal.collectedAmount !== undefined ? goal.collectedAmount.toString() : '',
    });
    setIsModalOpen(true);
  };

  const handleAdd = () => {
    setEditGoal(null);
    setNewGoal({ goalName: '', remainingAmount: '', collectedAmount: '' });
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setNewGoal({ goalName: '', remainingAmount: '', collectedAmount: '' });
    setIsModalOpen(false);
    setEditGoal(null);
    setError(null);
    setErrorFields([]);
  };

  const handleNumberInput = (e, field) => {
    const value = e.target.value;
    if (/^\d*\.?\d*$/.test(value)) {
      setNewGoal((prev) => ({
        ...prev,
        [field]: value,
      }));
      setError(null);
      setErrorFields([]);
    }
  };

  const goalFields = [
    { name: "goalName", label: "Название", placeholder: "Название" },
    {
      name: "remainingAmount",
      label: "Собрано",
      placeholder: "Собрано",
      type: "text",
      onChange: (e) => handleNumberInput(e, "remainingAmount"),
    },
    {
      name: "collectedAmount",
      label: "Общая сумма",
      placeholder: "Общая сумма",
      type: "text",
      onChange: (e) => handleNumberInput(e, "collectedAmount"),
    },
  ];

  const overlayVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 0.5,
      transition: {
        duration: 2,
        ease: 'easeInOut',
      },
    },
    exit: {
      opacity: 0,
      transition: {
        duration: 2,
        ease: 'easeInOut',
      },
    },
  };

  // Функция для проверки, выполнена ли цель
  const isGoalCompleted = (goal) => {
    const remaining = parseFloat(goal.remainingAmount);
    const collected = parseFloat(goal.collectedAmount);
    return !isNaN(remaining) && !isNaN(collected) && remaining === collected;
  };

  return (
    <div className={styles.container}>
      <div className={styles.goalSection}>
        <div className={styles.header}>
          <h1 className={styles.title}>Цели</h1>
          <button className={styles.addButton} onClick={handleAdd} disabled={!isAuthenticated}>
            Добавить
          </button>
        </div>

        <div className={styles.goalsList}>
          {goals.length > 0 ? (
            goals.map((goal) => (
              <div key={goal._id} className={styles.goalItem}>
                <div className={styles.goalNameWrapper}>
                  {isGoalCompleted(goal) && (
                    <FaCheck className={styles.completedIcon} />
                  )}
                  <span className={styles.goalName}>{goal.goalName}</span>
                </div>
                <div className={styles.goalActions}>
                  <span className={styles.goalAmounts}>
                    {goal.remainingAmount} руб. / {goal.collectedAmount} руб.
                  </span>
                  <button className={styles.editButton} onClick={() => handleEdit(goal)}>
                    <FaEdit />
                  </button>
                  <button className={styles.deleteButton} onClick={() => handleDelete(goal._id)}>
                    <FaTrash />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p>{isAuthenticated ? 'Целей пока нет' : 'Пожалуйста, войдите в систему для просмотра целей.'}</p>
          )}
        </div>
      </div>

      <EditModal
        isOpen={isModalOpen}
        onClose={resetForm}
        item={newGoal}
        setItem={setNewGoal}
        onSave={handleSubmit}
        title={editGoal ? "Редактировать цель" : "Добавить цель"}
        fields={goalFields}
        showCurrency={false}
        errorMessage={error}
        errorFields={errorFields}
      />

      <DeleteModal
        isOpen={isDeleteModalOpen}
        onClose={cancelDelete}
        onConfirm={confirmDelete}
        message="Вы уверены, что хотите удалить эту цель?"
      />

      <AnimatePresence>
        {showOverlay && (
          <motion.div
            className={styles.overlay}
            variants={overlayVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          />
        )}
      </AnimatePresence>

      <MessageOverlay
        message="Это успех!"
        isVisible={showCongrats}
        setShowOverlay={setShowOverlay}
        backgroundPosition={backgroundPosition}
      />

      <MessageOverlay
        message="Не расстраивайся!"
        isVisible={showEncouragement}
        setShowOverlay={setShowOverlay}
        backgroundPosition={backgroundPosition}
      />
    </div>
  );
};

export default Goal;