// components/AuthForm.jsx
import React from "react";
import PropTypes from "prop-types"; // Импортируем PropTypes
import styles from "../../styles/Login.module.css";

const AuthForm = ({ fields, onSubmit, buttonText, error }) => {
  return (
    <form onSubmit={onSubmit}>
      {fields.map((field) => (
        <input
          key={field.name}
          type={field.type}
          name={field.name}
          value={field.value}
          onChange={field.onChange}
          placeholder={field.placeholder}
          className={styles.input}
        />
      ))}
      {error && <p className={styles.error}>{error}</p>}
      <button type="submit" className={styles.button}>
        {buttonText}
      </button>
    </form>
  );
};

// Добавляем валидацию пропсов
AuthForm.propTypes = {
  fields: PropTypes.arrayOf(
    PropTypes.shape({
      name: PropTypes.string.isRequired,
      type: PropTypes.string.isRequired,
      value: PropTypes.string.isRequired,
      onChange: PropTypes.func.isRequired,
      placeholder: PropTypes.string.isRequired,
    })
  ).isRequired, // fields — массив объектов с указанными свойствами
  onSubmit: PropTypes.func.isRequired, // onSubmit — функция
  buttonText: PropTypes.string.isRequired, // buttonText — строка
  error: PropTypes.string, // error — строка, необязательная
};

export default AuthForm;