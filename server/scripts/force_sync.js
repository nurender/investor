const mongoose = require('mongoose');
const { syncNews } = require('../utils/newsFetcher');
const News = require('../models/News');

const MONGODB_URI = 'mongodb://127.0.0.1:27017/investtrack';

async function run() {
  try {
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    
    console.log('🗑️ Purging existing news...');
    await News.deleteMany({}); // Delete ALL news for a truly clean live feed
    
    console.log('📡 Starting Sync...');
    const results = await syncNews();
    
    console.log(`✅ Success! Synced ${results.length} items.`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err);
    process.exit(1);
  }
}

run();
