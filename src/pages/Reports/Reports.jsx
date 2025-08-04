import React, { useEffect, useMemo, useState, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { PieChart, Pie, Cell, Tooltip } from 'recharts';
import { setTransactions } from '../../redux/transactionSlice';
import styles from '../../styles/Reports.module.css';

const Reports = () => {
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { displayCurrency } = useSelector((state) => state.currency);
  const { transactions } = useSelector((state) => state.transactions);

  const [chartType, setChartType] = useState('expense');
  const [chartSize, setChartSize] = useState({
    width: 600,
    height: 450, // Уменьшаем высоту, чтобы убрать лишнее пространство
    innerRadius: 100,
    outerRadius: 200,
  });

  const chartWrapperRef = useRef(null);

  const exchangeRates = {
    USD: 1,
    EUR: 0.92,
    RUB: 97.5,
    BYN: 3.27,
  };

  const convertFromUSD = (amount, targetCurrency) => {
    const converted = amount * (exchangeRates[targetCurrency] || 1);
    return Math.round(converted * 100) / 100;
  };

  const getCurrencySymbol = (currency) => {
    const symbols = {
      USD: '$',
      EUR: '€',
      RUB: '₽',
      BYN: 'Br',
    };
    return symbols[currency] || currency;
  };

  const fetchTransactions = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/transactions', {
        headers: { 'user-id': user.id },
      });
      if (!response.ok) {
        throw new Error('Ошибка при получении транзакций: ' + response.statusText);
      }
      const data = await response.json();
      if (Array.isArray(data)) {
        dispatch(setTransactions(data));
      } else {
        console.error('Данные транзакций не являются массивом:', data);
        dispatch(setTransactions([]));
      }
    } catch (error) {
      console.error('Ошибка получения транзакций:', error);
      dispatch(setTransactions([]));
    }
  };

  useEffect(() => {
    if (isAuthenticated && user?.id) {
      fetchTransactions();
    }
  }, [isAuthenticated, user, dispatch]);

  useEffect(() => {
    const handleResize = () => {
      if (chartWrapperRef.current) {
        const containerWidth = chartWrapperRef.current.offsetWidth;
        const containerHeight = chartWrapperRef.current.offsetHeight || window.innerHeight - 100;
        let width, height, innerRadius, outerRadius;

        if (containerWidth <= 300) {
          width = containerWidth;
          height = containerWidth * 0.75; // Уменьшаем высоту относительно ширины
          innerRadius = 50;
          outerRadius = 100;
        } else if (containerWidth <= 400) {
          width = containerWidth;
          height = containerWidth * 0.75;
          innerRadius = 70;
          outerRadius = 130;
        } else {
          width = containerWidth;
          height = containerWidth * 0.75; // Уменьшаем высоту для больших экранов
          innerRadius = 100;
          outerRadius = 200;
        }

        setChartSize({
          width,
          height,
          innerRadius,
          outerRadius,
        });
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const getApplicableAmount = (transaction, startDate, endDate) => {
    const createdAt = new Date(transaction.createdAt);
    const history = transaction.amountHistory || [];
    const sortedHistory = [...history].sort((a, b) => new Date(a.date) - new Date(b.date));

    let totalChange = 0;

    if (createdAt >= startDate && createdAt <= endDate) {
      totalChange += transaction.amount;
    }

    for (let i = 0; i < sortedHistory.length; i++) {
      const entryDate = new Date(sortedHistory[i].date);
      if (entryDate >= startDate && entryDate <= endDate) {
        const newAmount = sortedHistory[i].amount;
        let oldAmount;

        if (i === 0) {
          oldAmount = transaction.amount;
        } else {
          oldAmount = sortedHistory[i - 1].amount;
        }

        const difference = newAmount - oldAmount;
        totalChange += difference;
      }
    }

    return totalChange;
  };

  const weeklyExpenseData = useMemo(() => {
    const today = new Date();
    const dayOfWeek = today.getDay(); // 0 = воскресенье, 1 = понедельник, ..., 6 = суббота
    const daysUntilSunday = dayOfWeek === 0 ? 0 : 7 - dayOfWeek; // Дни до воскресенья
    const monday = new Date(today);
    monday.setDate(today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1)); // Переход к понедельнику
    const sunday = new Date(today);
    sunday.setDate(today.getDate() + daysUntilSunday); // Переход к воскресенью
  
    const weeklyExpenses = transactions
      .filter((transaction) => {
        const createdAt = new Date(transaction.createdAt);
        const hasUpdatesInPeriod = (transaction.amountHistory || []).some(
          (entry) => {
            const entryDate = new Date(entry.date);
            return entryDate >= monday && entryDate <= sunday;
          }
        );
        return (
          transaction.type === 'expense' &&
          (createdAt >= monday || hasUpdatesInPeriod)
        );
      })
      .reduce((acc, transaction) => {
        const amount = getApplicableAmount(transaction, monday, sunday);
        const amountInDisplayCurrency = convertFromUSD(amount, displayCurrency);
        if (amountInDisplayCurrency > 0) {
          acc[transaction.category] = (acc[transaction.category] || 0) + amountInDisplayCurrency;
        }
        return acc;
      }, {});
  
    const total = Object.values(weeklyExpenses).reduce((sum, amount) => sum + amount, 0);
    const data = Object.entries(weeklyExpenses).map(([category, amount]) => ({
      name: category,
      value: amount,
      percentage: total > 0 ? ((amount / total) * 100).toFixed(0) : 0,
    }));
  
    return { data, total, startDate: monday, endDate: sunday };
  }, [transactions, displayCurrency]);
  
  const weeklyIncomeData = useMemo(() => {
    const today = new Date();
    const dayOfWeek = today.getDay(); // 0 = воскресенье, 1 = понедельник, ..., 6 = суббота
    const daysUntilSunday = dayOfWeek === 0 ? 0 : 7 - dayOfWeek; // Дни до воскресенья
    const monday = new Date(today);
    monday.setDate(today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1)); // Переход к понедельнику
    const sunday = new Date(today);
    sunday.setDate(today.getDate() + daysUntilSunday); // Переход к воскресенью
  
    const weeklyIncomes = transactions
      .filter((transaction) => {
        const createdAt = new Date(transaction.createdAt);
        const hasUpdatesInPeriod = (transaction.amountHistory || []).some(
          (entry) => {
            const entryDate = new Date(entry.date);
            return entryDate >= monday && entryDate <= sunday;
          }
        );
        return (
          transaction.type === 'income' &&
          (createdAt >= monday || hasUpdatesInPeriod)
        );
      })
      .reduce((acc, transaction) => {
        const amount = getApplicableAmount(transaction, monday, sunday);
        const amountInDisplayCurrency = convertFromUSD(amount, displayCurrency);
        if (amountInDisplayCurrency > 0) {
          acc[transaction.category] = (acc[transaction.category] || 0) + amountInDisplayCurrency;
        }
        return acc;
      }, {});
  
    const total = Object.values(weeklyIncomes).reduce((sum, amount) => sum + amount, 0);
    const data = Object.entries(weeklyIncomes).map(([category, amount]) => ({
      name: category,
      value: amount,
      percentage: total > 0 ? ((amount / total) * 100).toFixed(0) : 0,
    }));
  
    return { data, total, startDate: monday, endDate: sunday };
  }, [transactions, displayCurrency]);

  const COLORS = [
    '#036280',
    '#806491',
    '#378BA4',
    '#B9848C',
    '#ce99cb',
    '#B5C6B8',
    '#8FA2CA',
    '#63898C',
    '#8689AC',
    '#587099',
  ];

  const chartData = chartType === 'expense' ? weeklyExpenseData : weeklyIncomeData;

  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, index }) => {
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text
        x={x}
        y={y}
        fill="#000000"
        textAnchor="middle"
        dominantBaseline="central"
        className={styles.chartPercentageLabel}
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  const handleChartClick = () => {
    setChartType((prevType) => (prevType === 'expense' ? 'income' : 'expense'));
  };

  if (!isAuthenticated || !user?.id) {
    return (
      <div className={styles.reportsContainer}>
        <h1>Отчёт</h1>
        <p>Пожалуйста, войдите или зарегистрируйтесь, чтобы увидеть отчёт.</p>
      </div>
    );
  }

  return (
    <div className={styles.reportsContainer}>
      <h1>Отчёт</h1>
      <div className={styles.dateRange}>
        <span>
          {chartData.startDate.toLocaleDateString('ru-RU', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          })}
        </span>
        <span>→</span>
        <span>
          {chartData.endDate.toLocaleDateString('ru-RU', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          })}
        </span>
      </div>

      {chartData.data.length > 0 ? (
        <div className={styles.chartContainer}>
          <div className={styles.chartWrapper} ref={chartWrapperRef}>
            <PieChart width={chartSize.width} height={chartSize.height}>
              <Pie
                data={chartData.data}
                cx="50%"
                cy={chartSize.outerRadius + 20} // Смещаем центр диаграммы вверх
                innerRadius={chartSize.innerRadius}
                outerRadius={chartSize.outerRadius}
                fill="#8884d8"
                paddingAngle={2}
                dataKey="value"
                label={renderCustomizedLabel}
                labelLine={false}
              >
                {chartData.data.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                    stroke="#ffffff"
                    strokeWidth={2}
                  />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) =>
                  `${value.toLocaleString()} ${getCurrencySymbol(displayCurrency)}`
                }
              />
              <circle
                cx="50%"
                cy={chartSize.outerRadius + 20} // Смещаем центральный круг
                r={chartSize.innerRadius - 10}
                fill="#a3c7d6"
              />
              <text
                x="50%"
                y={chartSize.outerRadius + 20} // Смещаем текст
                textAnchor="middle"
                dominantBaseline="middle"
                className={styles.chartCenterText}
                onClick={handleChartClick}
                style={{ cursor: 'pointer' }}
              >
                <tspan x="50%" dy="-0.5em">
                  {chartData.total.toLocaleString()}{' '}
                  {getCurrencySymbol(displayCurrency)}
                </tspan>
                <tspan x="50%" dy="1.2em">
                  {chartType === 'expense' ? 'РАСХОДЫ' : 'ДОХОДЫ'}
                </tspan>
              </text>
            </PieChart>
          </div>
          <div className={styles.customLegend}>
            <h2 className={styles.legendTitle}>
              {chartType === 'expense' ? 'Распределение расходов' : 'Распределение доходов'}
            </h2>
            {chartData.data.map((entry, index) => (
              <div key={entry.name} className={styles.legendItem}>
                <div className={styles.legendLeft}>
                  <span
                    className={styles.legendColor}
                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  ></span>
                  <span className={styles.legendCategory}>
                    {entry.name}
                  </span>
                  <span className={styles.legendPercentage}>
                    ({entry.percentage}%)
                  </span>
                </div>
                <span className={styles.legendValue}>
                  {entry.value.toLocaleString()} {getCurrencySymbol(displayCurrency)}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p>
          Нет данных о {chartType === 'expense' ? 'расходах' : 'доходах'} за текущую неделю.
        </p>
      )}
    </div>
  );
};

export default Reports;