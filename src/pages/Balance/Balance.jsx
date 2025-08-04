import PropTypes from 'prop-types';
import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import Category from '../../components/Category/Category';
import EditModal from '../../components/EditModal/EditModal';
import DeleteModal from '../../components/DeleteModal/DeleteModal';
import styles from '../../styles/Balance.module.css';
import { setDisplayCurrency } from '../../redux/currencySlice';

const Balance = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { displayCurrency } = useSelector((state) => state.currency);
  const theme = useSelector((state) => state.theme.theme); // Получаем текущую тему
  const [balance, setBalance] = useState(null);
  const [error, setError] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [subcategory, setSubcategory] = useState({ name: '', amount: '', category: '' });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState(null);
  const [editSubcategoryId, setEditSubcategoryId] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteSubcategoryData, setDeleteSubcategoryData] = useState(null);

  // Определяем классы для темной темы
  const containerClasses = `${styles.container} ${theme === 'dark' ? styles.darkTheme : ''}`;
  const titleClasses = `${styles.title} ${theme === 'dark' ? styles.darkText : ''}`;
  const subtitleClasses = `${styles.subtitle} ${theme === 'dark' ? styles.darkText : ''}`;

  useEffect(() => {
    if (isAuthenticated && user?.id) {
      fetchBalance();
    }
  }, [isAuthenticated, user]);

  const fetchBalance = () => {
    fetch('http://localhost:5000/api/balance', {
      method: 'GET',
      headers: { 'user-id': user.id },
    })
      .then(handleResponse)
      .then((data) => {
        setBalance(data);
        setError(null);
      })
      .catch(handleError);
  };

  const handleResponse = (res) => {
    if (!res.ok) throw new Error(`Ошибка ${res.status}: ${res.statusText}`);
    return res.json();
  };

  const handleError = (error) => {
    console.error('Ошибка:', error);
    setError(error.message);
    setBalance(null);
  };

  const handleEditSubcategory = (category, subcategoryId) => {
    const subcategoryData = balance[category].subcategories.find((sub) => sub._id === subcategoryId);
    setSubcategory({
      category,
      name: subcategoryData.name,
      amount: subcategoryData.amount.toString(),
    });
    setEditSubcategoryId(subcategoryId);
    setModalMode('edit');
    setIsModalOpen(true);
  };

  const handleDeleteSubcategory = (category, subcategoryId) => {
    setDeleteSubcategoryData({ category, subcategoryId });
    setIsDeleteModalOpen(true);
  };

  const confirmDeleteSubcategory = () => {
    fetch('http://localhost:5000/api/balance', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'user-id': user.id,
      },
      body: JSON.stringify({
        category: deleteSubcategoryData.category,
        subcategoryId: deleteSubcategoryData.subcategoryId,
        action: 'delete',
      }),
    })
      .then(handleResponse)
      .then((updatedBalance) => {
        setBalance(updatedBalance);
        setError(null);
        setIsDeleteModalOpen(false);
        setDeleteSubcategoryData(null);
      })
      .catch(handleError);
  };

  const cancelDeleteSubcategory = () => {
    setIsDeleteModalOpen(false);
    setDeleteSubcategoryData(null);
  };

  const handleSave = () => {
    if (!subcategory?.name || !subcategory?.amount) {
      alert('Заполните все поля');
      return;
    }

    const amount = parseFloat(subcategory.amount);
    if (isNaN(amount) || amount <= 0) {
      alert('Сумма должна быть числом больше 0');
      return;
    }

    const requestBody = {
      category: subcategory.category,
      subcategoryName: subcategory.name,
      amount: amount,
      currency: displayCurrency,
    };

    if (modalMode === 'edit') {
      requestBody.subcategoryId = editSubcategoryId;
    }

    fetch('http://localhost:5000/api/balance', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'user-id': user.id,
      },
      body: JSON.stringify(requestBody),
    })
      .then(handleResponse)
      .then((updatedBalance) => {
        setBalance(updatedBalance);
        resetModal();
        setError(null);
      })
      .catch(handleError);
  };

  const openAddModal = (category) => {
    setSubcategory({ name: '', amount: '', category });
    setModalMode('add');
    setIsModalOpen(true);
  };

  const resetModal = () => {
    setIsModalOpen(false);
    setModalMode(null);
    setSubcategory({ name: '', amount: '', category: '' });
    setEditSubcategoryId(null);
  };

  const balanceFields = [
    { name: 'name', label: 'Название', placeholder: 'Название' },
    { name: 'amount', label: `Сумма (в ${displayCurrency})`, placeholder: 'Сумма', type: 'number' },
  ];

  if (!isAuthenticated || !user?.id) {
    return <NotAuthenticatedView navigate={navigate} theme={theme} />;
  }
  if (error) return <ErrorView error={error} theme={theme} />;
  if (!balance) return <LoadingView theme={theme} />;

  return (
    <div className={containerClasses}>
      <div className={`${styles.currencySelector} ${theme === 'dark' ? styles.darkSelector : ''}`}>
        <label htmlFor="displayCurrency">Отображать в валюте: </label>
        <select
          id="displayCurrency"
          value={displayCurrency}
          onChange={(e) => dispatch(setDisplayCurrency(e.target.value))}
          className={theme === 'dark' ? styles.darkSelect : ''}
        >
          <option value="USD">USD</option>
          <option value="EUR">EUR</option>
          <option value="RUB">RUB</option>
          <option value="BYN">BYN</option>
        </select>
      </div>

      <div className={styles.header}>
        <h1 className={titleClasses}>Баланс</h1>
        <button 
          onClick={() => setEditMode(!editMode)} 
          className={`${styles.editButton} ${theme === 'dark' ? styles.darkEditButton : ''}`}
        >
          {editMode ? 'Сохранить' : 'Изменить'}
        </button>
      </div>

      <div className={styles.categoriesRow}>
        {Object.entries(balance)
          .filter(([key]) => ['cash', 'creditCards', 'otherAssets'].includes(key))
          .map(([categoryKey, categoryData]) => (
            <Category
              key={categoryKey}
              categoryKey={categoryKey}
              categoryData={categoryData}
              editMode={editMode}
              onEdit={handleEditSubcategory}
              onDelete={handleDeleteSubcategory}
              onAdd={openAddModal}
              displayCurrency={displayCurrency}
              theme={theme}
            />
          ))}
      </div>

      <EditModal
        isOpen={isModalOpen}
        onClose={resetModal}
        item={subcategory}
        setItem={setSubcategory}
        onSave={handleSave}
        title={modalMode === 'edit' ? 'Редактировать подкатегорию' : 'Добавить подкатегорию'}
        fields={balanceFields}
        showCurrency={false}
        theme={theme}
      />

      <DeleteModal
        isOpen={isDeleteModalOpen}
        onClose={cancelDeleteSubcategory}
        onConfirm={confirmDeleteSubcategory}
        message="Вы уверены, что хотите удалить эту подкатегорию?"
        theme={theme}
      />
    </div>
  );
};

