const express = require('express');
const Budget = require('../models/Budget');
const Expense = require('../models/Expense');
const RecurringTransaction = require('../models/RecurringTransaction');
const protect = require('../middleware/authMiddleware');
const router = express.Router();
router.use(protect);
router.get('/', async (req, res) => {
  try {
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();
    const [budgets, recurring] = await Promise.all([
      Budget.find({ user: req.user.id, month, year }),
      RecurringTransaction.find({ user: req.user.id, active: true }).sort({ nextDate: 1 })
    ]);
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 1);
    const spends = await Expense.aggregate([
      { $match: { user: new (require('mongoose').Types.ObjectId)(req.user.id), category: { $in: ['debit', 'Debit'] }, date: { $gte: start, $lt: end } } },
      { $group: { _id: '$subcategory', total: { $sum: '$amount' } } }
    ]);
    const spendMap = Object.fromEntries(spends.map(x => [x._id || 'Other', x.total]));
    const notifications = [];
    budgets.forEach(b => {
      const spent = spendMap[b.category] || 0;
      const percent = b.amount ? spent / b.amount * 100 : 0;
      if (percent >= 80) notifications.push({ id: `budget-${b._id}`, type: percent >= 100 ? 'danger' : 'warning', title: percent >= 100 ? `${b.category} budget exceeded` : `${b.category} budget almost used`, message: `${Math.round(percent)}% used: ₹${Math.round(spent).toLocaleString('en-IN')} of ₹${Math.round(b.amount).toLocaleString('en-IN')}.` });
    });
    recurring.filter(r => r.nextDate <= new Date(now.getTime() + 7 * 86400000)).forEach(r => notifications.push({ id: `recurring-${r._id}`, type: 'info', title: 'Recurring transaction coming up', message: `${r.title} · ₹${r.amount.toLocaleString('en-IN')} · ${new Date(r.nextDate).toLocaleDateString('en-IN')}` }));
    res.json(notifications);
  } catch (e) { console.error(e); res.status(500).json({ message: 'Unable to load notifications.' }); }
});
module.exports = router;
