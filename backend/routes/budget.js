const express = require('express');
const Budget = require('../models/Budget');
const Expense = require('../models/Expense');
const protect = require('../middleware/authMiddleware');
const router = express.Router();
router.use(protect);

router.get('/', async (req, res) => {
  try {
    const month = Number(req.query.month) || new Date().getMonth() + 1;
    const year = Number(req.query.year) || new Date().getFullYear();
    const budgets = await Budget.find({ user: req.user.id, month, year }).sort({ category: 1 });
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 1);
    const spend = await Expense.aggregate([
      { $match: { user: new (require('mongoose').Types.ObjectId)(req.user.id), category: { $in: ['debit', 'Debit'] }, date: { $gte: start, $lt: end } } },
      { $group: { _id: '$subcategory', spent: { $sum: '$amount' } } }
    ]);
    const spentMap = Object.fromEntries(spend.map(x => [x._id || 'Other', x.spent]));
    res.json(budgets.map(b => ({ ...b.toObject(), spent: spentMap[b.category] || 0, remaining: b.amount - (spentMap[b.category] || 0) })));
  } catch (e) { console.error(e); res.status(500).json({ message: 'Unable to load budgets.' }); }
});
router.post('/', async (req, res) => {
  try {
    const name = String(req.body.name || req.body.category || '').trim();
    const category = String(req.body.category || '').trim();
    const amount = Number(req.body.amount);
    const month = Number(req.body.month) || new Date().getMonth() + 1;
    const year = Number(req.body.year) || new Date().getFullYear();
    if (!name || !category || !Number.isFinite(amount) || amount <= 0 || month < 1 || month > 12 || year < 2000) return res.status(400).json({ message: 'Provide a category, valid amount, month and year.' });
    const budget = await Budget.findOneAndUpdate({ user: req.user.id, category, month, year }, { name, category, amount, month, year, user: req.user.id }, { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true });
    res.status(201).json({ budget });
  } catch (e) { console.error(e); res.status(500).json({ message: 'Unable to save budget.' }); }
});
router.delete('/:id', async (req, res) => {
  const result = await Budget.findOneAndDelete({ _id: req.params.id, user: req.user.id });
  if (!result) return res.status(404).json({ message: 'Budget not found.' });
  res.json({ message: 'Budget deleted.' });
});
module.exports = router;
