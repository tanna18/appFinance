import React from 'react';
import PropTypes from 'prop-types';
import { useSelector } from 'react-redux';
import styles from '../../styles/BudgetChart.module.css';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const getCurrencySymbol = (currency) => {
  const symbols = {
    USD: '$',
    EUR: '€',
    RUB: '₽',
    BYN: 'Br',
  };
  return symbols[currency] || currency;
};

const CustomTooltip = ({ active, payload, label }) => {
  const { displayCurrency } = useSelector((state) => state.currency);
  const theme = useSelector((state) => state.theme.theme);

  if (active && payload && payload.length) {
    return (
      <div className={`${styles.customTooltip} ${theme === 'dark' ? styles.darkTooltip : ''}`}>
        <p className={styles.tooltipLabel}>{label}</p>
        {payload.map((entry) => (
          <p key={entry.name} style={{ color: entry.color }}>
            {entry.name === 'expense' ? 'Расходы' : 'Доходы'}: {Math.abs(entry.value).toLocaleString()} {getCurrencySymbol(displayCurrency)}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const BudgetChart = ({ chartData }) => {
  const { displayCurrency } = useSelector((state) => state.currency);
  const theme = useSelector((state) => state.theme.theme);

  const getWeekData = () => {
    const today = new Date();
    const currentDay = today.getDay();
    const daysToMonday = currentDay === 0 ? 6 : currentDay - 1;
    const monday = new Date(today);
    monday.setDate(today.getDate() - daysToMonday);

    const weekData = Array.from({ length: 7 }, (_, i) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + i);
      const dateString = date.toLocaleDateString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
      });
      
      const existingData = chartData.find(item => item.date === dateString) || {};
      
      return {
        date: dateString,
        income: existingData.income || 0,
        expense: existingData.expense || 0,
      };
    });

    return weekData;
  };

  const weekChartData = getWeekData();

  // Цвета для темной темы
  const darkThemeColors = {
    income: '#036280',  // Светло-оранжевый
    expense: '#806491', // Темно-оранжевый/красный
    text: '#e0e0e0',    // Светло-серый
    grid: '#5d6b7a',    // Серый для сетки
    axis: '#e0e0e0'     // Светло-серый для осей
  };

  // Цвета для светлой темы
  const lightThemeColors = {
    income: '#4d5095',  // Фиолетовый
    expense: '#85a8c8', // Голубой
    text: '#4d5095',    // Фиолетовый
    grid: '#e0e0e0',    // Светло-серый
    axis: '#4d5095'     // Фиолетовый
  };

  const colors = theme === 'dark' ? darkThemeColors : lightThemeColors;

  return (
    <div className={styles.chart}>
      <ResponsiveContainer width="100%" height={250}>
        <BarChart
          data={weekChartData}
          margin={{ top: 20, right: 20, left: 10, bottom: 10 }}
          barGap={8}
          barCategoryGap={10}
        >
          <CartesianGrid stroke={colors.grid} strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="date"
            stroke={colors.axis}
            interval={0}
            tick={{ fontSize: 12, fill: colors.text }}
            tickLine={false}
            axisLine={{ stroke: colors.grid }}
          />
          <YAxis
            stroke={colors.axis}
            tick={{ fontSize: 12, fill: colors.text }}
            tickLine={false}
            axisLine={{ stroke: colors.grid }}
            tickFormatter={(value) => `${value.toLocaleString()} ${getCurrencySymbol(displayCurrency)}`}
          />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="income" fill={colors.income} barSize={40} />
          <Bar dataKey="expense" fill={colors.expense} barSize={40} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

BudgetChart.propTypes = {
  chartData: PropTypes.arrayOf(
    PropTypes.shape({
      date: PropTypes.string.isRequired,
      expense: PropTypes.number.isRequired,
      income: PropTypes.number.isRequired,
    })
  ).isRequired,
};

export default BudgetChart;