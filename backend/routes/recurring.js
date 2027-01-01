const express = require('express');
const RecurringTransaction = require('../models/RecurringTransaction');
const Expense = require('../models/Expense');
const protect = require('../middleware/authMiddleware');
const router = express.Router();
router.use(protect);
router.get('/', async (req, res) => {
  const rows = await RecurringTransaction.find({ user: req.user.id }).sort({ nextDate: 1 });
  res.json(rows);
});
router.post('/', async (req, res) => {
  try {
    const title = String(req.body.title || '').trim();
    const amount = Number(req.body.amount);
    const category = String(req.body.category || '').toLowerCase();
    const frequency = req.body.frequency || 'monthly';
    const nextDate = new Date(req.body.nextDate);
    if (!title || !Number.isFinite(amount) || amount <= 0 || !['credit', 'debit'].includes(category) || !['weekly', 'monthly', 'yearly'].includes(frequency) || Number.isNaN(nextDate.getTime())) return res.status(400).json({ message: 'Provide valid recurring transaction details.' });
    const row = await RecurringTransaction.create({ title, amount, category, subcategory: req.body.subcategory || 'Other', frequency, nextDate, user: req.user.id });
    res.status(201).json({ recurring: row });
  } catch (e) { console.error(e); res.status(500).json({ message: 'Unable to save recurring transaction.' }); }
});
router.patch('/:id', async (req, res) => {
  const row = await RecurringTransaction.findOne({ _id: req.params.id, user: req.user.id });
  if (!row) return res.status(404).json({ message: 'Recurring transaction not found.' });
  if (typeof req.body.active === 'boolean') row.active = req.body.active;
  await row.save();
  res.json({ recurring: row });
});
router.delete('/:id', async (req, res) => {
  const row = await RecurringTransaction.findOneAndDelete({ _id: req.params.id, user: req.user.id });
  if (!row) return res.status(404).json({ message: 'Recurring transaction not found.' });
  res.json({ message: 'Recurring transaction deleted.' });
});
// Explicit user-triggered processing; unique day key prevents duplicate posting on repeat requests.
router.post('/process-due', async (req, res) => {
  try {
    const now = new Date();
    const due = await RecurringTransaction.find({ user: req.user.id, active: true, nextDate: { $lte: now } });
    const created = [];
    for (const item of due) {
      let guard = 0;
      while (item.nextDate <= now && guard < 24) {
        const occurrence = new Date(item.nextDate);
        const key = occurrence.toISOString().slice(0, 10);
        if (item.lastCreatedFor !== key) {
          const exists = await Expense.findOne({ user: req.user.id, recurringSource: item._id, recurringOccurrence: key });
          if (!exists) {
            const tx = await Expense.create({ title: item.title, amount: item.amount, category: item.category, subcategory: item.subcategory, date: occurrence, user: req.user.id, recurringSource: item._id, recurringOccurrence: key });
            created.push(tx);
          }
          item.lastCreatedFor = key;
        }
        const next = new Date(item.nextDate);
        if (item.frequency === 'weekly') {
          next.setDate(next.getDate() + 7);
        } else if (item.frequency === 'monthly') {
          const preferredDay = next.getDate();
          next.setDate(1);
          next.setMonth(next.getMonth() + 1);
          const lastDay = new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate();
          next.setDate(Math.min(preferredDay, lastDay));
        } else if (item.frequency === 'yearly') {
          const preferredMonth = next.getMonth();
          const preferredDay = next.getDate();
          next.setDate(1);
          next.setFullYear(next.getFullYear() + 1);
          next.setMonth(preferredMonth);
          const lastDay = new Date(next.getFullYear(), preferredMonth + 1, 0).getDate();
          next.setDate(Math.min(preferredDay, lastDay));
        }
        item.nextDate = next;
        guard += 1;
      }
      await item.save();
    }
    res.json({ createdCount: created.length, message: `${created.length} due transaction(s) processed.` });
  } catch (e) { console.error(e); res.status(500).json({ message: 'Unable to process recurring transactions.' }); }
});
module.exports = router;
