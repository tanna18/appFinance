import { createSlice } from '@reduxjs/toolkit';

const themeSlice = createSlice({
  name: 'theme',
  initialState: {
    theme: 'light' // Всегда начинаем со светлой темы
  },
  reducers: {
    setTheme: (state, action) => {
      state.theme = action.payload;
    },
    toggleTheme: (state) => {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
      // Обновляем DOM
      document.documentElement.classList.remove('light', 'dark');
      document.documentElement.classList.add(state.theme);
      document.documentElement.setAttribute('data-theme', state.theme);
      // Сохраняем в localStorage (если нужно)
      localStorage.setItem('theme', state.theme);
    }
  }
});

export const { setTheme, toggleTheme } = themeSlice.actions;
export default themeSlice.reducer;