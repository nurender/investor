import { useState, useEffect } from 'react';
import axios from 'axios';
import { Newspaper, Clock, RefreshCw, Search, ArrowUpRight, TrendingUp, Zap, Filter, ZapOff, Sparkles } from 'lucide-react';
import { CardSkeleton } from '../components/Skeleton';

const SourceLogo = ({ source }) => {
  const getInitials = (n) => n[0].toUpperCase();
  const domain = source.toLowerCase().includes('inc42') ? 'inc42.com' : 
                 source.toLowerCase().includes('yourstory') ? 'yourstory.com' :
                 source.toLowerCase().includes('techcrunch') ? 'techcrunch.com' : 
                 source.toLowerCase().includes('economic') ? 'economictimes.indiatimes.com' : null;

  return (
    <div style={{ 
      width: '26px', 
      height: '26px', 
      borderRadius: '8px', 
      overflow: 'hidden', 
      background: 'white', 
      border: '1px solid var(--border-light)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: 'var(--primary)',
      fontWeight: '900',
      fontSize: '11px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.04)'
    }}>
      {domain ? (
        <img 
          src={`https://logo.clearbit.com/${domain}`} 
          alt={source}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          onError={(e) => { e.target.style.display = 'none'; e.target.parentElement.innerText = getInitials(source); }}
        />
      ) : getInitials(source)}
    </div>
  );
};

const NewsPage = () => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchNews = () => {
    setLoading(true);
    axios.get('http://localhost:5000/api/news')
      .then(res => {
        setNews(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchNews();
  }, []);

  const handleSync = async () => {
    setSyncing(true);
    try {
      await axios.post('http://localhost:5000/api/news/sync', { purge: true });
      fetchNews();
    } catch (err) {
      console.error('Sync failed:', err);
    } finally {
      setSyncing(false);
    }
  };

  const filteredNews = news.filter(item => 
    item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.source.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container">
      <div className="flex justify-between items-center mb-10">
        <div>
            <h1 style={{ fontSize: '2.5rem', fontWeight: 800, letterSpacing: '-0.06em', color: 'var(--text-main)', marginBottom: '0.25rem' }}>Market Intelligence</h1>
            <p className="text-muted" style={{ fontWeight: 500, fontSize: '1.125rem' }}>Real-time funding signals & strategic insights.</p>
        </div>
        <div className="flex gap-4">
           <button 
                onClick={handleSync} 
                disabled={syncing}
                className="btn btn-outline gap-2"
                style={{ background: syncing ? 'var(--bg-main)' : 'white', borderRadius: '14px', padding: '12px 24px', fontWeight: 700, boxShadow: 'var(--shadow-premium)' }}
            >
                <Zap size={18} className={syncing ? "animate-spin" : ""} fill={syncing ? "currentColor" : "none"} />
                {syncing ? "Syncing..." : "Live Sync"}
            </button>
            <button className="btn btn-primary gap-2" style={{ borderRadius: '14px', padding: '12px 24px', fontWeight: 700, boxShadow: 'var(--shadow-premium)' }}>
                <Sparkles size={18} /> Deep Insights
            </button>
        </div>
      </div>

      <div className="card mb-10 search-container" style={{ border: '1px solid var(--border-light)', background: 'white', padding: '1rem 1.5rem', boxShadow: 'var(--shadow-premium)', display: 'flex', alignItems: 'center', gap: '1.25rem', borderRadius: '18px', maxWidth: '650px' }}>
        <Search className="text-primary" size={24} strokeWidth={2.5} />
        <input 
          type="text" 
          placeholder="Research signals by team, sector, or source..."
          style={{ border: 'none', background: 'transparent', width: '100%', outline: 'none', fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-main)', paddingLeft: '4px' }}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <button className="btn btn-outline" style={{ padding: '10px', borderRadius: '12px', border: 'none', background: 'var(--bg-main)' }}>
            <Filter size={20} className="text-muted" />
        </button>
      </div>

      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '2rem' }}>
        {loading ? (
          [1,2,3,4,5,6].map(i => <CardSkeleton key={i} />)
        ) : filteredNews.length > 0 ? (
          filteredNews.map((item) => (
            <div key={item._id} className="card card-glow hover-row-subtle" style={{ 
                display: 'flex', 
                flexDirection: 'column', 
                padding: '1.75rem', 
                background: 'white', 
                border: '1px solid var(--border-light)', 
                borderRadius: '24px',
                position: 'relative',
                boxShadow: 'var(--shadow-premium)'
            }}>
              <div className="flex justify-between items-start mb-6">
                <div className="flex gap-2">
                    <span className="badge badge-blue" style={{ fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', padding: '6px 12px', letterSpacing: '0.05em' }}>{item.category || 'SIGNAL'}</span>
                    <span className="badge badge-green" style={{ fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', padding: '6px 12px' }}>HOT</span>
                </div>
                <div className="flex items-center gap-1.5 text-muted" style={{ fontSize: '0.8rem', fontWeight: 700 }}>
                  <Clock size={16} strokeWidth={2.5} /> {new Date(item.publishedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                </div>
              </div>
              
              <h3 style={{ fontSize: '1.35rem', fontWeight: 800, lineHeight: '1.3', marginBottom: '1.75rem', flex: 1, letterSpacing: '-0.03em', color: 'var(--text-main)' }}>
                {item.title}
              </h3>
              
              <div className="flex justify-between items-center pt-6" style={{ borderTop: '1px solid var(--border-light)' }}>
                <div className="flex items-center gap-3">
                    <SourceLogo source={item.source} />
                    <span style={{ fontSize: '0.925rem', fontWeight: 700, color: 'var(--text-main)' }}>{item.source}</span>
                </div>
                <a 
                    href={item.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-primary" 
                    style={{ fontSize: '0.925rem', fontWeight: 800, textDecoration: 'none' }}
                >
                    View Logic <ArrowUpRight size={18} strokeWidth={3} />
                </a>
              </div>
            </div>
          ))
        ) : (
          <div className="card" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '10rem', background: 'white', border: '1px dashed var(--border)', borderRadius: '32px' }}>
             <ZapOff size={80} className="text-muted" style={{ opacity: 0.1, marginBottom: '2rem' }} />
             <p className="text-muted" style={{ fontSize: '1.5rem', fontWeight: 600 }}>
                No Insights Found.<br />
                <span style={{ fontSize: '1rem', fontWeight: 500, opacity: 0.7 }}>We couldn't find any financial signals matching your criteria.</span>
             </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default NewsPage;
