import React from 'react';
import PropTypes from 'prop-types'; 
import * as FaIcons from 'react-icons/fa';
import styles from '../../styles/Budget.module.css';


const propTypes = {
  type: PropTypes.oneOf(['expense', 'income']).isRequired, 
  title: PropTypes.string.isRequired,
  totalAmount: PropTypes.number.isRequired, 
  categories: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      category: PropTypes.string.isRequired, 
      total: PropTypes.number.isRequired, 
    })
  ).isRequired, 
  getCategoryIcon: PropTypes.func.isRequired, 
  openEditModal: PropTypes.func.isRequired, 
  handleDeleteCategory: PropTypes.func.isRequired,
  openAddModal: PropTypes.func.isRequired, 
  displayCurrency: PropTypes.string.isRequired, 
  getCurrencySymbol: PropTypes.func.isRequired, 
};

const CategorySection = ({
  type,
  title,
  totalAmount,
  categories,
  getCategoryIcon,
  openEditModal,
  handleDeleteCategory,
  openAddModal,
  displayCurrency,
  getCurrencySymbol,
}) => {
  return (
    <div className={type === 'expense' ? styles.expenseSection : styles.incomeSection}>
      <div className={styles.totalAmount}>
        <span>
          {title} {totalAmount.toLocaleString()} {getCurrencySymbol(displayCurrency)}
        </span>
      </div>
      <div className={styles.popularCategories}>
        {categories.map((category) => (
          <div key={category.id} className={styles.categoryItem}>
            <div className={styles.categoryIcon}>
              {getCategoryIcon(category.category)}
              <div className={styles.categoryActions}>
                <button
                  className={styles.editBtn}
                  onClick={() => openEditModal(type, category.category, category.total)}
                  aria-label="Редактировать категорию"
                >
                  <FaIcons.FaEdit />
                </button>
                <button
                  className={styles.deleteBtn}
                  onClick={() => handleDeleteCategory(category.category, type)}
                  aria-label="Удалить категорию"
                >
                  <FaIcons.FaTrash />
                </button>
              </div>
            </div>
            <span className={styles.categoryName}>{category.category}</span>
            <span className={styles.categoryAmount}>
              {category.total.toLocaleString()} {getCurrencySymbol(displayCurrency)}
            </span>
          </div>
        ))}
        <button
          className={styles.addTransactionBtn}
          onClick={() => openAddModal(type)}
          aria-label={`Добавить ${type === 'expense' ? 'расход' : 'доход'}`}
        >
          +
        </button>
      </div>
    </div>
  );
};


CategorySection.propTypes = propTypes;

export default CategorySection;