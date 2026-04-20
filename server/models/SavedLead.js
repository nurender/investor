const mongoose = require('mongoose');

const savedLeadSchema = new mongoose.Schema({
  type: { type: String, enum: ['Investor', 'Company'], required: true },
  refId: { type: mongoose.Schema.Types.ObjectId, required: true }, // ID of the investor or company
  notes: { type: String },
  status: { 
    type: String, 
    enum: ['Shortlisted', 'Contacted', 'Pitching', 'Due Diligence', 'Funded', 'Rejected'],
    default: 'Shortlisted'
  },
  priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
  savedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('SavedLead', savedLeadSchema);
