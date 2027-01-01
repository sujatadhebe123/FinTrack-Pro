const express = require('express');
const mongoose = require('mongoose');
const Expense = require('../models/Expense');
const protect = require('../middleware/authMiddleware');
const router = express.Router();
router.use(protect);

const validType = (value) => ['credit', 'debit'].includes(String(value || '').toLowerCase());
const cleanPayload = (body) => ({
  title: String(body.title || '').trim(),
  amount: Number(body.amount),
  category: String(body.category || '').toLowerCase(),
  subcategory: String(body.subcategory || 'Other').trim() || 'Other',
  paymentMethod: String(body.paymentMethod || 'Other').trim() || 'Other',
  notes: String(body.notes || '').trim(),
  date: body.date ? new Date(body.date) : new Date()
});

router.post('/', async (req, res) => {
  try {
    const payload = cleanPayload(req.body);
    if (!payload.title || payload.title.length > 120 || !Number.isFinite(payload.amount) || payload.amount <= 0 || !validType(payload.category) || Number.isNaN(payload.date.getTime())) {
      return res.status(400).json({ message: 'Enter a title, valid positive amount, transaction type and valid date.' });
    }
    const expense = await Expense.create({ ...payload, user: req.user.id });
    res.status(201).json({ message: 'Transaction added.', expense });
  } catch (error) {
    console.error(error); res.status(500).json({ message: 'Unable to save transaction.' });
  }
});

router.get('/', async (req, res) => {
  try {
    const { type, from, to, search, subcategory } = req.query;
    const query = { user: req.user.id };
    if (type && validType(type)) query.category = String(type).toLowerCase();
    if (subcategory) query.subcategory = String(subcategory);
    if (search) query.title = { $regex: String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
    if (from || to) {
      query.date = {};
      if (from) query.date.$gte = new Date(from);
      if (to) { const end = new Date(to); end.setHours(23, 59, 59, 999); query.date.$lte = end; }
    }
    const expenses = await Expense.find(query).sort({ date: -1, createdAt: -1 }).limit(1000);
    res.json(expenses);
  } catch (error) { console.error(error); res.status(500).json({ message: 'Unable to fetch transactions.' }); }
});

router.get('/summary', async (req, res) => {
  try {
    const rows = await Expense.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(req.user.id) } },
      { $group: { _id: { $toLower: '$category' }, total: { $sum: '$amount' }, count: { $sum: 1 } } }
    ]);
    const credit = rows.find(x => x._id === 'credit')?.total || 0;
    const debit = rows.find(x => x._id === 'debit')?.total || 0;
    res.json({ credit, debit, balance: credit - debit });
  } catch (error) { console.error(error); res.status(500).json({ message: 'Unable to calculate summary.' }); }
});

// Compatibility endpoint for older records created with capitalized transaction types.
router.put('/fix-category', async (req, res) => {
  try {
    const result = await Expense.updateMany(
      { user: req.user.id, category: { $in: ['Credit', 'Debit'] } },
      [{ $set: { category: { $toLower: '$category' } } }]
    );
    res.json({ message: 'Legacy transaction types normalized.', modifiedCount: result.modifiedCount });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to normalize legacy transaction types.' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid transaction ID.' });
    const payload = cleanPayload(req.body);
    if (!payload.title || !Number.isFinite(payload.amount) || payload.amount <= 0 || !validType(payload.category) || Number.isNaN(payload.date.getTime())) return res.status(400).json({ message: 'Please provide valid transaction details.' });
    const expense = await Expense.findOneAndUpdate({ _id: req.params.id, user: req.user.id }, payload, { new: true, runValidators: true });
    if (!expense) return res.status(404).json({ message: 'Transaction not found.' });
    res.json({ message: 'Transaction updated.', expense });
  } catch (error) { console.error(error); res.status(500).json({ message: 'Unable to update transaction.' }); }
});

router.delete('/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid transaction ID.' });
    const expense = await Expense.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!expense) return res.status(404).json({ message: 'Transaction not found.' });
    res.json({ message: 'Transaction deleted.' });
  } catch (error) { console.error(error); res.status(500).json({ message: 'Unable to delete transaction.' }); }
});

router.put('/fix-category/run', async (req, res) => {
  const result = await Expense.updateMany({ user: req.user.id, category: { $in: ['Credit', 'Debit'] } }, [{ $set: { category: { $toLower: '$category' } } }]);
  res.json({ message: 'Legacy transaction types normalized.', modifiedCount: result.modifiedCount });
});
module.exports = router;
