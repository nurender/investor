import React, { useState } from 'react';
import axios from 'axios';
import { Sparkles, ArrowRight, Target, CheckCircle2 } from 'lucide-react';

const Matchmaker = () => {
  const [profile, setProfile] = useState({
    sectors: '',
    stage: 'Seed',
    region: 'India',
    targetFunding: 1000000
  });
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleMatch = (e) => {
    e.preventDefault();
    setLoading(true);
    // Split sectors by comma
    const sectorList = profile.sectors.split(',').map(s => s.trim());
    axios.post('http://localhost:5000/api/matchmaker', { ...profile, sectors: sectorList })
      .then(res => {
        setResults(res.data);
        setLoading(false);
      })
      .catch(err => console.error(err));
  };

  return (
    <div className="container mt-8">
      <div className="flex gap-2 mb-4" style={{ color: 'var(--primary)' }}>
        <Sparkles size={24} />
        <h1>AI Matchmaker</h1>
      </div>
      <p className="text-muted mb-8">Enter your startup details and our AI will find the best investors for you.</p>

      <div className="grid" style={{ gridTemplateColumns: '1fr 2fr', gap: '3rem' }}>
        <div>
          <form className="card" onSubmit={handleMatch}>
            <h3 className="mb-4">Startup Profile</h3>
            
            <div className="mb-4">
              <label className="text-muted" style={{ display: 'block', marginBottom: '0.5rem' }}>Focus Sectors (comma separated)</label>
              <input 
                type="text" 
                placeholder="e.g. Fintech, SaaS, AI" 
                className="btn btn-outline" 
                style={{ width: '100%', textAlign: 'left' }}
                value={profile.sectors}
                onChange={(e) => setProfile({...profile, sectors: e.target.value})}
                required
              />
            </div>

            <div className="mb-4">
              <label className="text-muted" style={{ display: 'block', marginBottom: '0.5rem' }}>Investment Stage</label>
              <select 
                 className="btn btn-outline" 
                 style={{ width: '100%', textAlign: 'left' }}
                 value={profile.stage}
                 onChange={(e) => setProfile({...profile, stage: e.target.value})}
              >
                <option value="Pre-seed">Pre-seed</option>
                <option value="Seed">Seed</option>
                <option value="Series A">Series A</option>
                <option value="Series B">Series B</option>
              </select>
            </div>

            <div className="mb-4">
              <label className="text-muted" style={{ display: 'block', marginBottom: '0.5rem' }}>Target Region</label>
              <select 
                 className="btn btn-outline" 
                 style={{ width: '100%', textAlign: 'left' }}
                 value={profile.region}
                 onChange={(e) => setProfile({...profile, region: e.target.value})}
              >
                <option value="India">India</option>
                <option value="USA">USA</option>
                <option value="SE Asia">SE Asia</option>
                <option value="Global">Global</option>
              </select>
            </div>

            <div className="mb-8">
              <label className="text-muted" style={{ display: 'block', marginBottom: '0.5rem' }}>Target Funding ($)</label>
              <input 
                type="number" 
                className="btn btn-outline" 
                style={{ width: '100%', textAlign: 'left' }}
                value={profile.targetFunding}
                onChange={(e) => setProfile({...profile, targetFunding: parseInt(e.target.value)})}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
              {loading ? 'Analyzing...' : 'Find Matches'}
            </button>
          </form>
        </div>

        <div>
           {results.length > 0 ? (
             <div className="grid">
               {results.map(res => (
                 <div key={res._id} className="card flex justify-between">
                    <div style={{ flex: 1 }}>
                      <div className="flex gap-4">
                        <div style={{ position: 'relative' }}>
                          <svg width="60" height="60">
                            <circle cx="30" cy="30" r="28" fill="none" stroke="#e2e8f0" strokeWidth="4" />
                            <circle cx="30" cy="30" r="28" fill="none" stroke="var(--primary)" strokeWidth="4" strokeDasharray={`${res.matchScore * 1.76} 1000`} transform="rotate(-90 30 30)" />
                          </svg>
                          <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', fontWeight: 800, fontSize: '0.75rem' }}>
                            {res.matchScore}%
                          </div>
                        </div>
                        <div>
                          <h3 style={{ margin: 0 }}>{res.name}</h3>
                          <p className="text-muted">{res.location}</p>
                        </div>
                      </div>
                      
                      <div className="mt-4">
                        <p className="text-muted mb-2" style={{ fontSize: '0.75rem' }}>Match Factors:</p>
                        {res.matchFactors.map((f, i) => (
                          <div key={i} className="flex gap-2" style={{ fontSize: '0.75rem', marginBottom: '4px' }}>
                            <CheckCircle2 size={12} className="text-success" /> {f}
                          </div>
                        ))}
                      </div>
                    </div>
                    <button className="btn btn-outline" style={{ height: 'fit-content' }}>
                      <ArrowRight size={18} />
                    </button>
                 </div>
               ))}
             </div>
           ) : (
             <div className="card text-center" style={{ padding: '5rem', background: '#f8fafc', borderStyle: 'dashed' }}>
                <Target size={48} className="text-muted mb-4" />
                <h3>No results yet</h3>
                <p className="text-muted">Fill out the form on the left to see your matched investors.</p>
             </div>
           )}
        </div>
      </div>
    </div>
  );
};

export default Matchmaker;
