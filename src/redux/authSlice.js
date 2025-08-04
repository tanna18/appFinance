// redux/authSlice.js
import { createSlice } from '@reduxjs/toolkit';

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    isAuthenticated: false,
  },
  reducers: {
    setCredentials: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = true;
      localStorage.setItem('auth', JSON.stringify(action.payload));
      console.log('Set credentials:', action.payload); // Отладка
    },
    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      localStorage.removeItem('auth');
      console.log('Logged out'); // Отладка
    },
  },
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;