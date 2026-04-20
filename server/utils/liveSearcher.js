const axios = require('axios');
require('dotenv').config();

const SERPER_API_KEY = process.env.SERPER_API_KEY || "";

/**
 * Searches for companies or investors live using Serper.dev (Google Search API)
 * and enriches them with logos from Clearbit.
 */
async function searchLive(query, type = 'company') {
  if (!SERPER_API_KEY) {
    console.warn("⚠️ Serper API Key is missing. Returning mock data.");
    return getMockResults(query);
  }

  try {
    const response = await axios.post('https://google.serper.dev/search', {
      q: `${query} ${type === 'company' ? 'startup india' : 'venture capital india'}`,
      num: 5
    }, {
      headers: {
        'X-API-KEY': SERPER_API_KEY,
        'Content-Type': 'application/json'
      }
    });

    const results = response.data.organic || [];
    
    return results.map(item => {
      const domain = extractDomain(item.link);
      return {
        name: simplifyName(item.title),
        website: item.link,
        description: item.snippet,
        logo: `https://logo.clearbit.com/${domain}`,
        location: "India (Live Search)",
        sector: type === 'company' ? "Tech Startup" : "Venture Capital",
        type: type
      };
    });
  } catch (err) {
    console.error("❌ Live Search Error:", err.message);
    return [];
  }
}

function extractDomain(url) {
  try {
    const { hostname } = new URL(url);
    return hostname.replace(/^www\./, '');
  } catch (e) {
    return "";
  }
}

function simplifyName(title) {
  // Remove " - Wikipedia", " | LinkedIn", etc.
  return title.split(/[-|]/)[0].trim();
}

function getMockResults(query) {
  return [
    {
      name: query,
      website: `https://${query.toLowerCase().replace(/\s+/g, '')}.com`,
      description: `A live search result for ${query}. Add your Serper API key for real data.`,
      logo: `https://logo.clearbit.com/google.com`,
      location: "India (Sample)",
      sector: "IT",
      type: "company"
    }
  ];
}

module.exports = { searchLive };
