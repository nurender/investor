import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, Building2, Bookmark, Flame, Newspaper, LogOut, ChevronRight, User } from 'lucide-react';

const Sidebar = () => {
  const location = useLocation();

  const menuItems = [
    { name: 'Overview', path: '/', icon: LayoutDashboard },
    { name: 'Companies', path: '/companies', icon: Building2 },
    { name: 'Investors', path: '/investors', icon: Users },
    { name: 'News Feed', path: '/news', icon: Newspaper },
    { name: 'Matchmaker', path: '/matchmaker', icon: Flame },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div style={{ 
      width: '260px', 
      height: '100vh', 
      background: 'white', 
      borderRight: '1px solid var(--border)',
      display: 'flex',
      flexDirection: 'column',
      position: 'sticky',
      top: 0
    }}>
      <div style={{ padding: '2rem 1.75rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <div style={{ 
          width: '36px', 
          height: '36px', 
          background: 'linear-gradient(135deg, var(--primary), #818cf8)', 
          borderRadius: '10px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          boxShadow: '0 4px 12px rgba(99, 102, 241, 0.3)'
        }}>
          <Bookmark size={20} fill="currentColor" />
        </div>
        <span style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '-0.025em', color: 'var(--text-main)' }}>
          InvestTrack
        </span>
      </div>

      <nav style={{ flex: 1, padding: '0 0.875rem' }}>
        <div style={{ marginBottom: '1rem', paddingLeft: '1rem', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
          Platform Hub
        </div>
        {menuItems.map((item) => (
          <Link 
            key={item.path} 
            to={item.path}
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.875rem', 
              padding: '0.75rem 1rem',
              borderRadius: '0.75rem',
              textDecoration: 'none',
              color: isActive(item.path) ? 'var(--primary)' : 'var(--text-main)',
              background: isActive(item.path) ? 'var(--primary-light)' : 'transparent',
              fontWeight: isActive(item.path) ? 700 : 500,
              fontSize: '0.9375rem',
              marginBottom: '4px'
            }}
            className="hover-sidebar-item"
          >
            <item.icon size={20} strokeWidth={isActive(item.path) ? 2.5 : 2} />
            <span style={{ flex: 1 }}>{item.name}</span>
            {isActive(item.path) && <ChevronRight size={14} />}
          </Link>
        ))}
        
        <div style={{ marginTop: '2rem', marginBottom: '1rem', paddingLeft: '1rem', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
          Personal
        </div>
        <Link 
          to="/saved" 
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.875rem', 
            padding: '0.75rem 1rem', 
            textDecoration: 'none', 
            color: isActive('/saved') ? 'var(--primary)' : 'var(--text-main)',
            background: isActive('/saved') ? 'var(--primary-light)' : 'transparent',
            borderRadius: '0.75rem',
            fontWeight: isActive('/saved') ? 700 : 500,
            fontSize: '0.9375rem'
          }}
          className="hover-sidebar-item"
        >
          <Bookmark size={20} strokeWidth={isActive('/saved') ? 2.5 : 2} /> Saved Items
        </Link>
      </nav>

      <div style={{ padding: '1.25rem', borderTop: '1px solid var(--border-light)' }}>
        <div className="card" style={{ padding: '0.75rem', border: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'var(--bg-main)', position: 'relative' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'white', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <User size={20} className="text-primary" />
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontSize: '0.875rem', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Shishir Singh</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Administrator</div>
          </div>
          <button style={{ border: 'none', background: 'none', color: 'var(--danger)', cursor: 'pointer', padding: '4px' }} title="Sign Out">
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
