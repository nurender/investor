import { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Bookmark, Plus, RefreshCw, X, Sparkles, Filter, ChevronRight } from 'lucide-react';
import { TableRowSkeleton } from '../components/Skeleton';
import CompanyDetails from '../components/CompanyDetails';

const CompanyLogo = ({ name, website, size = 32 }) => {
  const getInitials = (n) => n.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
  
  const getColor = (n) => {
    const colors = ['#6366f1', '#4f46e5', '#818cf8', '#a5b4fc', '#4338ca'];
    let hash = 0;
    for (let i = 0; i < n.length; i++) hash = n.charCodeAt(i) + ((hash << 5) - hash);
    return colors[Math.abs(hash) % colors.length];
  };

  const domain = website ? website.replace('https://', '').replace('http://', '').split('/')[0] : null;

  return (
    <div style={{ 
      width: `${size}px`, 
      height: `${size}px`, 
      borderRadius: '10px', 
      overflow: 'hidden', 
      background: getColor(name),
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: 'white',
      fontWeight: 'bold',
      fontSize: `${size/2.5}px`,
      boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
    }}>
      {domain ? (
        <img 
          src={`https://logo.clearbit.com/${domain}`} 
          alt={name}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          onError={(e) => { 
            const target = e.target as HTMLImageElement;
            target.style.display = 'none'; 
            if (target.parentElement) target.parentElement.innerText = getInitials(name); 
          }}
        />
      ) : getInitials(name)}
    </div>
  );
};

