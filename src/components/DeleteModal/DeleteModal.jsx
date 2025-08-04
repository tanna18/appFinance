import React from "react";
import PropTypes from "prop-types";
import styles from "../../styles/DeleteModal.module.css";

const DeleteModal = ({ isOpen, onClose, onConfirm, message }) => {
  if (!isOpen) return null;

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent}>
        <h2 className={styles.deleteMessage}>{message}</h2>
        <div className={styles.modalButtons}>
          <button className={styles.submitButton} onClick={onConfirm}>
            Да
          </button>
          <button className={styles.cancelButton} onClick={onClose}>
            Нет
          </button>
        </div>
      </div>
    </div>
  );
};

DeleteModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onConfirm: PropTypes.func.isRequired,
  message: PropTypes.string.isRequired,
};

export default DeleteModal;