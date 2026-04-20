import { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell 
} from 'recharts';
import { 
  Building2, Users, DollarSign, TrendingUp, ArrowUpRight, 
  Zap, Download, RefreshCw 
} from 'lucide-react';
import { StatCardSkeleton } from '../components/Skeleton';
import AIInsights from '../components/AIInsights.tsx';
import NewsFeed from '../components/NewsFeed.tsx';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = () => {
    axios.get('http://localhost:5000/api/stats')
      .then(res => {
        setStats(res.data);
        setLoading(false);
      })
      .catch(err => console.error(err));
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      const res = await axios.post('http://localhost:5000/api/news/sync');
      alert(res.data.message);
      fetchStats(); // Refresh charts
    } catch (err) {
      console.error(err);
      alert("Sync failed. Check API keys in .env");
    } finally {
      setSyncing(false);
    }
  };

  if (loading) return (
    <div className="container">
      <div className="flex justify-between items-center mb-8">
        <div className="flex flex-col gap-2">
            <h1 style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.04em' }}>Overview</h1>
            <div className="skeleton" style={{ width: '200px', height: '16px' }} />
        </div>
      </div>
      <div className="stats-grid">
        {[1,2,3,4].map(i => <StatCardSkeleton key={i} />)}
      </div>
    </div>
  );

  const cards = [
    { title: 'Total Companies', value: stats.totals.companies, icon: <Building2 size={20} />, change: '+12%', color: 'var(--primary)' },
    { title: 'Total Investors', value: stats.totals.investors, icon: <Users size={20} />, change: '+5%', color: '#10b981' },
    { title: 'Total Funding', value: `$${(stats.totals.funding / 1e6).toFixed(1)}M`, icon: <DollarSign size={20} />, change: '+18%', color: '#f59e0b' },
    { title: 'Growth Score', value: stats.totals.growthScore, icon: <TrendingUp size={20} />, change: 'Explosive', color: '#8b5cf6' },
  ];

  const chartData = stats.sectors.map(s => ({ name: s._id, value: s.count, funding: s.totalFunding / 1e6 }));

  return (
    <div className="container">
      <div className="flex justify-between items-center mb-8">
        <div>
            <h1 style={{ fontSize: '2.25rem', fontWeight: 800, letterSpacing: '-0.05em', color: 'var(--text-main)', marginBottom: '0.25rem' }}>Overview</h1>
            <p className="text-muted" style={{ fontWeight: 500, fontSize: '1rem' }}>Live Market Intelligence & Investor Lead Engine</p>
        </div>
        <div className="flex gap-3">
            <button 
                onClick={handleSync} 
                disabled={syncing}
                className="btn btn-outline gap-2"
                style={{ background: syncing ? 'var(--bg-main)' : 'white', borderRadius: '12px', padding: '10px 20px' }}
            >
                <Zap size={18} className={syncing ? "animate-spin" : ""} fill={syncing ? "currentColor" : "none"} />
                {syncing ? "Scanning Markets..." : "Sync Market Data"}
            </button>
            <button className="btn btn-primary gap-2" style={{ borderRadius: '12px', padding: '10px 20px' }}>
                <Download size={18} /> Generate Report
            </button>
        </div>
      </div>
      
      <div className="stats-grid">
        {cards.map((card, i) => (
          <div key={i} className="card card-glow" style={{ padding: '1.5rem', border: '1px solid var(--border-light)', background: 'white' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
                <div style={{ background: `${card.color}12`, padding: '10px', borderRadius: '12px', color: card.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {card.icon}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', fontWeight: 700, color: '#10b981', background: '#10b98110', padding: '4px 10px', borderRadius: '20px' }}>
                    <ArrowUpRight size={14} strokeWidth={3} /> {card.change}
                </div>
            </div>
            <p className="text-muted" style={{ fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>{card.title}</p>
            <h3 style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.05em' }}>{card.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid mt-10" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))', gap: '2rem' }}>
        <div className="card" style={{ padding: '2rem' }}>
            <div className="flex justify-between mb-8">
                <div>
                   <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Sector Analysis</h3>
                   <p className="text-muted" style={{ fontSize: '0.875rem' }}>Discovered leads by industry vertical</p>
                </div>
                <select style={{ border: '1px solid var(--border-light)', background: 'var(--bg-main)', padding: '6px 12px', borderRadius: '8px', fontSize: '0.8125rem', fontWeight: 600 }}>
                    <option>Last 30 Days</option>
                    <option>Last 6 Months</option>
                </select>
            </div>
            <div style={{ height: '320px' }}>
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                        <XAxis 
                            dataKey="name" 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{fill: '#64748b', fontSize: 11, fontWeight: 700}}
                            dy={10} 
                        />
                        <YAxis hide />
                        <Tooltip 
                            cursor={{fill: 'var(--bg-main)', opacity: 0.5}} 
                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: 'var(--shadow-lg)', padding: '12px', fontSize: '13px', fontWeight: 700 }} 
                        />
                        <Bar 
                            dataKey="value" 
                            fill="var(--primary)" 
                            radius={[8, 8, 0, 0]} 
                            barSize={42}
                        >
                            {chartData.map((_, index) => (
                                <Cell key={`cell-${index}`} fill={index === 0 ? 'var(--primary)' : '#e2e8f0'} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>

        <div className="card" style={{ padding: '2rem' }}>
             <div className="mb-8">
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Portfolio Distribution</h3>
                <p className="text-muted" style={{ fontSize: '0.875rem' }}>Funding concentration across sectors</p>
             </div>
            <div style={{ height: '320px', display: 'flex', alignItems: 'center' }}>
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={chartData}
                            dataKey="funding"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            innerRadius={75}
                            outerRadius={105}
                            paddingAngle={8}
                            stroke="none"
                        >
                            {chartData.map((_, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip />
                    </PieChart>
                </ResponsiveContainer>
                <div style={{ paddingLeft: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {chartData.slice(0, 5).map((d, i) => (
                        <div key={i} className="flex items-center gap-3">
                            <div style={{ width: '10px', height: '10px', borderRadius: '3px', background: COLORS[i % COLORS.length] }}></div>
                            <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-main)', whiteSpace: 'nowrap' }}>{d.name}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
      </div>

      <div className="grid mt-10" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '2.5rem' }}>
        <AIInsights />
        <NewsFeed />
      </div>
    </div>
  );
};

export default Dashboard;
