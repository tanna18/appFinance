import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { setTransactions } from '../../redux/transactionSlice';
import styles from '../../styles/Budget.module.css';
import * as FaIcons from 'react-icons/fa';
import iconMapping from '../../data/iconMapping.json';
import BudgetChart from '../../components/BudgetChart/BudgetChart';
import EditModal from '../../components/EditModal/EditModal';
import DeleteModal from '../../components/DeleteModal/DeleteModal';
import { setDisplayCurrency } from '../../redux/currencySlice';
import CategorySection from '../../components/CategorySection/CategorySection';

// Определяем exchangeRates вне компонента
const exchangeRates = {
  USD: 1,
  EUR: 0.92,
  RUB: 97.5,
  BYN: 3.27,
};

const Budget = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { displayCurrency } = useSelector((state) => state.currency);
  const { transactions } = useSelector((state) => state.transactions);
  const [formData, setFormData] = useState({
    type: 'expense',
    category: '',
    amount: '',
  });
  const [editCategory, setEditCategory] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const [errorMessage, setErrorMessage] = useState(''); // Для хранения сообщения об ошибке

  const getCategoryIcon = useCallback((category) => {
    if (!category) return <FaIcons.FaShoppingCart />;
    const categoryLower = category.toLowerCase().trim();
    let iconName;
    for (const keyword in iconMapping) {
      if (categoryLower.includes(keyword)) {
        iconName = `Fa${iconMapping[keyword]}`;
        break;
      }
    }
    if (!iconName || !FaIcons[iconName]) {
      return <FaIcons.FaShoppingCart />;
    }
    const IconComponent = FaIcons[iconName];
    return <IconComponent />;
  }, []);

  const convertFromUSD = useCallback((amount, targetCurrency) => {
    const converted = amount * (exchangeRates[targetCurrency] || 1);
    return Math.round(converted * 100) / 100;
  }, []);

  const convertToUSD = useCallback((amount, sourceCurrency) => {
    const converted = amount / (exchangeRates[sourceCurrency] || 1);
    return Math.round(converted * 100) / 100;
  }, []);

  const getCurrencySymbol = useCallback((currency) => {
    const symbols = {
      USD: '$',
      EUR: '€',
      RUB: '₽',
      BYN: 'Br',
    };
    return symbols[currency] || currency;
  }, []);

  const fetchTransactions = useCallback(async () => {
    try {
      const response = await fetch('http://localhost:5000/api/transactions', {
        headers: { 'user-id': user.id },
      });
      if (!response.ok) {
        throw new Error('Ошибка при получении транзакций: ' + response.statusText);
      }
      const data = await response.json();
      if (Array.isArray(data)) {
        dispatch(setTransactions(data));
      } else {
        console.error('Данные транзакций не являются массивом:', data);
        dispatch(setTransactions([]));
      }
    } catch (error) {
      console.error('Ошибка получения транзакций:', error);
      dispatch(setTransactions([]));
    }
  }, [user, dispatch]);

  useEffect(() => {
    if (isAuthenticated && user?.id) {
      fetchTransactions();
    }
  }, [isAuthenticated, user, fetchTransactions]);

  const resetForm = useCallback(() => {
    setFormData({ type: 'expense', category: '', amount: '' });
    setEditCategory(null);
    setModalMode(null);
    setIsModalOpen(false);
    setErrorMessage(''); // Сбрасываем ошибку при закрытии формы
  }, []);

  const handleSubmit = useCallback(async () => {
    // Сбрасываем предыдущую ошибку
    setErrorMessage('');

    // Проверка категории
    const categoryTrimmed = formData.category.trim();
    if (!categoryTrimmed) {
      setErrorMessage('Категория не может быть пустой');
      return;
    }

    // Проверка длины категории
    if (categoryTrimmed.length < 2) {
      setErrorMessage('Категория должна содержать минимум 2 символа');
      return;
    }

    // Проверка на существующую категорию (только для добавления, не редактирования)
    if (!editCategory) {
      const existingCategory = transactions.find(
        (t) => t.type === formData.type && t.category.toLowerCase() === categoryTrimmed.toLowerCase()
      );
      if (existingCategory) {
        setErrorMessage(`Категория "${categoryTrimmed}" уже существует для ${formData.type === 'expense' ? 'расходов' : 'доходов'}`);
        return;
      }
    }

    // Проверка суммы
    const amount = formData.amount.trim();
    // Проверяем, что сумма содержит только цифры (и опционально десятичную точку)
    const amountRegex = /^\d+(\.\d{1,2})?$/;
    if (!amountRegex.test(amount)) {
      setErrorMessage('Сумма должна содержать только цифры и быть в формате числа (например, 100 или 100.50)');
      return;
    }

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setErrorMessage('Сумма должна быть числом больше 0');
      return;
    }

    const amountInUSD = convertToUSD(parsedAmount, displayCurrency);

    try {
      if (editCategory) {
        const transactionsToUpdate = transactions.filter(
          (t) => t.category === editCategory.oldName && t.type === editCategory.type
        );

        if (transactionsToUpdate.length > 0) {
          const transaction = transactionsToUpdate[0];
          const response = await fetch(`http://localhost:5000/api/transactions/${transaction._id}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'user-id': user.id,
            },
            body: JSON.stringify({
              type: formData.type,
              category: categoryTrimmed,
              amount: amountInUSD,
              amountHistory: [
                ...transaction.amountHistory,
                { amount: amountInUSD, date: new Date().toISOString() },
              ],
            }),
          });
          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Ошибка обновления транзакции');
          }
        } else {
          const response = await fetch('http://localhost:5000/api/transactions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'user-id': user.id,
            },
            body: JSON.stringify({
              type: formData.type,
              category: categoryTrimmed,
              amount: amountInUSD,
              createdAt: new Date().toISOString(),
              amountHistory: [{ amount: amountInUSD, date: new Date().toISOString() }],
            }),
          });
          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Ошибка добавления транзакции');
          }
        }
      } else {
        const response = await fetch('http://localhost:5000/api/transactions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'user-id': user.id,
          },
          body: JSON.stringify({
            type: formData.type,
            category: categoryTrimmed,
            amount: amountInUSD,
            createdAt: new Date().toISOString(),
            amountHistory: [{ amount: amountInUSD, date: new Date().toISOString() }],
          }),
        });
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Ошибка добавления транзакции');
        }
      }
      resetForm();
      await fetchTransactions();
    } catch (error) {
      console.error('Ошибка:', error);
      setErrorMessage(`Не удалось ${editCategory ? 'отредактировать категорию' : 'добавить транзакцию'}: ` + error.message);
    }
  }, [formData, editCategory, transactions, displayCurrency, user, convertToUSD, fetchTransactions]);

  const handleDeleteCategory = useCallback((categoryName, type) => {
    setCategoryToDelete({ categoryName, type });
    setIsDeleteModalOpen(true);
  }, []);

  const confirmDeleteCategory = useCallback(async () => {
    if (!categoryToDelete) return;

    const { categoryName, type } = categoryToDelete;
    try {
      const transactionsToDelete = transactions.filter(
        (t) => t.category === categoryName && t.type === type
      );
      const deletePromises = transactionsToDelete.map(async (transaction) => {
        try {
          const response = await fetch(`http://localhost:5000/api/transactions/${transaction._id}`, {
            method: 'DELETE',
            headers: {
              'Content-Type': 'application/json',
              'user-id': user.id,
            },
          });
          if (!response.ok) {
            const errorData = await response.json();
            console.error(`Ошибка при удалении транзакции ${transaction._id}: ${errorData.message}`);
          }
        } catch (error) {
          console.error(`Ошибка при удалении транзакции ${transaction._id}:`, error);
        }
      });
      await Promise.all(deletePromises);
      await fetchTransactions();
    } catch (error) {
      console.error('Ошибка:', error);
      setErrorMessage('Не удалось удалить категорию: ' + error.message);
    } finally {
      setIsDeleteModalOpen(false);
      setCategoryToDelete(null);
    }
  }, [categoryToDelete, transactions, user, fetchTransactions]);

  const closeDeleteModal = useCallback(() => {
    setIsDeleteModalOpen(false);
    setCategoryToDelete(null);
  }, []);

  const openEditModal = useCallback((type, category, total) => {
    setFormData({
      type,
      category,
      amount: total.toString(),
    });
    setEditCategory({ oldName: category, type });
    setModalMode('edit');
    setIsModalOpen(true);
    setErrorMessage(''); // Сбрасываем ошибку при открытии модального окна
  }, []);

  const openAddModal = useCallback((type) => {
    setFormData({
      type,
      category: '',
      amount: '',
    });
    setEditCategory(null);
    setModalMode('add');
    setIsModalOpen(true);
    setErrorMessage(''); // Сбрасываем ошибку при открытии модального окна
  }, []);

  const transactionFields = useMemo(
    () => [
      { name: 'category', label: 'Категория', placeholder: 'Категория' },
      { name: 'amount', label: `Сумма (в ${displayCurrency})`, placeholder: 'Сумма', type: 'number' },
    ],
    [displayCurrency]
  );

  const totalExpenses = useMemo(() => {
    const latestExpenses = Array.isArray(transactions)
      ? transactions
          .filter((transaction) => transaction.type === 'expense')
          .reduce((acc, transaction) => {
            acc[transaction.category] = transaction.amount;
            return acc;
          }, {})
      : {};

    const total = Object.values(latestExpenses).reduce((sum, amount) => sum + amount, 0);
    return convertFromUSD(total, displayCurrency);
  }, [transactions, displayCurrency, convertFromUSD]);

  const totalIncome = useMemo(() => {
    const latestIncomes = Array.isArray(transactions)
      ? transactions
          .filter((transaction) => transaction.type === 'income')
          .reduce((acc, transaction) => {
            acc[transaction.category] = transaction.amount;
            return acc;
          }, {})
      : {};

    const total = Object.values(latestIncomes).reduce((sum, amount) => sum + amount, 0);
    return convertFromUSD(total, displayCurrency);
  }, [transactions, displayCurrency, convertFromUSD]);

  const getApplicableAmount = useCallback((transaction, currentDate) => {
    const createdAt = new Date(transaction.createdAt);
    const history = transaction.amountHistory || [];
    const sortedHistory = [...history].sort((a, b) => new Date(a.date) - new Date(b.date));

    const isCreatedOnDate =
      createdAt.getDate() === currentDate.getDate() &&
      createdAt.getMonth() === currentDate.getMonth() &&
      createdAt.getFullYear() === currentDate.getFullYear();

    if (isCreatedOnDate) {
      return convertFromUSD(transaction.amount, displayCurrency);
    }

    for (let i = 0; i < sortedHistory.length; i++) {
      const entryDate = new Date(sortedHistory[i].date);
      const isUpdatedOnDate =
        entryDate.getDate() === currentDate.getDate() &&
        entryDate.getMonth() === currentDate.getMonth() &&
        entryDate.getFullYear() === currentDate.getFullYear();

      if (isUpdatedOnDate) {
        const newAmount = sortedHistory[i].amount;
        let oldAmount;

        if (i === 0) {
          oldAmount = transaction.amount;
        } else {
          oldAmount = sortedHistory[i - 1].amount;
        }

        const difference = newAmount - oldAmount;
        return convertFromUSD(difference, displayCurrency);
      }
    }

    return 0;
  }, [convertFromUSD, displayCurrency]);

  const calculateDailyTotals = useCallback((transactions, currentDate) => {
    let dailyExpense = 0;
    let dailyIncome = 0;

    transactions.forEach((transaction) => {
      const amount = getApplicableAmount(transaction, currentDate);
      if (transaction.type === 'expense') {
        dailyExpense += amount;
      } else if (transaction.type === 'income') {
        dailyIncome += amount;
      }
    });

    return { dailyExpense, dailyIncome };
  }, [getApplicableAmount]);

  const chartData = useMemo(() => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const daysSinceMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    const monday = new Date(today);
    monday.setDate(today.getDate() - daysSinceMonday);

    const result = [];
    for (let i = 0; i <= daysSinceMonday; i++) {
      const currentDate = new Date(monday);
      currentDate.setDate(monday.getDate() + i);

      const { dailyExpense, dailyIncome } = calculateDailyTotals(transactions, currentDate);

      result.push({
        date: currentDate.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' }),
        expense: dailyExpense || 0,
        income: dailyIncome || 0,
      });
    }

    return result;
  }, [transactions, calculateDailyTotals]);

  const hasNonZeroData = chartData.some((data) => data.expense > 0 || data.income > 0);

  const popularExpenseCategories = useMemo(() => {
    return Array.isArray(transactions)
      ? transactions
          .filter((transaction) => transaction.type === 'expense')
          .map((transaction) => {
            const amountHistory = transaction.amountHistory || [];
            const latestAmount = amountHistory.length > 0
              ? amountHistory[amountHistory.length - 1].amount
              : transaction.amount;
            return {
              category: transaction.category,
              total: convertFromUSD(latestAmount, displayCurrency),
              id: transaction._id,
            };
          })
          .sort((a, b) => b.total - a.total)
      : [];
  }, [transactions, displayCurrency, convertFromUSD]);

  const popularIncomeCategories = useMemo(() => {
    return Array.isArray(transactions)
      ? transactions
          .filter((transaction) => transaction.type === 'income')
          .map((transaction) => {
            const amountHistory = transaction.amountHistory || [];
            const latestAmount = amountHistory.length > 0
              ? amountHistory[amountHistory.length - 1].amount
              : transaction.amount;
            return {
              category: transaction.category,
              total: convertFromUSD(latestAmount, displayCurrency),
              id: transaction._id,
            };
          })
          .sort((a, b) => b.total - a.total)
      : [];
  }, [transactions, displayCurrency, convertFromUSD]);

  if (!isAuthenticated || !user?.id) {
    return (
      <div className={styles.budgetContainer}>
        <h1>Бюджет</h1>
        <p>Пожалуйста, войдите или зарегистрируйтесь, чтобы увидеть ваш бюджет.</p>
        <button onClick={() => navigate('/login')}>Войти</button>
      </div>
    );
  }

  return (
    <div className={styles.budgetContainer}>
      <div className={styles.currencySelector}>
        <label htmlFor="displayCurrency">Отображать в валюте: </label>
        <select
          id="displayCurrency"
          value={displayCurrency}
          onChange={(e) => dispatch(setDisplayCurrency(e.target.value))}
        >
          <option value="USD">USD</option>
          <option value="EUR">EUR</option>
          <option value="RUB">RUB</option>
          <option value="BYN">BYN</option>
        </select>
      </div>

      <BudgetChart chartData={hasNonZeroData ? chartData : []} />

      <CategorySection
        type="expense"
        title="Расходы"
        totalAmount={totalExpenses}
        categories={popularExpenseCategories}
        getCategoryIcon={getCategoryIcon}
        openEditModal={openEditModal}
        handleDeleteCategory={handleDeleteCategory}
        openAddModal={openAddModal}
        displayCurrency={displayCurrency}
        getCurrencySymbol={getCurrencySymbol}
      />

      <CategorySection
        type="income"
        title="Доходы"
        totalAmount={totalIncome}
        categories={popularIncomeCategories}
        getCategoryIcon={getCategoryIcon}
        openEditModal={openEditModal}
        handleDeleteCategory={handleDeleteCategory}
        openAddModal={openAddModal}
        displayCurrency={displayCurrency}
        getCurrencySymbol={getCurrencySymbol}
      />

      <EditModal
        isOpen={isModalOpen}
        onClose={resetForm}
        item={formData}
        setItem={setFormData}
        onSave={handleSubmit}
        title={modalMode === 'edit' ? 'Редактировать категорию' : 'Добавить транзакцию'}
        fields={transactionFields}
        showCurrency={false}
        errorMessage={errorMessage} // Передаем сообщение об ошибке в EditModal
      />

      <DeleteModal
        isOpen={isDeleteModalOpen}
        onClose={closeDeleteModal}
        onConfirm={confirmDeleteCategory}
        message="Вы уверены, что хотите удалить эту категорию? Все связанные транзакции будут удалены."
      />
    </div>
  );
};

export default Budget;