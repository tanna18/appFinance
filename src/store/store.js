import { configureStore } from '@reduxjs/toolkit';
import goalReducer from '../redux/goalSlice';
import authReducer from '../redux/authSlice';
import currencyReducer from '../redux/currencySlice';
import transactionReducer from '../redux/transactionSlice'; 
import themeReducer from '../redux/themeSlice';

const loadAuthState = () => {
  const savedAuth = localStorage.getItem('auth');
  console.log('Saved auth from localStorage:', savedAuth);
  if (savedAuth) {
    const user = JSON.parse(savedAuth);
    console.log('Parsed user:', user);
    return {
      user,
      isAuthenticated: true,
    };
  }
  return {
    user: null,
    isAuthenticated: false,
  };
};

export const store = configureStore({
  reducer: {
    goals: goalReducer,
    auth: authReducer,
    currency: currencyReducer,
    transactions: transactionReducer, 
    theme: themeReducer,
  },
  preloadedState: {
    auth: loadAuthState(),
  },
});

console.log('Initial store state:', store.getState());