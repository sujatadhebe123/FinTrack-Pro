const mongoose = require('mongoose');

// `category` remains credit/debit for backwards compatibility with existing records.
const expenseSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  amount: { type: Number, required: true, min: 0.01 },
  category: { type: String, required: true, enum: ['credit', 'debit', 'Credit', 'Debit'] },
  subcategory: { type: String, trim: true, default: 'Other', maxlength: 60 },
  paymentMethod: { type: String, trim: true, default: 'Other', maxlength: 40 },
  notes: { type: String, trim: true, default: '', maxlength: 500 },
  recurringSource: { type: mongoose.Schema.Types.ObjectId, ref: 'RecurringTransaction', default: null },
  recurringOccurrence: { type: String, default: null },
  date: { type: Date, default: Date.now },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true }
}, { timestamps: true });

expenseSchema.index({ user: 1, date: -1 });
expenseSchema.index({ user: 1, recurringSource: 1, recurringOccurrence: 1 }, { unique: true, partialFilterExpression: { recurringSource: { $type: 'objectId' } } });
module.exports = mongoose.models.Expense || mongoose.model('Expense', expenseSchema);
