// components/UniversalModal/UniversalModal.jsx
import React from 'react';
import PropTypes from 'prop-types';
import { FaTimes } from 'react-icons/fa';
import styles from '../../styles/UniversalModal.module.css';

const UniversalModal = ({ 
  isOpen, 
  onClose, 
  title,
  fields,
  values,
  onChange,
  onSubmit,
  submitText = "Сохранить",
  cancelText = "Отмена"
}) => {
  if (!isOpen) return null;

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <h3>{title}</h3>
          <button onClick={onClose} className={styles.closeButton}>
            <FaTimes />
          </button>
        </div>
        
        <div className={styles.modalBody}>
          {fields.map((field) => (
            <label key={field.name}>
              {field.label}:
              {field.type === 'select' ? (
                <select
                  value={values[field.name] || ''}
                  onChange={(e) => onChange(field.name, e.target.value)}
                  className={styles.modalInput}
                >
                  {field.options.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type={field.type || 'text'}
                  value={values[field.name] || ''}
                  onChange={(e) => onChange(field.name, e.target.value)}
                  className={styles.modalInput}
                  placeholder={field.placeholder || ''}
                />
              )}
            </label>
          ))}
        </div>
        
        <div className={styles.modalFooter}>
          <button onClick={onSubmit} className={styles.saveButton}>
            {submitText}
          </button>
          <button onClick={onClose} className={styles.cancelButton}>
            {cancelText}
          </button>
        </div>
      </div>
    </div>
  );
};

UniversalModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  title: PropTypes.string.isRequired,
  fields: PropTypes.arrayOf(
    PropTypes.shape({
      name: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      type: PropTypes.string,
      placeholder: PropTypes.string,
      options: PropTypes.arrayOf(
        PropTypes.shape({
          value: PropTypes.string.isRequired,
          label: PropTypes.string.isRequired
        })
      )
    })
  ).isRequired,
  values: PropTypes.object.isRequired,
  onChange: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
  submitText: PropTypes.string,
  cancelText: PropTypes.string
};

export default UniversalModal;