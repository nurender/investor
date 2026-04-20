// Logic to calculate match between a startup profile and an investor
const calculateMatch = (startup, investor) => {
  let score = 0;
  const factors = [];

  // 1. Sector Match (High Weight)
  const matchingSectors = investor.sectors.filter(s => startup.sectors.includes(s));
  if (matchingSectors.length > 0) {
    score += 40;
    factors.push(`Invests in your sectors: ${matchingSectors.join(', ')}`);
  }

  // 2. Stage Match (Medium Weight)
  if (investor.stages?.includes(startup.stage)) {
    score += 30;
    factors.push(`Targets companies at ${startup.stage} stage`);
  }

  // 3. Region Match (Low Weight)
  if (investor.regions?.includes(startup.region) || investor.regions?.includes('Global')) {
    score += 20;
    factors.push(`Active in ${startup.region}`);
  }

  // 4. Ticket Size Match
  if (startup.targetFunding >= investor.minTicket && startup.targetFunding <= investor.maxTicket) {
    score += 10;
    factors.push(`Your funding goal fits their check size`);
  }

  return {
    score: Math.min(score, 100),
    factors
  };
};

module.exports = { calculateMatch };