const CompanyList = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [savedIds, setSavedIds] = useState([]);
  const [isLiveSearch, setIsLiveSearch] = useState(false);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    fetchCompanies();
    fetchSavedLeads();
  }, []);

  const fetchCompanies = () => {
    setLoading(true);
    axios.get('http://localhost:5000/api/companies')
      .then(res => {
        setCompanies(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  };

  const fetchSavedLeads = () => {
    axios.get('http://localhost:5000/api/saved-leads')
      .then(res => setSavedIds(res.data.map(lead => lead.refId)))
      .catch(err => console.error(err));
  };

  const handleLiveSearch = async () => {
    if (!searchTerm) return;
    setSyncing(true);
    try {
      const res = await axios.post('http://localhost:5000/api/live/search', { query: searchTerm, type: 'company' });
      setCompanies(res.data);
      setIsLiveSearch(true);
    } catch (err) {
      console.error('Live search error:', err);
    } finally {
      setSyncing(false);
    }
  };

  const toggleBookmark = async (type, refId) => {
    try {
      await axios.post('http://localhost:5000/api/saved-leads/toggle', { type, refId });
      fetchSavedLeads();
    } catch (err) {
      console.error(err);
    }
  };

  const filteredCompanies = isLiveSearch ? companies : companies.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.sector.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container">
      <div className="flex justify-between items-center mb-10">
        <div>
            <h1 style={{ fontSize: '2.25rem', fontWeight: 800, letterSpacing: '-0.05em', marginBottom: '0.25rem' }}>Companies</h1>
            <p className="text-muted" style={{ fontSize: '1rem', fontWeight: 500 }}>Bespoke directory of high-growth startup ventures.</p>
        </div>
        <button className="btn btn-primary gap-2" style={{ borderRadius: '12px' }}>
            <Plus size={18} /> Add Venture
        </button>
      </div>
      
      <div className="card mb-8 search-container" style={{ border: '1px solid var(--border-light)', background: 'white', padding: '0.875rem 1.25rem', boxShadow: 'var(--shadow-premium)', display: 'flex', alignItems: 'center', gap: '1rem', borderRadius: '14px' }}>
        <Search className="text-primary" size={20} strokeWidth={2.5} />
        <input 
          type="text" 
          placeholder="Search leads by name, sector, or location..."
          style={{ border: 'none', background: 'transparent', width: '100%', outline: 'none', fontSize: '1rem', fontWeight: 600, color: 'var(--text-main)' }}
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            if (!e.target.value) setIsLiveSearch(false);
          }}
          onKeyPress={(e) => e.key === 'Enter' && handleLiveSearch()}
        />
        <div className="flex gap-2">
            <button className="btn btn-outline gap-2" 
                onClick={handleLiveSearch} 
                disabled={syncing}
                style={{ padding: '8px 16px', fontSize: '0.8125rem', borderRadius: '10px' }}
            >
                {syncing ? <RefreshCw className="animate-spin" size={14} /> : <Sparkles size={14} />}
                Global Discovery
            </button>
            <button className="btn btn-outline" style={{ padding: '8px', borderRadius: '10px' }}>
                <Filter size={18} />
            </button>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden', border: '1px solid var(--border-light)', borderRadius: '16px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '1px solid var(--border)' }}>
              <th style={{ padding: '1rem 1.5rem', fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.05em' }}>Company Entity</th>
              <th style={{ padding: '1rem 1.5rem', fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.05em' }}>Status</th>
              <th style={{ padding: '1rem 1.5rem', fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.05em' }}>Funding (USD)</th>
              <th style={{ padding: '1rem 1.5rem', fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.05em' }}>Key Investors</th>
              <th style={{ padding: '1rem 1.5rem' }}></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
                [1,2,3,4,5,6].map(i => <TableRowSkeleton key={i} />)
            ) : filteredCompanies.length === 0 ? (
                <tr>
                    <td colSpan={5} style={{ padding: '5rem', textAlign: 'center' }}>
                        <div className="flex flex-col items-center gap-4">
                            <Search size={48} className="text-muted" style={{ opacity: 0.2 }} />
                            <p className="text-muted" style={{ fontSize: '1rem', fontWeight: 500 }}>
                                No results found for "<strong>{searchTerm}</strong>".<br />
                                <span style={{ fontSize: '0.875rem' }}>Try Global Discovery for real-time AI-powered web search.</span>
                            </p>
                        </div>
                    </td>
                </tr>
            ) : filteredCompanies.map(c => (
              <tr key={c._id} style={{ borderBottom: '1px solid var(--border-light)' }} className="hover-row">
                <td style={{ padding: '0.75rem 1.5rem' }}>
                  <div className="flex items-center gap-5">
                    <CompanyLogo name={c.name} website={c.website} size={42} />
                    <div style={{ minWidth: 0 }}>
                        <div className="flex items-center gap-2">
                             <div style={{ fontWeight: 700, fontSize: '0.925rem', color: 'var(--text-main)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.name}</div>
                             {c.stage === 'Recently Funded' && <span className="badge" style={{ background: '#fef3c7', color: '#92400e', fontSize: '9px', padding: '1px 6px', fontWeight: 800 }}>HOT</span>}
                        </div>
                        <div className="text-muted" style={{ fontSize: '0.75rem', fontWeight: 500 }}>{c.sector} • {c.location}</div>
                    </div>
                  </div>
                </td>
                <td style={{ padding: '0.75rem 1.5rem' }}>
                    <span className={`badge ${c.stage === 'Recently Funded' ? 'badge-blue' : 'badge-green'}`} style={{ fontSize: '0.65rem', fontWeight: 800 }}>
                        {c.stage.toUpperCase()}
                    </span>
                </td>
                <td style={{ padding: '0.75rem 1.5rem', fontWeight: 800, color: 'var(--text-main)', fontSize: '0.925rem' }}>
                    ${(Number(c.totalFunding) / 1e6).toFixed(1)}M
                </td>
                <td style={{ padding: '0.75rem 1.5rem' }}>
                  <div className="flex -space-x-1.5">
                    {c.investors?.slice(0, 3).map((inv, i) => (
                      <div key={i} title={inv.name} style={{ width: '26px', height: '26px', borderRadius: '50%', background: '#fff', border: '2px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: 800, color: 'var(--primary)', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                        {inv.name[0]}
                      </div>
                    ))}
                    {c.investors?.length > 3 && (
                        <div style={{ width: '26px', height: '26px', borderRadius: '50%', background: 'var(--bg-main)', border: '2px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '9px', fontWeight: 800, color: 'var(--text-muted)' }}>
                            +{c.investors.length - 3}
                        </div>
                    )}
                  </div>
                </td>
                <td style={{ padding: '0.75rem 1.5rem' }}>
                  <div className="flex gap-4">
                    <button 
                      onClick={(e) => { e.stopPropagation(); toggleBookmark('Company', c._id); }} 
                      style={{ border: 'none', background: 'none', cursor: 'pointer', color: savedIds.includes(c._id) ? 'var(--primary)' : 'var(--text-muted)' }}>
                      <Bookmark size={18} fill={savedIds.includes(c._id) ? 'currentColor' : 'none'} strokeWidth={2.5} />
                    </button>
                    <button onClick={() => setSelectedCompany(c)} className="btn btn-outline gap-2" style={{ padding: '6px 14px', fontSize: '0.75rem', borderRadius: '10px' }}>
                        Details <ChevronRight size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedCompany && (
        <div className="modal-overlay" onClick={() => setSelectedCompany(null)}>
          <div className="modal-content" style={{ width: '900px', maxWidth: '95vw' }} onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-4">
                <CompanyLogo name={selectedCompany.name} website={selectedCompany.website} size={48} />
                <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>{selectedCompany.name}</h2>
              </div>
              <button 
                onClick={() => setSelectedCompany(null)}
                style={{ border: 'none', background: 'var(--bg-main)', width: '32px', height: '32px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <X size={20} />
              </button>
            </div>
            
            <CompanyDetails company={selectedCompany} onClose={() => setSelectedCompany(null)} />
          </div>
        </div>
      )}
    </div>
  );
};

export default CompanyList;
