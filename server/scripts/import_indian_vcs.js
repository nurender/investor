const mongoose = require('mongoose');
const Investor = require('../models/Investor');

const MONGODB_URI = 'mongodb://127.0.0.1:27017/investtrack';

const INDIAN_VCS = [
  {
    name: "Peak XV Partners",
    type: "VC",
    location: "Bengaluru, India",
    linkedIn: "https://www.linkedin.com/company/peakxvpartners/",
    sectors: ["SaaS", "Fintech", "Consumer", "AI", "Healthtech"],
    stages: ["Seed", "Series A", "Series B", "Growth"],
    regions: ["India", "SE Asia"],
    minTicket: 1000000,
    maxTicket: 50000000,
    verified: true
  },
  {
    name: "Blume Ventures",
    type: "VC",
    location: "Mumbai, India",
    linkedIn: "https://www.linkedin.com/company/blume-ventures/",
    sectors: ["IT", "Deeptech", "SaaS", "Edtech"],
    stages: ["Pre-seed", "Seed", "Series A"],
    regions: ["India"],
    minTicket: 500000,
    maxTicket: 5000000,
    verified: true
  },
  {
    name: "Accel India",
    type: "VC",
    location: "Bengaluru, India",
    linkedIn: "https://www.linkedin.com/company/accel-india/",
    sectors: ["Consumer", "Enterprise", "SaaS", "Fintech"],
    stages: ["Seed", "Series A", "Series B"],
    regions: ["Global", "India"],
    minTicket: 1000000,
    maxTicket: 30000000,
    verified: true
  },
  {
    name: "Nexus Venture Partners",
    type: "VC",
    location: "Bengaluru, India",
    linkedIn: "https://www.linkedin.com/company/nexus-venture-partners/",
    sectors: ["Enterprise", "Cloud", "SaaS", "Data"],
    stages: ["Seed", "Series A"],
    regions: ["India", "USA"],
    minTicket: 1000000,
    maxTicket: 20000000,
    verified: true
  },
  {
    name: "Elevation Capital",
    type: "VC",
    location: "Gurugram, India",
    linkedIn: "https://www.linkedin.com/company/elevation-capital/",
    sectors: ["Consumer", "Fintech", "Logistics", "SaaS"],
    stages: ["Seed", "Series A", "Growth"],
    regions: ["India"],
    minTicket: 1000000,
    maxTicket: 25000000,
    verified: true
  },
  {
    name: "Chiratae Ventures",
    type: "VC",
    location: "Bengaluru, India",
    linkedIn: "https://www.linkedin.com/company/chiratae-ventures/",
    sectors: ["Deeptech", "Healthtech", "Fintech", "Consumer"],
    stages: ["Seed", "Series A", "Series B"],
    regions: ["India"],
    minTicket: 500000,
    maxTicket: 10000000,
    verified: true
  },
  {
    name: "Kalaari Capital",
    type: "VC",
    location: "Bengaluru, India",
    linkedIn: "https://www.linkedin.com/company/kalaari-capital/",
    sectors: ["E-commerce", "SaaS", "Fintech", "Media"],
    stages: ["Early Stage", "Seed"],
    regions: ["India"],
    minTicket: 500000,
    maxTicket: 5000000,
    verified: true
  },
  {
    name: "Matrix Partners India",
    type: "VC",
    location: "Mumbai, India",
    linkedIn: "https://www.linkedin.com/company/matrix-partners-india/",
    sectors: ["Consumer", "Enterprise", "SaaS", "Fintech"],
    stages: ["Seed", "Series A", "Series B"],
    regions: ["India"],
    minTicket: 1000000,
    maxTicket: 15000000,
    verified: true
  },
  {
    name: "Stellaris Venture Partners",
    type: "VC",
    location: "Bengaluru, India",
    linkedIn: "https://www.linkedin.com/company/stellaris-venture-partners/",
    sectors: ["SaaS", "Consumer", "Healthtech"],
    stages: ["Seed", "Series A"],
    regions: ["India"],
    minTicket: 500000,
    maxTicket: 5000000,
    verified: true
  },
  {
    name: "Inventus Capital India",
    type: "VC",
    location: "Bengaluru, India",
    linkedIn: "https://www.linkedin.com/company/inventus-capital-partners/",
    sectors: ["IT", "SaaS", "Consumer"],
    stages: ["Early Stage", "Seed"],
    regions: ["India"],
    minTicket: 500000,
    maxTicket: 3000000,
    verified: true
  },
  {
    name: "LetsVenture",
    type: "Angel Network",
    location: "Bengaluru, India",
    linkedIn: "https://www.linkedin.com/company/letsventure/",
    sectors: ["Sector Agnostic", "IT", "Fintech"],
    stages: ["Angel", "Seed"],
    regions: ["India"],
    minTicket: 50000,
    maxTicket: 1000000,
    verified: true
  },
  {
    name: "Indian Angel Network (IAN)",
    type: "Angel Network",
    location: "New Delhi, India",
    linkedIn: "https://www.linkedin.com/company/indian-angel-network/",
    sectors: ["IT", "Healthtech", "Agriculture", "AI"],
    stages: ["Angel", "Seed"],
    regions: ["India"],
    minTicket: 50000,
    maxTicket: 500000,
    verified: true
  }
];

async function importVCs() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Remove existing "Verified" ones to prevent duplicates on re-run
    await Investor.deleteMany({ verified: true });
    
    await Investor.insertMany(INDIAN_VCS);
    console.log(`🚀 Successfully imported ${INDIAN_VCS.length} Indian VCs!`);
    process.exit();
  } catch (err) {
    console.error('❌ Import failed:', err);
    process.exit(1);
  }
}

importVCs();
