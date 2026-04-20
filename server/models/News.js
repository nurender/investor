const mongoose = require('mongoose');

const newsSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  source: { type: String, required: true },
  url: { type: String, unique: true },
  publishedAt: { type: Date, default: Date.now },
  category: { type: String },
  relatedCompany: { type: mongoose.Schema.Types.ObjectId, ref: 'Company' },
});

module.exports = mongoose.model('News', newsSchema);
