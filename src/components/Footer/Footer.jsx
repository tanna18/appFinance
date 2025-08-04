import React from "react";
import styles from "../../styles/Footer.module.css";
import inst from "../../img/instagram1.png";
import whatsapp from "../../img/whatsApp1.png";
import tg from "../../img/tg1.png";

const Footer = () => {
  return (
    <div className={styles.footer}>
      <div className={styles.rights}>
        <p>@Все права защищены</p>
      </div>
      <div className={styles.socials}>
      <a href="https://fake-instagram.com" target="_blank" rel="noopener noreferrer">
          <img src={inst} alt="instagram" />
        </a>
        <a href="https://fake-whatsapp.com" target="_blank" rel="noopener noreferrer">
          <img src={whatsapp} alt="whatsapp" />
        </a>
        <a href="https://fake-telegram.com" target="_blank" rel="noopener noreferrer">
          <img src={tg} alt="tg" />
        </a>
      </div>
    </div>
  );
};

export default Footer;
