const Parser = require('rss-parser');
const axios = require('axios');
const News = require('../models/News');
require('dotenv').config();

const parser = new Parser();
const NEWS_API_KEY = process.env.NEWS_API_KEY || "";

const FEEDS = [
  { url: 'https://techcrunch.com/category/startups/feed/', source: 'TechCrunch', category: 'Startups' },
  { url: 'https://yourstory.com/feed', source: 'YourStory', category: 'Indian Startups' },
  { url: 'https://inc42.com/feed', source: 'Inc42', category: 'Indian Startups' },
];

const syncNews = async () => {
  const syncedItems = [];

  // 1. Try NewsAPI.org (Professional Source)
  if (NEWS_API_KEY) {
    try {
      console.log('📡 Fetching from NewsAPI.org (Professional)...');
      const response = await axios.get(`https://newsapi.org/v2/everything`, {
        params: {
          q: 'Indian Startups OR Funding OR Venture Capital',
          sortBy: 'publishedAt',
          language: 'en',
          apiKey: NEWS_API_KEY,
          pageSize: 20
        }
      });

      for (const article of response.data.articles) {
        const item = await saveNewsItem({
          title: article.title,
          content: article.description || article.content,
          source: article.source.name,
          url: article.url,
          publishedAt: new Date(article.publishedAt),
          category: 'Live Intelligence'
        });
        if (item) syncedItems.push(item);
      }
      
      if (syncedItems.length > 0) return syncedItems; 
    } catch (err) {
      console.warn('⚠️ NewsAPI failed, falling back to RSS:', err.message);
    }
  }

  // 2. Fallback: RSS Parser (Existing logic)
  for (const feed of FEEDS) {
    try {
      console.log(`📡 Fetching from ${feed.source} (Fallback RSS)...`);
      const newsFeed = await parser.parseURL(feed.url);
      for (const item of newsFeed.items) {
        const saved = await saveNewsItem({
          title: item.title,
          content: item.contentSnippet || item.content,
          source: feed.source,
          url: item.link,
          publishedAt: new Date(item.pubDate),
          category: feed.category
        });
        if (saved) syncedItems.push(saved);
      }
    } catch (err) {
      console.error(`❌ RSS Error: ${err.message}`);
    }
  }

  return syncedItems;
};

async function saveNewsItem(data) {
  try {
    const existing = await News.findOne({ url: data.url });
    if (existing) return null;

    const newsItem = new News(data);
    await newsItem.save();
    return newsItem;
  } catch (err) {
    if (err.code !== 11000) console.error(`❌ Save Error: ${err.message}`);
    return null;
  }
}

module.exports = { syncNews };
