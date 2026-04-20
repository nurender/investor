import React from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, Users, Building2, Newspaper, Bookmark, Sparkles } from 'lucide-react';

const Navbar = () => {
  return (
    <nav style={{ background: 'white', borderBottom: '1px solid var(--border)', position: 'sticky', top: 0, zIndex: 100 }}>
      <div className="container flex justify-between" style={{ height: '70px' }}>
        <Link to="/" className="flex gap-2" style={{ fontWeight: 800, fontSize: '1.25rem', color: 'var(--primary)' }}>
          <TrendingUp />
          <span>InvestTrack</span>
        </Link>
        <div className="flex gap-4">
          <Link to="/" className="flex gap-2 text-muted hover-primary">
            <Building2 size={18} /> Dashboard
          </Link>
          <Link to="/investors" className="flex gap-2 text-muted hover-primary">
            <Users size={18} /> Investors
          </Link>
          <Link to="/companies" className="flex gap-2 text-muted hover-primary">
            <Newspaper size={18} /> Companies
          </Link>
          <Link to="/matchmaker" className="flex gap-2 text-muted hover-primary">
            <Sparkles size={18} /> Matchmaker
          </Link>
          <Link to="/saved" className="flex gap-2 text-muted hover-primary" style={{ padding: '8px 12px', background: '#f8fafc', borderRadius: '8px' }}>
            <Bookmark size={18} /> Saved Leads
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
