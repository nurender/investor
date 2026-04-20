const { GoogleGenerativeAI } = require("@google/generative-ai");
const News = require('../models/News');
const Company = require('../models/Company');
const Investor = require('../models/Investor');
const { searchLive } = require('./liveSearcher');
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

/**
 * AI-Powered Discovery Engine.
 * Uses Gemini to extract structured company info from news,
 * and LiveSearchers to verify and enrich data.
 */
async function runDiscovery() {
  console.log('🤖 AI Discovery Engine: Analyzing news for startup signals...');
  
  if (!process.env.GEMINI_API_KEY) {
    console.warn("⚠️ GEMINI_API_KEY is missing. AI Discovery disabled.");
    return 0;
  }

  // Get recent news that hasn't been processed
  const recentNews = await News.find({ relatedCompany: { $exists: false } }).sort({ publishedAt: -1 }).limit(10);
  
  let discoveredCount = 0;
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  for (const item of recentNews) {
    try {
      const prompt = `
        Analyze this news headline and snippet. If it's about a startup raising funding or a new launch in India, extract the following JSON:
        {
          "isStartupNews": boolean,
          "companyName": string,
          "fundingAmount": string (e.g. "$10M", "50 Cr"),
          "sector": string,
          "investors": [string] (list of mentioned investors)
        }
        Headline: ${item.title}
        Snippet: ${item.content}
        Only return the JSON.
      `;

      const result = await model.generateContent(prompt);
      const data = JSON.parse(result.response.text());

      if (data.isStartupNews && data.companyName) {
        // 1. Check if we already have this company
        let company = await Company.findOne({ name: new RegExp(`^${data.companyName}$`, 'i') });

        if (!company) {
          // 2. LIVE SEARCH for real data (Website, Logo, Verified Description)
          console.log(`🌐 Live verifying discovered company: ${data.companyName}...`);
          const liveData = await searchLive(data.companyName, 'company');
          const bestMatch = liveData[0] || {};

          company = new Company({
            name: data.companyName,
            sector: data.sector || "IT & Tech",
            stage: "Recently Funded",
            totalFunding: parseAmountToUSD(data.fundingAmount),
            description: bestMatch.description || item.title,
            website: bestMatch.website || "",
            logo: bestMatch.logo || `https://logo.clearbit.com/${data.companyName.toLowerCase().replace(/\s+/g, '')}.com`,
            location: "India (Discovered)",
          });

          await company.save();
          discoveredCount++;
          console.log(`✨ AI Discovered & Verified Company: ${company.name}`);
        }

        // 3. INVESTOR DISCOVERY & LINKING
        if (data.investors && data.investors.length > 0) {
          console.log(`🤝 Linking investors for ${company.name}: ${data.investors.join(', ')}`);
          for (const invName of data.investors) {
            try {
              const investor = await getOrCreateInvestor(invName, company.sector);
              if (investor) {
                // Link investor to company
                if (!company.investors.includes(investor._id)) {
                  company.investors.push(investor._id);
                }
                // Link company to investor portfolio
                if (!investor.portfolio.includes(company._id)) {
                  investor.portfolio.push(company._id);
                  await investor.save();
                }
              }
            } catch (invErr) {
              console.error(`⚠️ Failed to link investor ${invName}:`, invErr.message);
            }
          }
          await company.save();
        }

        // Link news to company
        item.relatedCompany = company._id;
        await item.save();
      } else {
        // Mark as processed but not a lead
        item.relatedCompany = null; 
        await item.save();
      }
    } catch (err) {
      console.error(`❌ Discovery Error for item "${item.title}":`, err.message);
    }
  }

  return discoveredCount;
}

async function getOrCreateInvestor(name, sector) {
  if (!name) return null;
  
  // Clean name
  const cleanName = name.replace(/^(by|from|with|lead|led by)\s+/i, '').trim();
  
  // 1. Check existing
  let investor = await Investor.findOne({ name: new RegExp(`^${cleanName}$`, 'i') });
  if (investor) return investor;

  // 2. Multi-match search (fuzzy)
  investor = await Investor.findOne({ name: { $regex: cleanName, $options: 'i' } });
  if (investor) return investor;

  // 3. Create New via Live Search
  console.log(`🔍 Discovered NEW Investor: ${cleanName}. Verifying live...`);
  try {
    const liveData = await searchLive(cleanName, 'investor');
    const bestMatch = liveData[0] || {};

    investor = new Investor({
      name: cleanName,
      type: "VC", // Default
      location: bestMatch.location || "India",
      website: bestMatch.website || "",
      description: bestMatch.description || `Venture Capital firm discovered via news.`,
      sectors: sector ? [sector] : ["Technology"],
      verified: false
    });

    await investor.save();
    console.log(`✅ Auto-Created Investor: ${investor.name}`);
    return investor;
  } catch (err) {
    console.error(`❌ Investor discovery failed for ${cleanName}:`, err.message);
    return null;
  }
}

function parseAmountToUSD(amtStr) {
  if (!amtStr || typeof amtStr !== 'string') return 0;
  const valMatch = amtStr.match(/[\d\.]+/);
  if (!valMatch) return 0;
  
  const val = parseFloat(valMatch[0]);
  const lower = amtStr.toLowerCase();
  
  if (lower.includes('cr') || lower.includes('crore')) return val * 120000; // rough conversion
  if (lower.includes('m') || lower.includes('million')) return val * 1000000;
  if (lower.includes('b') || lower.includes('billion')) return val * 1000000000;
  return val;
}

module.exports = { runDiscovery };
