import React from "react";
import PropTypes from "prop-types";
import { FaTimes } from "react-icons/fa";
import styles from "../../styles/EditModal.module.css";

const currencyOptions = [
  { value: "USD", label: "Доллар ($)" },
  { value: "EUR", label: "Евро (€)" },
  { value: "RUB", label: "Рубль (₽)" },
  { value: "BYN", label: "Белорусский рубль (Br)" },
];

const EditModal = ({
  isOpen,
  onClose,
  item,
  setItem,
  onSave,
  title,
  fields,
  showCurrency = false,
  errorMessage = null, // Используем errorMessage вместо error, чтобы соответствовать Budget.jsx
}) => {
  if (!isOpen) return null;

  const handleChange = (fieldName, value, fieldType) => {
    // Если это поле amount, фильтруем только цифры и точку (максимум 2 знака после точки)
    if (fieldName === "amount" && fieldType === "number") {
      // Удаляем все, кроме цифр и одной точки
      const filteredValue = value
        .replace(/[^0-9.]/g, "") // Оставляем только цифры и точку
        .replace(/(\..*)\./g, "$1") // Удаляем лишние точки
        .replace(/(\.\d{2}).*/g, "$1"); // Ограничиваем 2 знаками после точки
      setItem((prev) => ({ ...prev, [fieldName]: filteredValue }));
    } else {
      setItem((prev) => ({ ...prev, [fieldName]: value }));
    }
  };

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <h3>{title}</h3>
          <button onClick={onClose} className={styles.closeButton} aria-label="Закрыть">
            <FaTimes />
          </button>
        </div>
        <div className={styles.modalBody}>
          {fields.map((field) => (
            <label key={field.name} className={styles.formLabel}>
              {field.label}:
              <input
                type={field.type || "text"}
                value={item[field.name] || ""}
                onChange={(e) => {
                  if (field.onChange) {
                    field.onChange(e);
                  } else {
                    handleChange(field.name, e.target.value, field.type);
                  }
                }}
                className={styles.modalInput}
                placeholder={field.placeholder || field.label}
              />
            </label>
          ))}
          {showCurrency && (
            <label className={styles.formLabel}>
              Валюта:
              <select
                value={item.currency || "RUB"}
                onChange={(e) => handleChange("currency", e.target.value)}
                className={styles.currencySelect}
              >
                {currencyOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          )}
          {errorMessage && <p className={styles.error}>{errorMessage}</p>}
        </div>
        <div className={styles.modalFooter}>
          <button onClick={onSave} className={styles.saveButton}>
            Сохранить
          </button>
          <button onClick={onClose} className={styles.cancelButton}>
            Отмена
          </button>
        </div>
      </div>
    </div>
  );
};

EditModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  item: PropTypes.object.isRequired,
  setItem: PropTypes.func.isRequired,
  onSave: PropTypes.func.isRequired,
  title: PropTypes.string.isRequired,
  fields: PropTypes.arrayOf(
    PropTypes.shape({
      name: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      placeholder: PropTypes.string,
      type: PropTypes.string,
      onChange: PropTypes.func,
    })
  ).isRequired,
  showCurrency: PropTypes.bool,
  errorMessage: PropTypes.string, // Обновляем проп
};

export default EditModal;