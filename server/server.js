// server.js
const express = require('express');
const dotenv = require('dotenv');
const connectDB = require('./db');
const Goal = require('./models/Goal');
const User = require('./models/User');
const Balance = require('./models/Balance');
const Transaction = require('./models/Transaction');
const cors = require('cors');

dotenv.config();

const app = express();
connectDB();

app.use(express.json());
app.use(cors({ origin: 'http://localhost:3000' }));

// Middleware для извлечения userId
const authMiddleware = async (req, res, next) => {
  const userId = req.body.userId || req.headers['user-id'];
  if (!userId) return res.status(401).json({ message: 'Не указан userId' });
  req.userId = userId;
  next();
};

// Регистрация
app.post('/api/register', async (req, res) => {
  try {
    console.log('Получен запрос на регистрацию:', req.body);
    const { email, password, username } = req.body;
    if (!email || !password || !username) {
      return res.status(400).json({ message: 'Все поля обязательны' });
    }
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Пользователь уже существует' });
    }
    const user = new User({ email, password, username });
    await user.save();

    // Создаем пустую запись баланса для нового пользователя
    const balance = new Balance({
      userId: user._id,
      cash: { total: 0, subcategories: [] },
      creditCards: { total: 0, subcategories: [] },
      otherAssets: { total: 0, subcategories: [] },
    });
    await balance.save();
    console.log('Запись баланса создана:', balance);

    console.log('Пользователь зарегистрирован:', user);
    res.status(201).json({ user: { id: user._id, username, email } });
  } catch (error) {
    console.error('Ошибка регистрации:', error);
    res.status(500).json({ message: 'Ошибка регистрации: ' + error.message });
  }
});

// Вход
app.post('/api/login', async (req, res) => {
  try {
    console.log('Получен запрос на вход:', req.body);
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || user.password !== password) {
      return res.status(401).json({ message: 'Неверные данные' });
    }
    console.log('Пользователь вошел:', user);
    res.json({ user: { id: user._id, username: user.username, email } });
  } catch (error) {
    console.error('Ошибка входа:', error);
    res.status(500).json({ message: 'Ошибка входа: ' + error.message });
  }
});

app.get('/api/balance', authMiddleware, async (req, res) => {
  try {
    let balance = await Balance.findOne({ userId: req.userId });
    if (!balance) {
      balance = new Balance({
        userId: req.userId,
        cash: { total: 0, subcategories: [] },
        creditCards: { total: 0, subcategories: [] },
        otherAssets: { total: 0, subcategories: [] },
      });
      await balance.save();
      console.log('Создана новая запись баланса:', balance);
    }

    ['cash', 'creditCards', 'otherAssets'].forEach(category => {
      balance[category].subcategories = balance[category].subcategories.map(sub => ({
        ...sub.toObject(),
        currency: sub.currency || 'USD',
      }));
    });

    res.json(balance);
  } catch (error) {
    console.error('Ошибка получения баланса:', error);
    res.status(500).json({ message: 'Ошибка сервера при получении баланса' });
  }
});

