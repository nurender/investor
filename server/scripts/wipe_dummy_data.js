const mongoose = require('mongoose');
require('dotenv').config();

const Company = require('../models/Company');
const Investor = require('../models/Investor');
const News = require('../models/News');
const SavedLead = require('../models/SavedLead');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/investtrack';

async function wipeDummyData() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB for cleanup.');

    // 1. Delete Companies that aren't "Recently Funded" (Discovered)
    const compResult = await Company.deleteMany({ stage: { $ne: 'Recently Funded' } });
    console.log(`🗑️ Deleted ${compResult.deletedCount} dummy companies.`);

    // 2. Delete Investors that aren't "verified" (Real Indian VCs)
    const invResult = await Investor.deleteMany({ verified: { $ne: true } });
    console.log(`🗑️ Deleted ${invResult.deletedCount} dummy investors.`);

    // 3. Wipe all news for a fresh sync
    const newsResult = await News.deleteMany({});
    console.log(`🗑️ Wiped ${newsResult.deletedCount} news items for fresh start.`);

    // 4. Optional: Clear Saved Leads that might now be broken
    await SavedLead.deleteMany({});
    console.log('🗑️ Cleared Saved Leads.');

    console.log('✨ Database sanitized for 100% Live Data.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Cleanup failed:', err);
    process.exit(1);
  }
}

wipeDummyData();
