const mongoose = require('mongoose');

const companySchema = new mongoose.Schema({
  name: { type: String, required: true },
  sector: { type: String, required: true },
  stage: { type: String, required: true },
  totalFunding: { type: Number, required: true },
  location: { type: String, required: true },
  description: { type: String },
  website: { type: String },
  logo: { type: String },
  investors: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Investor' }],
  fundingRounds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'FundingRound' }],
  contacts: [{
    name: String,
    title: String,
    email: String,
    linkedin: String,
    verified: { type: Boolean, default: false }
  }],
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Company', companySchema);
