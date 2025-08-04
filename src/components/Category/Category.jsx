import React from 'react';
import PropTypes from 'prop-types';
import { FaPlus, FaEdit, FaTrash, FaWallet, FaCreditCard, FaHome } from 'react-icons/fa';
import styles from '../../styles/Balance.module.css';

// Объект с названиями категорий
const categoryNames = {
  cash: 'Наличность',
  creditCards: 'Кредитные карты',
  otherAssets: 'Прочие активы',
};

// Объект с иконками категорий
const iconComponents = {
  cash: FaWallet,
  creditCards: FaCreditCard,
  otherAssets: FaHome,
};

// Символы валют
const currencySymbols = {
  USD: '$',
  EUR: '€',
  RUB: '₽',
  BYN: 'Br',
};

// Курсы валют (аналогично Budget.jsx)
const exchangeRates = {
  USD: 1,
  EUR: 0.92,
  RUB: 97.5,
  BYN: 3.27,
};

// Функция для конвертации суммы в выбранную валюту
const convertAmount = (amount, sourceCurrency, targetCurrency) => {
  if (!amount || !sourceCurrency || !targetCurrency) return 0;

  // Конвертируем сумму в USD (промежуточная валюта)
  const amountInUSD = amount / (exchangeRates[sourceCurrency] || 1);
  // Конвертируем из USD в целевую валюту
  const convertedAmount = amountInUSD * (exchangeRates[targetCurrency] || 1);
  return Math.round(convertedAmount * 100) / 100; // Округляем до 2 знаков после запятой
};

const Category = ({
  categoryKey,
  categoryData,
  editMode,
  onEdit,
  onDelete,
  onAdd,
  displayCurrency = 'USD', // Добавляем новый проп с значением по умолчанию
}) => {
  const Icon = iconComponents[categoryKey];

  // Конвертируем общую сумму в выбранную валюту
  const convertedTotal = categoryData?.subcategories?.reduce((total, sub) => {
    return total + convertAmount(sub.amount, sub.currency, displayCurrency);
  }, 0) || 0;

  return (
    <div className={styles.category}>
      <div className={styles.categoryHeader}>
        <h2 className={styles.categoryTitle}>{categoryNames[categoryKey]}</h2>
        <p className={styles.categoryTotal}>
          {convertedTotal.toLocaleString()} {currencySymbols[displayCurrency]}
        </p>
      </div>

      <div className={styles.subcategories}>
        {categoryData?.subcategories?.map((sub) => {
          // Конвертируем сумму подкатегории в выбранную валюту
          const convertedSubAmount = convertAmount(sub.amount, sub.currency, displayCurrency);

          return (
            <div key={sub._id} className={styles.subcategory}>
              <Icon className={styles.icon} />
              <span className={styles.subcategoryName}>{sub.name}</span>
              <span className={styles.subcategoryAmount}>
                {convertedSubAmount.toLocaleString()} {currencySymbols[displayCurrency]}
              </span>

              {editMode && (
                <>
                  <button
                    onClick={() => onEdit(categoryKey, sub._id)}
                    className={styles.iconButton}
                    aria-label={`Редактировать ${sub.name}`}
                  >
                    <FaEdit className={styles.icon} />
                  </button>
                  <button
                    onClick={() => onDelete(categoryKey, sub._id)}
                    className={styles.deleteButton}
                    aria-label={`Удалить ${sub.name}`}
                  >
                    <FaTrash className={styles.icon} />
                  </button>
                </>
              )}
            </div>
          );
        })}
      </div>

      {editMode && (
        <div className={styles.addButtonContainer}>
          <button
            onClick={() => onAdd(categoryKey)}
            className={styles.addCategoryButton}
            aria-label={`Добавить подкатегорию в ${categoryNames[categoryKey]}`}
          >
            <FaPlus /> Добавить
          </button>
        </div>
      )}
    </div>
  );
};

// Обновляем PropTypes
Category.propTypes = {
  categoryKey: PropTypes.oneOf(['cash', 'creditCards', 'otherAssets']).isRequired,
  categoryData: PropTypes.shape({
    total: PropTypes.number,
    subcategories: PropTypes.arrayOf(
      PropTypes.shape({
        _id: PropTypes.string.isRequired,
        name: PropTypes.string.isRequired,
        amount: PropTypes.number.isRequired,
        currency: PropTypes.string, // Поле валюты
      })
    ).isRequired,
  }).isRequired,
  editMode: PropTypes.bool.isRequired,
  onEdit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  onAdd: PropTypes.func.isRequired,
  displayCurrency: PropTypes.oneOf(['USD', 'EUR', 'RUB', 'BYN']), // Добавляем новый проп
};

export default Category;