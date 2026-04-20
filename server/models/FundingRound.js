const mongoose = require('mongoose');

const fundingRoundSchema = new mongoose.Schema({
  company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
  amount: { type: Number, required: true },
  stage: { type: String, required: true }, // Seed, Series A, Series B, etc.
  valuation: { type: Number },
  date: { type: Date, default: Date.now },
  investors: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Investor' }],
});

module.exports = mongoose.model('FundingRound', fundingRoundSchema);
