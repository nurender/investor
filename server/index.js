const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const Company = require('./models/Company');
const Investor = require('./models/Investor');
const News = require('./models/News');
const FundingRound = require('./models/FundingRound');
const { getAIInsights } = require('./utils/aiInsights');
const { calculateMatch } = require('./utils/matchmaker');
const { syncNews } = require('./utils/newsFetcher');
const SavedLead = require('./models/SavedLead');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/investtrack';

mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.error('❌ MongoDB Connection Error:', err));

// Routes
app.get('/api/companies', async (req, res) => {
  try {
    const companies = await Company.find().populate('investors').populate('fundingRounds');
    res.json(companies);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/companies/enrich/:id', async (req, res) => {
  try {
    const Company = require('./models/Company');
    const { getLinkedInSearchUrl, predictEmails } = require('./utils/contactFinder');

    const company = await Company.findById(req.params.id);
    if (!company) return res.status(404).json({ message: 'Company not found' });

    const enrichment = {
      linkedinSearchUrls: {
        founder: getLinkedInSearchUrl(company.name, 'Founder CEO'),
        cto: getLinkedInSearchUrl(company.name, 'CTO Technical Founder'),
      },
      predictedEmails: predictEmails(company.website || `${company.name.toLowerCase()}.com`)
    };

    res.json(enrichment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/generate-pitch', async (req, res) => {
  try {
    const { targetId, targetType, userStartupName, userVision } = req.body;
    const { generatePitch } = require('./utils/aiEmailGenerator');

    // Find target
    const model = targetType === 'Investor' ? Investor : Company;
    const target = await model.findById(targetId);
    if (!target) return res.status(404).json({ message: 'Target not found' });

    // Find a relevant news hook if any
    const news = await News.findOne({ relatedCompany: targetId }).sort({ publishedAt: -1 });
    const newsHook = news ? news.title : (target.stage === 'Recently Funded' ? `your recent funding round` : `your progress in ${target.sector || target.stages?.[0]}`);

    const pitch = await generatePitch({
      targetName: target.name,
      targetType,
      newsHook,
      userStartupName,
      userVision
    });

    res.json({ pitch });
  } catch (err) {
    res.status(500).json({ pitch: '', message: err.message });
  }
});

app.get('/api/investors', async (req, res) => {
  try {
    const investors = await Investor.find().populate('portfolio');
    res.json(investors);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/news', async (req, res) => {
  try {
    const news = await News.find().sort({ publishedAt: -1 }).limit(20);
    res.json(news);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/news/sync', async (req, res) => {
  try {
    const { purge } = req.body || {};
    if (purge) {
      await News.deleteMany({ source: 'Manual' }); // Delete only dummy/manual news
      console.log('🗑️ Deleted old dummy news.');
    }
    const syncedNews = await syncNews();

    // Run discovery engine after sync
    const { runDiscovery } = require('./utils/discoveryEngine');
    const discovered = await runDiscovery();

    res.json({
      message: `Successfully synced ${syncedNews.length} news items. Discovered ${discovered} new potential leads.`,
      count: syncedNews.length,
      discovered
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/stats', async (req, res) => {
  try {
    const companyCount = await Company.countDocuments();
    const investorCount = await Investor.countDocuments();
    const totalFunding = await Company.aggregate([
      { $group: { _id: null, total: { $sum: '$totalFunding' } } }
    ]);

    const sectorStats = await Company.aggregate([
      { $group: { _id: '$sector', count: { $sum: 1 }, totalFunding: { $sum: '$totalFunding' } } }
    ]);

    // Calculate Growth Score: % of recently added companies
    const lastWeek = new Date();
    lastWeek.setDate(lastWeek.getDate() - 7);
    const recentCompanies = await Company.countDocuments({ createdAt: { $gte: lastWeek } });
    const growthPercent = companyCount > 0 ? (recentCompanies / companyCount) * 100 : 0;

    let growthScore = "Steady";
    if (growthPercent > 20) growthScore = "Explosive";
    else if (growthPercent > 10) growthScore = "High";
    else if (growthPercent > 0) growthScore = "Trending";

    res.json({
      totals: {
        companies: companyCount,
        investors: investorCount,
        funding: totalFunding[0]?.total || 0,
        growthScore: growthScore
      },
      sectors: sectorStats
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/live/search', async (req, res) => {
  try {
    const { query, type } = req.body;
    const { searchLive } = require('./utils/liveSearcher');
    const results = await searchLive(query, type || 'company');
    res.json(results);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/companies/import', async (req, res) => {
  try {
    const Company = require('./models/Company');
    const existing = await Company.findOne({ name: req.body.name });
    if (existing) return res.status(400).json({ message: 'Company already exists' });

    const company = new Company(req.body);
    await company.save();
    res.json(company);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/investors/import', async (req, res) => {
  try {
    const Investor = require('./models/Investor');
    const existing = await Investor.findOne({ name: req.body.name });
    if (existing) return res.status(400).json({ message: 'Investor already exists' });

    const investor = new Investor(req.body);
    await investor.save();
    res.json(investor);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/saved-leads', async (req, res) => {
  try {
    const saved = await SavedLead.find();
    // Fetch details for each saved lead
    const results = await Promise.all(saved.map(async (item) => {
      const model = item.type === 'Investor' ? Investor : Company;
      const data = await model.findById(item.refId);
      return { ...item.toObject(), data };
    }));
    res.json(results);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/saved-leads/toggle', async (req, res) => {
  const { type, refId } = req.body;
  try {
    const existing = await SavedLead.findOne({ refId });
    if (existing) {
      await SavedLead.findByIdAndDelete(existing._id);
      return res.json({ message: 'Removed from saved leads', saved: false });
    }
    const newLead = new SavedLead({ type, refId });
    await newLead.save();
    res.json({ message: 'Added to saved leads', saved: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.patch('/api/saved-leads/:id/status', async (req, res) => {
  const { status } = req.body;
  try {
    const updated = await SavedLead.findOneAndUpdate(
      { refId: req.params.id },
      { status },
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/matchmaker', async (req, res) => {
  const { sectors, stage, region, targetFunding } = req.body;
  try {
    const allInvestors = await Investor.find().populate('portfolio');
    const results = allInvestors.map(inv => {
      const match = calculateMatch({ sectors, stage, region, targetFunding }, inv);
      return { ...inv.toObject(), matchScore: match.score, matchFactors: match.factors };
    });

    // Sort by match score
    results.sort((a, b) => b.matchScore - a.matchScore);
    res.json(results.slice(0, 5)); // Return top 5 matches
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/insights', async (req, res) => {
  try {
    const companies = await Company.find();
    const investors = await Investor.find().populate('portfolio');
    const insights = await getAIInsights(companies, investors);
    res.json(insights);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);

  // Start Automated Discovery Job (Every 1 hour)
  const AUTO_SYNC_INTERVAL = 60 * 60 * 1000;
  setInterval(async () => {
    try {
      console.log('⏰ Auto-Sync: Starting scheduled discovery...');
      const { syncNews } = require('./utils/newsFetcher');
      const { runDiscovery } = require('./utils/discoveryEngine');

      await syncNews();
      const discovered = await runDiscovery();
      if (discovered > 0) console.log(`✅ Auto-Discovery found ${discovered} new leads.`);
    } catch (err) {
      console.error('❌ Auto-Sync Error:', err.message);
    }
  }, AUTO_SYNC_INTERVAL);
});
