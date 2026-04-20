const mongoose = require('mongoose');
const Company = require('./models/Company');
const Investor = require('./models/Investor');
const News = require('./models/News');
const FundingRound = require('./models/FundingRound');

const MONGODB_URI = 'mongodb://127.0.0.1:27017/investtrack';

const seedData = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected for seeding...');

    // Clear existing data
    await Company.deleteMany({});
    await Investor.deleteMany({});
    await News.deleteMany({});
    await FundingRound.deleteMany({});

    // Create Investors
    const investors = await Investor.insertMany([
      {
        name: 'Sequoia India',
        type: 'VC',
        location: 'Bangalore, India',
        linkedIn: 'https://linkedin.com/company/sequoia-india',
        sectors: ['IT', 'SaaS', 'Fintech'],
        stages: ['Seed', 'Series A', 'Series B'],
        regions: ['India', 'SE Asia'],
        minTicket: 1000000,
        maxTicket: 50000000
      },
      {
        name: 'Tiger Global',
        type: 'VC',
        location: 'New York, USA',
        linkedIn: 'https://linkedin.com/company/tiger-global',
        sectors: ['SaaS', 'Fintech'],
        stages: ['Series B', 'Series C', 'Series D'],
        regions: ['Global', 'USA', 'India'],
        minTicket: 5000000,
        maxTicket: 200000000
      },
      {
        name: 'Kunal Shah',
        type: 'Angel',
        location: 'Mumbai, India',
        linkedIn: 'https://linkedin.com/in/kunalshah',
        sectors: ['Fintech', 'Consumer'],
        stages: ['Pre-seed', 'Seed'],
        regions: ['India'],
        minTicket: 10000,
        maxTicket: 500000
      }
    ]);

    // Create Companies
    const companies = await Company.insertMany([
      {
        name: 'Razorpay',
        sector: 'Fintech',
        stage: 'Series E',
        totalFunding: 800000000,
        location: 'Bangalore, India',
        description: 'Converging payments and banking for business.',
        website: 'https://razorpay.com',
        investors: [investors[0]._id, investors[1]._id]
      },
      {
        name: 'Freshworks',
        sector: 'SaaS',
        stage: 'Public',
        totalFunding: 480000000,
        location: 'Chennai, India',
        description: 'Customer engagement software for businesses.',
        website: 'https://freshworks.com',
        investors: [investors[0]._id]
      }
    ]);

    // Create Funding Rounds for Razorpay
    const razorpayRounds = await FundingRound.insertMany([
      {
        company: companies[0]._id,
        amount: 200000000,
        stage: 'Series C',
        valuation: 3000000000,
        date: new Date('2020-05-15'),
        investors: [investors[0]._id]
      },
      {
        company: companies[0]._id,
        amount: 375000000,
        stage: 'Series E',
        valuation: 7500000000,
        date: new Date('2021-12-20'),
        investors: [investors[1]._id]
      }
    ]);

    // Link rounds to company
    await Company.findByIdAndUpdate(companies[0]._id, { 
      $push: { fundingRounds: { $each: [razorpayRounds[0]._id, razorpayRounds[1]._id] } } 
    });

    // Update investor portfolios
    await Investor.findByIdAndUpdate(investors[0]._id, { $push: { portfolio: { $each: [companies[0]._id, companies[1]._id] } } });
    await Investor.findByIdAndUpdate(investors[1]._id, { $push: { portfolio: { $each: [companies[0]._id] } } });

    // Create News
    await News.insertMany([
      {
        title: 'Fintech Sector sees 40% growth in Q1 2026',
        content: 'Razorpay and other fintech giants are leading the charge in digital payments transformation.',
        source: 'Economic Times',
        category: 'Market Trend',
        relatedCompany: companies[0]._id
      },
      {
        title: 'Sequoia India announces $1B fund for early-stage SaaS',
        content: 'The new fund will target startups in India and South East Asia focusing on AI-driven SaaS.',
        source: 'TechCrunch',
        category: 'VC News'
      }
    ]);

    console.log('🚀 Seeding completed!');
    process.exit();
  } catch (err) {
    console.error('❌ Seeding failed:', err);
    process.exit(1);
  }
};

seedData();
