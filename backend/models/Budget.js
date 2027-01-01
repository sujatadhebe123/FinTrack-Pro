const mongoose = require('mongoose');
const budgetSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  category: { type: String, required: true, trim: true, maxlength: 60 },
  amount: { type: Number, required: true, min: 1 },
  month: { type: Number, required: true, min: 1, max: 12 },
  year: { type: Number, required: true, min: 2000 },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true }
}, { timestamps: true });
budgetSchema.index({ user: 1, category: 1, month: 1, year: 1 }, { unique: true });
module.exports = mongoose.models.Budget || mongoose.model('Budget', budgetSchema);
