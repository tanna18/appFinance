import { createSlice } from '@reduxjs/toolkit';

const currencySlice = createSlice({
  name: 'currency',
  initialState: {
    displayCurrency: localStorage.getItem('displayCurrency') || 'USD', // Загружаем из localStorage
  },
  reducers: {
    setDisplayCurrency: (state, action) => {
      state.displayCurrency = action.payload;
      localStorage.setItem('displayCurrency', action.payload); // Сохраняем в localStorage
    },
  },
});

export const { setDisplayCurrency } = currencySlice.actions;
export default currencySlice.reducer;