const NotAuthenticatedView = ({ navigate, theme }) => (
  <div className={`${styles.container} ${theme === 'dark' ? styles.darkTheme : ''}`}>
    <h1 className={`${styles.title} ${theme === 'dark' ? styles.darkText : ''}`}>Баланс</h1>
    <p className={`${styles.subtitle} ${theme === 'dark' ? styles.darkText : ''}`}>
      Пожалуйста, войдите или зарегистрируйтесь, чтобы увидеть ваш баланс.
    </p>
    <button 
      onClick={() => navigate('/login')} 
      className={`${styles.loginButton} ${theme === 'dark' ? styles.darkButton : ''}`}
    >
      Войти
    </button>
  </div>
);

NotAuthenticatedView.propTypes = {
  navigate: PropTypes.func.isRequired,
  theme: PropTypes.string,
};

const ErrorView = ({ error, theme }) => (
  <div className={`${styles.container} ${theme === 'dark' ? styles.darkTheme : ''}`}>
    <h1 className={`${styles.title} ${theme === 'dark' ? styles.darkText : ''}`}>Баланс</h1>
    <p className={theme === 'dark' ? styles.darkText : ''}>Ошибка: {error}</p>
  </div>
);

ErrorView.propTypes = {
  error: PropTypes.string.isRequired,
  theme: PropTypes.string,
};

const LoadingView = ({ theme }) => (
  <div className={`${styles.container} ${theme === 'dark' ? styles.darkTheme : ''}`}>
    <h1 className={`${styles.title} ${theme === 'dark' ? styles.darkText : ''}`}>Баланс</h1>
    <p className={theme === 'dark' ? styles.darkText : ''}>Загрузка...</p>
  </div>
);

LoadingView.propTypes = {
  theme: PropTypes.string,
};

export default Balance;