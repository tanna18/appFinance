import React, { useEffect } from "react";
import { useLocation, matchPath } from "react-router-dom";
import { useDispatch } from "react-redux";
import AppRoutes from "../../Routes/Routes";
import Header from "../Header/Header";
import Footer from "../Footer/Footer";
import styles from "../../styles/App.module.css";
import { ROUTES } from "../../utils/routes";
import { setTheme } from "../../redux/themeSlice";

const App = () => {
  const location = useLocation();
  const dispatch = useDispatch();
  const shouldHideHeaderFooter = 
    matchPath(ROUTES.LOGIN, location.pathname) || 
    matchPath(ROUTES.REGISTER, location.pathname) ||

    !Object.values(ROUTES).some(route => 
      route !== ROUTES.ERROR && matchPath(route, location.pathname)
    );

    useEffect(() => {
      dispatch(setTheme('light'));
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
      document.documentElement.setAttribute('data-theme', 'light');
    }, [dispatch]);

  return (
    <div className={styles.shell}>
      {!shouldHideHeaderFooter && <Header />}
      <div className={styles.contentWrapper}>
        <div className={styles.mainContent}>
          <AppRoutes />
        </div>
        {!shouldHideHeaderFooter && <Footer />}
      </div>
    </div>
  );
};

export default App;