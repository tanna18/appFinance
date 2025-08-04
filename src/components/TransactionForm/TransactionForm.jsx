import React from 'react';
import PropTypes from 'prop-types';
import styles from '../../styles/TransactionForm.module.css';

const TransactionForm = ({ formData, handleInputChange, handleSubmit, setShowForm }) => {
  const handleClose = () => {
    setShowForm(null);
  };

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modal}>
        <button className={styles.closeBtn} onClick={handleClose} aria-label="Закрыть форму">
          ×
        </button>
        <form className={styles.transactionForm} onSubmit={handleSubmit}>
          <div className={styles.formGroup}>
            <label htmlFor="type">Тип:</label>
            <select
              id="type"
              name="type"
              value={formData.type}
              onChange={handleInputChange}
              className={styles.input}
              disabled
            >
              <option value="expense">Расход</option>
              <option value="income">Доход</option>
            </select>
          </div>
          <div className={styles.formGroup}>
            <label htmlFor="category">Категория:</label>
            <input
              id="category"
              type="text"
              name="category"
              value={formData.category}
              onChange={handleInputChange}
              placeholder="Например, Путешествия"
              className={styles.input}
              required
            />
          </div>
          <div className={styles.formGroup}>
            <label htmlFor="amount">Сумма ($):</label>
            <input
              id="amount"
              type="number"
              name="amount"
              value={formData.amount}
              onChange={handleInputChange}
              placeholder="Введите сумму"
              className={styles.input}
              required
            />
          </div>
          <button type="submit" className={styles.submitBtn}>Добавить</button>
        </form>
      </div>
    </div>
  );
};

TransactionForm.propTypes = {
  formData: PropTypes.shape({
    type: PropTypes.string.isRequired,
    category: PropTypes.string.isRequired,
    amount: PropTypes.string.isRequired,
  }).isRequired,
  handleInputChange: PropTypes.func.isRequired,
  handleSubmit: PropTypes.func.isRequired,
  setShowForm: PropTypes.func.isRequired,
};

export default TransactionForm;