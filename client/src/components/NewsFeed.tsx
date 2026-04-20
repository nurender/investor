import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Newspaper, ExternalLink, Clock, RefreshCw } from 'lucide-react';

const NewsFeed = () => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const fetchNews = () => {
    axios.get('http://localhost:5000/api/news')
      .then(res => {
        setNews(res.data);
        setLoading(false);
      })
      .catch(err => console.error(err));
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

  if (loading) return <div className="card">Loading News...</div>;

  return (
    <div className="card">
      <div className="flex justify-between mb-4">
        <div className="flex gap-2">
          <Newspaper size={20} className="text-muted" />
          <h3 style={{ margin: 0 }}>Latest Funding News</h3>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={handleSync} 
            className={`btn btn-outline ${syncing ? 'animate-spin' : ''}`} 
            style={{ padding: '4px 8px', fontSize: '0.75rem' }}
            disabled={syncing}
          >
            <RefreshCw size={14} className={syncing ? 'animate-spin' : ''} />
          </button>
          <button className="btn btn-outline" style={{ padding: '4px 8px', fontSize: '0.75rem' }}>View All</button>
        </div>
      </div>

      <div className="grid" style={{ gap: '1rem' }}>
        {news.length > 0 ? (
          news.map(item => (
            <div key={item._id} style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)', background: '#f8fafc' }}>
              <div className="flex justify-between">
                <span className="badge badge-blue" style={{ fontSize: '0.625rem' }}>{item.category || 'General'}</span>
                <div className="flex gap-1 text-muted" style={{ fontSize: '0.625rem' }}>
                  <Clock size={10} /> {new Date(item.publishedAt).toLocaleDateString()}
                </div>
              </div>
              <h4 style={{ fontSize: '0.875rem', margin: '0.5rem 0' }}>{item.title}</h4>
              <div className="flex justify-between items-center">
                <span className="text-muted" style={{ fontSize: '0.75rem' }}>Source: {item.source}</span>
                <a href={item.url} target="_blank" className="text-muted"><ExternalLink size={14} /></a>
              </div>
            </div>
          ))
        ) : (
          <p className="text-muted">No news updates available.</p>
        )}
      </div>
    </div>
  );
};

export default NewsFeed;
