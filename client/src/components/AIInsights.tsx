import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Sparkles, TrendingUp, UserCheck, AlertCircle } from 'lucide-react';

const AIInsights = () => {
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('http://localhost:5000/api/insights')
      .then(res => {
        setInsights(res.data);
        setLoading(false);
      })
      .catch(err => console.error(err));
  }, []);

  if (loading) return <div className="card">Loading AI Insights...</div>;

  return (
    <div className="card" style={{ background: 'linear-gradient(135deg, #eff6ff 0%, #ffffff 100%)', border: '1px solid #bfdbfe' }}>
      <div className="flex gap-2 mb-4" style={{ color: 'var(--primary)' }}>
        <Sparkles size={20} />
        <h3 style={{ margin: 0 }}>AI Smart Insights</h3>
      </div>

      <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        <div>
          <div className="flex gap-2 text-muted mb-2">
            <TrendingUp size={16} />
            <span style={{ fontSize: '0.875rem' }}>Trending Sector</span>
          </div>
          <h4 style={{ fontSize: '1.25rem', color: 'var(--primary)' }}>{insights.trendingSector}</h4>
          <p className="text-muted mt-2" style={{ fontSize: '0.875rem' }}>{insights.recommendation}</p>
        </div>

        <div>
          <div className="flex gap-2 text-muted mb-2">
            <UserCheck size={16} />
            <span style={{ fontSize: '0.875rem' }}>Recommended Investors</span>
          </div>
          <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
            {insights.hotInvestors.map(inv => (
              <span key={inv._id} className="badge badge-blue">{inv.name}</span>
            ))}
          </div>
          <div className="mt-4 p-3" style={{ background: '#f8fafc', borderRadius: '8px', border: '1px dashed var(--border)' }}>
            <div className="flex gap-2" style={{ fontSize: '0.75rem', color: '#1e40af' }}>
              <AlertCircle size={14} />
              <span>Investment activity in <b>{insights.trendingSector}</b> is up 24% this week.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIInsights;
