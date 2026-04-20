/**
 * Logic for "Smart Lead Enrichment"
 * Generates LinkedIn search links and predicts email patterns.
 */

function getLinkedInSearchUrl(companyName, title = 'Founder') {
  const query = encodeURIComponent(`${companyName} ${title}`);
  return `https://www.linkedin.com/search/results/people/?keywords=${query}`;
}

function predictEmails(domain, firstName = 'founder', lastName = '') {
  if (!domain) return [];
  const d = domain.replace(/^https?:\/\/(www\.)?/, '').split('/')[0];
  
  const patterns = [
    `${firstName}@${d}`,
    `${firstName}.${lastName}@${d}`,
    `${firstName[0]}${lastName}@${d}`,
    `contact@${d}`,
    `hello@${d}`
  ];

  return patterns.map(email => email.toLowerCase().replace(/\.\@/, '@'));
}

module.exports = {
  getLinkedInSearchUrl,
  predictEmails
};
