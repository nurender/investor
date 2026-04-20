import { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Globe, Bookmark, Plus, RefreshCw, X, Sparkles, Filter, CheckCircle, Users } from 'lucide-react';
import { TableRowSkeleton } from '../components/Skeleton';

const InvestorLogo = ({ name, website, size = 32 }) => {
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

const InvestorList = () => {
  const [investors, setInvestors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [savedIds, setSavedIds] = useState([]);
  const [isLiveSearch, setIsLiveSearch] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [activeSectorId, setActiveSectorId] = useState(null);

  useEffect(() => {
    fetchInvestors();
    fetchSavedLeads();

    const handleClickOutside = (e) => {
      if (!e.target.closest('.sector-popover-container')) {
        setActiveSectorId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchInvestors = () => {
    setLoading(true);
    axios.get('http://localhost:5000/api/investors')
      .then(res => {
        setInvestors(res.data);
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
      const res = await axios.post('http://localhost:5000/api/live/search', { query: searchTerm, type: 'investor' });
      setInvestors(res.data);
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

  const filteredInvestors = isLiveSearch ? investors : investors.filter(inv => 
    inv.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inv.sectors.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="container">
      <div className="flex justify-between items-center mb-10">
        <div>
            <h1 style={{ fontSize: '2.25rem', fontWeight: 800, letterSpacing: '-0.05em', marginBottom: '0.25rem' }}>Investor Network</h1>
            <p className="text-muted" style={{ fontSize: '1rem', fontWeight: 500 }}>Premium database of VC firms, angels, and capital partners.</p>
        </div>
        <button className="btn btn-primary gap-2" style={{ borderRadius: '12px' }}>
            <Plus size={18} /> Partner With Us
        </button>
      </div>

      <div className="card mb-8 search-container" style={{ border: '1px solid var(--border-light)', background: 'white', padding: '0.875rem 1.25rem', boxShadow: 'var(--shadow-premium)', display: 'flex', alignItems: 'center', gap: '1rem', borderRadius: '14px' }}>
        <Search className="text-primary" size={20} strokeWidth={2.5} />
        <input 
          type="text" 
          placeholder="Search VC firms, Angels, or sectors..."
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
                Global VC Discovery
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
              <th style={{ padding: '1rem 1.5rem', fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.05em' }}>Investor Firm</th>
              <th style={{ padding: '1rem 1.5rem', fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.05em' }}>Focus Sectors</th>
              <th style={{ padding: '1rem 1.5rem', fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.05em' }}>Type</th>
              <th style={{ padding: '1rem 1.5rem', fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.05em' }}>Portfolio</th>
              <th style={{ padding: '1rem 1.5rem' }}></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
                [1,2,3,4,5,6].map(i => <TableRowSkeleton key={i} />)
            ) : filteredInvestors.length === 0 ? (
                <tr>
                    <td colSpan={5} style={{ padding: '5rem', textAlign: 'center' }}>
                        <div className="flex flex-col items-center gap-4">
                            <Users size={48} className="text-muted" style={{ opacity: 0.2 }} />
                            <p className="text-muted" style={{ fontSize: '1rem', fontWeight: 500 }}>
                                No investors found for "<strong>{searchTerm}</strong>".<br />
                                <span style={{ fontSize: '0.875rem' }}>Try Global VC Discovery for real-time AI-powered web search.</span>
                            </p>
                        </div>
                    </td>
                </tr>
            ) : filteredInvestors.map(inv => (
              <tr key={inv._id} style={{ borderBottom: '1px solid var(--border-light)' }} className="hover-row">
                <td style={{ padding: '0.75rem 1.5rem' }}>
                  <div className="flex items-center gap-5">
                    <InvestorLogo name={inv.name} website={inv.website} size={42} />
                    <div style={{ minWidth: 0 }}>
                        <div className="verified-badge">
                            <div style={{ fontWeight: 700, fontSize: '0.925rem', color: 'var(--text-main)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{inv.name}</div>
                            {inv.verified && <CheckCircle size={16} className="text-primary" fill="currentColor" color="white" />}
                        </div>
                        <div className="text-muted" style={{ fontSize: '0.75rem', fontWeight: 500 }}>{inv.location}</div>
                    </div>
                  </div>
                </td>
                <td style={{ padding: '0.75rem 1.5rem', position: 'relative' }} className="sector-popover-container">
                  <div className="flex flex-wrap gap-2 items-center">
                    {inv.sectors.slice(0, 2).map(s => <span key={s} className="badge badge-blue" style={{ fontSize: '0.65rem', fontWeight: 800 }}>{s.toUpperCase()}</span>)}
                    {inv.sectors.length > 2 && (
                        <div style={{ position: 'relative' }}>
                            <button 
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setActiveSectorId(activeSectorId === inv._id ? null : inv._id);
                                }}
                                className="text-primary hover:underline" 
                                style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 800, padding: 0 }}
                            >
                                +{inv.sectors.length - 2}
                            </button>
                            
                            {activeSectorId === inv._id && (
                                <div 
                                    className="card" 
                                    style={{ 
                                        position: 'absolute', 
                                        top: '100%', 
                                        left: 0, 
                                        zIndex: 100, 
                                        minWidth: '200px', 
                                        padding: '1rem', 
                                        marginTop: '0.5rem',
                                        boxShadow: 'var(--shadow-lg)',
                                        border: '1px solid var(--border-light)',
                                        background: 'rgba(255, 255, 255, 0.98)',
                                        backdropFilter: 'blur(10px)'
                                    }}
                                >
                                    <div className="flex justify-between items-center mb-2">
                                        <span style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase' }}>All Sectors</span>
                                        <X size={12} className="cursor-pointer" onClick={() => setActiveSectorId(null)} />
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {inv.sectors.map(s => <span key={s} className="badge badge-blue" style={{ fontSize: '0.65rem', fontWeight: 800 }}>{s.toUpperCase()}</span>)}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                  </div>
                </td>
                <td style={{ padding: '0.75rem 1.5rem' }}>
                    <span className="badge badge-amber" style={{ fontSize: '0.65rem', fontWeight: 800 }}>{inv.type.toUpperCase()}</span>
                </td>
                <td style={{ padding: '0.75rem 1.5rem' }}>
                    <div style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-main)' }}>{inv.portfolio?.length || 0} Companies</div>
                </td>
                <td style={{ padding: '0.75rem 1.5rem' }}>
                  <div className="flex gap-4 items-center">
                    <button 
                      onClick={() => toggleBookmark('Investor', inv._id)} 
                      style={{ border: 'none', background: 'none', cursor: 'pointer', color: savedIds.includes(inv._id) ? 'var(--primary)' : 'var(--text-muted)' }}>
                      <Bookmark size={18} fill={savedIds.includes(inv._id) ? 'currentColor' : 'none'} strokeWidth={2.5} />
                    </button>
                    <a href={inv.website} target="_blank" rel="noopener noreferrer" className="text-muted hover:text-primary"><Globe size={18} /></a>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default InvestorList;