app.put('/api/balance', authMiddleware, async (req, res) => {
  try {
    const { category, subcategoryName, amount, currency, action, subcategoryId } = req.body;
    console.log('Полученные данные:', { currency, amount });

    let balance = await Balance.findOne({ userId: req.userId });
    if (!balance) {
      balance = new Balance({ userId: req.userId });
    }

    let parsedAmount = parseFloat(amount) || 0;

    if (action === 'delete' && subcategoryId) {
      balance[category].subcategories = balance[category].subcategories.filter(
        sub => sub._id.toString() !== subcategoryId
      );
    } else if (subcategoryId) {
      const subIndex = balance[category].subcategories.findIndex(
        sub => sub._id.toString() === subcategoryId
      );
      if (subIndex !== -1) {
        balance[category].subcategories[subIndex] = {
          name: subcategoryName,
          amount: parsedAmount,
          currency: currency || 'USD',
        };
      }
    } else {
      balance[category].subcategories.push({
        name: subcategoryName,
        amount: parsedAmount,
        currency: currency || 'USD',
      });
    }

    balance[category].total = balance[category].subcategories.reduce(
      (sum, sub) => sum + sub.amount,
      0
    );

    const updatedBalance = await balance.save();
    console.log('Сохранённый баланс:', updatedBalance);
    res.json(updatedBalance);
  } catch (error) {
    console.error('Ошибка:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

app.get('/api/goals', authMiddleware, async (req, res) => {
  try {
    const goals = await Goal.find({ userId: req.userId });
    res.json(goals);
  } catch (error) {
    res.status(500).json({ message: 'Ошибка сервера при получении целей' });
  }
});

app.post('/api/goals', authMiddleware, async (req, res) => {
  console.log('Запрос POST /api/goals, данные:', req.body);
  const { goalName, remainingAmount, collectedAmount } = req.body;
  if (!goalName || remainingAmount === undefined || collectedAmount === undefined) {
    console.log('Ошибка: все поля обязательны');
    return res.status(400).json({ message: 'Все поля обязательны для заполнения' });
  }
  const goal = new Goal({
    goalName,
    remainingAmount: parseFloat(remainingAmount),
    collectedAmount: parseFloat(collectedAmount),
    userId: req.userId,
  });
  try {
    const newGoal = await goal.save();
    console.log('Цель сохранена:', newGoal);
    res.status(201).json(newGoal);
  } catch (error) {
    console.error('Ошибка при сохранении:', error);
    res.status(400).json({ message: 'Ошибка при создании цели' });
  }
});

app.put('/api/goals/:id', authMiddleware, async (req, res) => {
  try {
    const { goalName, remainingAmount, collectedAmount } = req.body;
    console.log('Полученные данные (PUT):', { goalName, remainingAmount, collectedAmount });

    const updateData = {};
    if (goalName) updateData.goalName = goalName;
    if (remainingAmount !== undefined) {
      const parsedRemainingAmount = parseFloat(remainingAmount);
      if (isNaN(parsedRemainingAmount)) {
        return res.status(400).json({ message: 'Сумма "Уже есть" должна быть числовым значением' });
      }
      updateData.remainingAmount = parsedRemainingAmount;
    }
    if (collectedAmount !== undefined) {
      const parsedCollectedAmount = parseFloat(collectedAmount);
      if (isNaN(parsedCollectedAmount)) {
        return res.status(400).json({ message: 'Общая сумма должна быть числовым значением' });
      }
      updateData.collectedAmount = parsedCollectedAmount;
    }

    if (updateData.remainingAmount !== undefined && updateData.collectedAmount !== undefined) {
      if (updateData.remainingAmount > updateData.collectedAmount) {
        console.log('Ошибка: сумма "Уже есть" не может превышать общую сумму');
        return res.status(400).json({ message: 'Сумма "Уже есть" не может превышать общую сумму' });
      }
    }

    const updatedGoal = await Goal.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!updatedGoal) {
      return res.status(404).json({ message: 'Цель не найдена или не принадлежит пользователю' });
    }

    console.log('Цель после обновления:', updatedGoal);
    res.json(updatedGoal);
  } catch (error) {
    console.error('Ошибка при обновлении:', error);
    res.status(400).json({ message: 'Ошибка при обновлении цели' });
  }
});

app.delete('/api/goals/:id', authMiddleware, async (req, res) => {
  try {
    const goal = await Goal.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!goal) {
      return res.status(404).json({ message: 'Цель не найдена или не принадлежит пользователю' });
    }
    console.log('Цель удалена:', goal);
    res.status(204).send();
  } catch (error) {
    console.error('Ошибка при удалении:', error);
    res.status(400).json({ message: 'Ошибка при удалении цели' });
  }
});

app.get('/api/transactions', authMiddleware, async (req, res) => {
  try {
    const transactions = await Transaction.find({ userId: req.userId });
    res.json(transactions);
  } catch (error) {
    console.error('Ошибка получения транзакций:', error);
    res.status(500).json({ message: 'Ошибка сервера при получении транзакций' });
  }
});

app.post('/api/transactions', authMiddleware, async (req, res) => {
  try {
    const { type, category, amount, createdAt, amountHistory } = req.body;
    if (!type || !category || !amount) {
      return res.status(400).json({ message: 'Все поля обязательны' });
    }

    const transaction = new Transaction({
      userId: req.userId,
      type,
      category,
      amount: parseFloat(amount),
      createdAt: createdAt || new Date(),
      amountHistory: amountHistory || [
        {
          amount: parseFloat(amount),
          date: createdAt || new Date(),
        },
      ],
    });

    const newTransaction = await transaction.save();
    console.log('Транзакция создана:', newTransaction);
    res.status(201).json(newTransaction);
  } catch (error) {
    console.error('Ошибка добавления транзакции:', error);
    res.status(500).json({ message: 'Ошибка сервера при добавлении транзакции' });
  }
});

app.put('/api/transactions/:id', authMiddleware, async (req, res) => {
  try {
    const { type, category, amount, amountHistory } = req.body;
    const transaction = await Transaction.findOne({ _id: req.params.id, userId: req.userId });
    if (!transaction) {
      return res.status(404).json({ message: 'Транзакция не найдена или не принадлежит пользователю' });
    }

    transaction.type = type || transaction.type;
    transaction.category = category || transaction.category;
    transaction.amount = parseFloat(amount) || transaction.amount;
    transaction.updatedAt = new Date();

    if (amountHistory) {
      transaction.amountHistory = amountHistory;
    } else {
      transaction.amountHistory = [
        {
          amount: transaction.amount,
          date: new Date(),
        },
      ];
    }

    const updatedTransaction = await transaction.save();
    console.log('Транзакция обновлена:', updatedTransaction);
    res.json(updatedTransaction);
  } catch (error) {
    console.error('Ошибка при обновлении транзакции:', error);
    res.status(400).json({ message: 'Ошибка при обновлении транзакции' });
  }
});

app.delete('/api/transactions/:id', authMiddleware, async (req, res) => {
  try {
    const transaction = await Transaction.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId,
    });
    if (!transaction) {
      console.log(`Транзакция с ID ${req.params.id} не найдена для пользователя ${req.userId}`);
      return res.status(404).json({ message: 'Транзакция не найдена или не принадлежит пользователю' });
    }
    console.log('Транзакция удалена:', transaction);
    res.status(204).send();
  } catch (error) {
    console.error('Ошибка удаления транзакции:', error);
    res.status(500).json({ message: 'Ошибка сервера при удалении транзакции' });
  }
});

app.listen(5000, () => {
  console.log('Server running on port 5000');
});