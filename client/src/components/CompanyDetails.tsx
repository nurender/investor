import { useState } from 'react';
import { X, Calendar, DollarSign, TrendingUp, UserPlus, ExternalLink, Mail, Search, Sparkles } from 'lucide-react';
import axios from 'axios';
import EmailDrafter from './EmailDrafter.tsx';

const CompanyDetails = ({ company, onClose }) => {
  const [activeTab, setActiveTab] = useState('details'); // 'details' or 'pitch'
  const [enrichment, setEnrichment] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleEnrich = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`http://localhost:5000/api/companies/enrich/${company._id}`);
      setEnrichment(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!company) return null;

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <div className="card" style={{ width: '90%', maxWidth: '800px', maxHeight: '90vh', overflowY: 'auto', position: 'relative' }}>
        <button onClick={onClose} style={{ position: 'absolute', top: '1rem', right: '1rem', border: 'none', background: 'none', cursor: 'pointer' }}><X /></button>
        
        <div className="flex gap-4 mb-6" style={{ borderBottom: '1px solid var(--border)' }}>
          <button 
            onClick={() => setActiveTab('details')}
            style={{ 
              padding: '0.75rem 1rem', 
              border: 'none', 
              background: 'none', 
              cursor: 'pointer',
              borderBottom: activeTab === 'details' ? '2px solid var(--primary)' : 'none',
              color: activeTab === 'details' ? 'var(--primary)' : 'inherit',
              fontWeight: activeTab === 'details' ? 700 : 400
            }}
          >
            Company Details
          </button>
          <button 
            onClick={() => setActiveTab('pitch')}
            style={{ 
              padding: '0.75rem 1rem', 
              border: 'none', 
              background: 'none', 
              cursor: 'pointer',
              borderBottom: activeTab === 'pitch' ? '2px solid var(--primary)' : 'none',
              color: activeTab === 'pitch' ? 'var(--primary)' : 'inherit',
              fontWeight: activeTab === 'pitch' ? 700 : 400,
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Sparkles size={16} /> AI Pitch Drafter
          </button>
        </div>

        {activeTab === 'details' ? (
          <div>
            <div className="mb-8">
              <span className="badge badge-blue">{company.sector}</span>
              <h1 className="mt-2">{company.name}</h1>
              <p className="text-muted">{company.location}</p>
              <p className="mt-4">{company.description}</p>
            </div>

            <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
              <div>
                <h3 className="mb-4">Funding Overview</h3>
                <div className="card" style={{ background: '#f8fafc' }}>
                  <div className="flex gap-4 mb-4">
                    <div style={{ background: '#dbeafe', padding: '8px', borderRadius: '8px' }}><DollarSign size={20} /></div>
                    <div>
                      <p className="text-muted">Total Raised</p>
                      <h4 style={{ fontSize: '1.25rem' }}>${(Number(company.totalFunding) / 1e6).toFixed(1)}M</h4>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div style={{ background: '#dcfce7', padding: '8px', borderRadius: '8px' }}><TrendingUp size={20} /></div>
                    <div>
                      <p className="text-muted">Current Stage</p>
                      <h4 style={{ fontSize: '1.25rem' }}>{company.stage}</h4>
                    </div>
                  </div>
                </div>

                <div className="mt-8">
                  <div className="flex justify-between items-center mb-4">
                    <h3 style={{ margin: 0 }}>Lead Enrichment</h3>
                    <button 
                      onClick={handleEnrich} 
                      disabled={loading}
                      className="btn btn-primary" 
                      style={{ fontSize: '0.75rem', padding: '6px 12px' }}
                    >
                      <UserPlus size={14} className="mr-2" /> {loading ? 'Enriching...' : 'Enrich Lead'}
                    </button>
                  </div>

                  {enrichment ? (
                    <div className="card" style={{ background: '#f0f9ff', borderColor: '#bae6fd' }}>
                      <p className="text-muted mb-3" style={{ fontSize: '0.75rem' }}>Contact discovery for {company.name}</p>
                      <div className="mb-4">
                        <p style={{ fontWeight: 600, fontSize: '0.875rem' }} className="mb-2">Find Decision Makers:</p>
                        <div className="flex gap-2">
                          <a href={enrichment.linkedinSearchUrls.founder} target="_blank" className="btn btn-outline gap-2" style={{ fontSize: '0.75rem', flex: 1 }}>
                            <ExternalLink size={14} /> Search Founders
                          </a>
                          <a href={enrichment.linkedinSearchUrls.cto} target="_blank" className="btn btn-outline gap-2" style={{ fontSize: '0.75rem', flex: 1 }}>
                            <ExternalLink size={14} /> Search CTO
                          </a>
                        </div>
                      </div>
                      <div>
                        <p style={{ fontWeight: 600, fontSize: '0.875rem' }} className="mb-2">Predicted Email Patterns:</p>
                        <div className="grid" style={{ gridTemplateColumns: '1fr', gap: '0.5rem' }}>
                          {enrichment.predictedEmails.slice(0, 3).map(email => (
                            <div key={email} className="flex justify-between items-center p-2" style={{ background: 'white', border: '1px solid #e0f2fe', borderRadius: '6px' }}>
                              <span style={{ fontSize: '0.75rem', fontFamily: 'monospace' }}>{email}</span>
                              <button onClick={() => navigator.clipboard.writeText(email)} className="text-muted" style={{ border: 'none', background: 'none', cursor: 'pointer' }}>
                                <Mail size={12} />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="card text-center" style={{ borderStyle: 'dashed', padding: '2rem' }}>
                      <Search size={32} className="text-muted mb-2 mx-auto" style={{ opacity: 0.5 }} />
                      <p className="text-muted" style={{ fontSize: '0.875rem' }}>Click "Enrich Lead" to find founders and contact patterns.</p>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <h3 className="mb-4">Funding History</h3>
                <div style={{ borderLeft: '2px solid var(--border)', paddingLeft: '1.5rem' }}>
                  {company.fundingRounds?.length > 0 ? (
                    company.fundingRounds.sort((a, b) => new Date(b.date) - new Date(a.date)).map((round, i) => (
                      <div key={i} style={{ position: 'relative', marginBottom: '1.5rem' }}>
                        <div style={{ position: 'absolute', left: '-2.1rem', top: '0.25rem', width: '12px', height: '12px', borderRadius: '50%', background: 'var(--primary)', border: '2px solid white' }}></div>
                        <div style={{ fontSize: '0.875rem', fontWeight: 700 }}>{round.stage} - ${(Number(round.amount) / 1e6).toFixed(1)}M</div>
                        <div className="text-muted" style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem' }}>
                          <Calendar size={12} /> {new Date(round.date).toLocaleDateString()}
                        </div>
                        {round.valuation && <div style={{ fontSize: '0.75rem', color: 'var(--primary)' }}>Valuation: ${(Number(round.valuation) / 1e9).toFixed(1)}B</div>}
                      </div>
                    ))
                  ) : (
                    <p className="text-muted">No rounds recorded.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="pb-8">
             <div className="mb-6">
               <h1 className="mt-2">Generate Outreach Pitch</h1>
               <p className="text-muted">Create a personalized email draft for {company.name} using AI insights.</p>
             </div>
             <EmailDrafter targetId={company._id} targetName={company.name} targetType="Company" />
          </div>
        )}
      </div>
    </div>
  );
};

export default CompanyDetails;
