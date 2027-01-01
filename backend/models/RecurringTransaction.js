const mongoose = require('mongoose');
const recurringSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  amount: { type: Number, required: true, min: 0.01 },
  category: { type: String, required: true, enum: ['credit', 'debit'] },
  subcategory: { type: String, default: 'Other', trim: true },
  frequency: { type: String, enum: ['weekly', 'monthly', 'yearly'], default: 'monthly' },
  nextDate: { type: Date, required: true },
  active: { type: Boolean, default: true },
  lastCreatedFor: { type: String, default: null },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true }
}, { timestamps: true });
module.exports = mongoose.models.RecurringTransaction || mongoose.model('RecurringTransaction', recurringSchema);
