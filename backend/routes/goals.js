const express = require('express');
const SavingsGoal = require('../models/SavingsGoal');
const protect = require('../middleware/authMiddleware');
const router = express.Router();
router.use(protect);
router.get('/', async (req, res) => {
  const goals = await SavingsGoal.find({ user: req.user.id }).sort({ createdAt: -1 });
  res.json(goals);
});
router.post('/', async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    const targetAmount = Number(req.body.targetAmount);
    const savedAmount = Number(req.body.savedAmount || 0);
    if (!name || !Number.isFinite(targetAmount) || targetAmount <= 0 || !Number.isFinite(savedAmount) || savedAmount < 0) return res.status(400).json({ message: 'Enter a goal name and valid target/saved amounts.' });
    const goal = await SavingsGoal.create({ name, targetAmount, savedAmount, targetDate: req.body.targetDate || null, user: req.user.id });
    res.status(201).json({ goal });
  } catch (e) { console.error(e); res.status(500).json({ message: 'Unable to create goal.' }); }
});
router.put('/:id', async (req, res) => {
  try {
    const updates = {};
    if (req.body.name !== undefined) updates.name = String(req.body.name).trim();
    if (req.body.targetAmount !== undefined) updates.targetAmount = Number(req.body.targetAmount);
    if (req.body.savedAmount !== undefined) updates.savedAmount = Number(req.body.savedAmount);
    if (req.body.targetDate !== undefined) updates.targetDate = req.body.targetDate || null;
    if (updates.targetAmount !== undefined && (!Number.isFinite(updates.targetAmount) || updates.targetAmount <= 0)) return res.status(400).json({ message: 'Target amount must be positive.' });
    if (updates.savedAmount !== undefined && (!Number.isFinite(updates.savedAmount) || updates.savedAmount < 0)) return res.status(400).json({ message: 'Saved amount cannot be negative.' });
    const goal = await SavingsGoal.findOneAndUpdate({ _id: req.params.id, user: req.user.id }, updates, { new: true, runValidators: true });
    if (!goal) return res.status(404).json({ message: 'Goal not found.' });
    res.json({ goal });
  } catch (e) { console.error(e); res.status(500).json({ message: 'Unable to update goal.' }); }
});
router.delete('/:id', async (req, res) => {
  const goal = await SavingsGoal.findOneAndDelete({ _id: req.params.id, user: req.user.id });
  if (!goal) return res.status(404).json({ message: 'Goal not found.' });
  res.json({ message: 'Goal deleted.' });
});
module.exports = router;
