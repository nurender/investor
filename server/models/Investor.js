const mongoose = require('mongoose');

const investorSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['Angel', 'VC', 'Accelerator', 'Angel Network', 'Venture Debt'], required: true },
  location: { type: String, required: true },
  linkedIn: { type: String },
  email: { type: String },
  phone: { type: String },
  portfolio: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Company' }],
  sectors: [String],
  stages: [String], // Seed, Series A, etc.
  regions: [String], // India, USA, Global
  minTicket: { type: Number },
  maxTicket: { type: Number },
  verified: { type: Boolean, default: false },
  keyContacts: [{
    name: String,
    title: String,
    email: String,
    linkedin: String
  }],
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Investor', investorSchema);
