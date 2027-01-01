const express = require('express');
const Expense = require('../models/Expense');
const protect = require('../middleware/authMiddleware');
const router = express.Router();
router.use(protect);
router.get('/overview', async (req, res) => {
  try {
    const end = new Date();
    const start = new Date(end.getFullYear(), end.getMonth() - 11, 1);
    const rows = await Expense.find({ user: req.user.id, date: { $gte: start, $lte: end } }).sort({ date: 1 });
    const monthly = new Map();
    const categories = new Map();
    let income = 0; let expenses = 0;
    rows.forEach(row => {
      const type = String(row.category).toLowerCase();
      const amount = Number(row.amount) || 0;
      const d = new Date(row.date);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (!monthly.has(key)) monthly.set(key, { month: key, income: 0, expenses: 0 });
      if (type === 'credit') { income += amount; monthly.get(key).income += amount; }
      if (type === 'debit') { expenses += amount; monthly.get(key).expenses += amount; const cat = row.subcategory || 'Other'; categories.set(cat, (categories.get(cat) || 0) + amount); }
    });
    res.json({ income, expenses, balance: income - expenses, monthly: [...monthly.values()], categories: [...categories].map(([category, amount]) => ({ category, amount })).sort((a,b) => b.amount-a.amount) });
  } catch (e) { console.error(e); res.status(500).json({ message: 'Unable to build report.' }); }
});
module.exports = router;
