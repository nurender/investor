// Simple AI logic to suggest "Hot Investors" or "Growing Sectors"
const getAIInsights = async (companies, investors) => {
  // Logic: Investors with most recent investments in high-growth sectors
  const sortedInvestors = investors
    .map(inv => ({
      ...inv.toObject(),
      matchScore: inv.portfolio.length * 10 + (inv.sectors.includes('Fintech') ? 20 : 0)
    }))
    .sort((a, b) => b.matchScore - a.matchScore);

  const topSectors = companies.reduce((acc, c) => {
    acc[c.sector] = (acc[c.sector] || 0) + c.totalFunding;
    return acc;
  }, {});

  const hotSector = Object.keys(topSectors).sort((a, b) => topSectors[b] - topSectors[a])[0];

  return {
    hotInvestors: sortedInvestors.slice(0, 3),
    trendingSector: hotSector,
    recommendation: `Based on current trends, ${hotSector} is receiving the highest investment. We suggest focusing on ${hotSector}-focused VCs like ${sortedInvestors[0].name}.`
  };
};

module.exports = { getAIInsights };
