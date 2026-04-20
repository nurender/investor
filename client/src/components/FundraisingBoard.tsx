import React from 'react';
import axios from 'axios';
import { Target, MessageSquare, Presentation, Search, CheckCircle, XCircle } from 'lucide-react';

const COLUMNS = [
  { id: 'Shortlisted', title: 'Shortlisted', icon: <Target size={18} />, color: '#f1f5f9' },
  { id: 'Contacted', title: 'Reached Out', icon: <MessageSquare size={18} />, color: '#dbeafe' },
  { id: 'Meeting', title: 'Pitching', icon: <Presentation size={18} />, color: '#f3e8ff' },
  { id: 'Due Diligence', title: 'Due Diligence', icon: <Search size={18} />, color: '#fef3c7' },
  { id: 'Funded', title: 'Funded', icon: <CheckCircle size={18} />, color: '#dcfce7' },
];

const FundraisingBoard = ({ leads, onUpdate }) => {
  const handleStatusChange = (refId, newStatus) => {
    axios.patch(`http://localhost:5000/api/saved-leads/${refId}/status`, { status: newStatus })
      .then(() => onUpdate())
      .catch(err => console.error(err));
  };

  return (
    <div style={{ display: 'flex', gap: '1rem', overflowX: 'auto', paddingBottom: '2rem' }}>
      {COLUMNS.map(col => (
        <div key={col.id} style={{ minWidth: '280px', flex: 1, background: '#f8fafc', borderRadius: '12px', padding: '1rem', border: '1px solid var(--border)' }}>
          <div className="flex gap-2 mb-4" style={{ fontWeight: 700 }}>
            <span style={{ color: 'var(--primary)' }}>{col.icon}</span>
            <span>{col.title}</span>
            <span className="badge" style={{ background: '#e2e8f0', marginLeft: 'auto' }}>
              {leads.filter(l => l.status === col.id).length}
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {leads.filter(l => l.status === col.id).map(lead => (
              <div key={lead._id} className="card" style={{ padding: '1rem', cursor: 'grab' }}>
                <span className="badge" style={{ fontSize: '0.625rem', background: lead.priority === 'High' ? '#fee2e2' : '#f1f5f9', color: lead.priority === 'High' ? '#991b1b' : 'inherit' }}>
                  {lead.priority} Priority
                </span>
                <h4 style={{ margin: '0.5rem 0', fontSize: '0.9rem' }}>{lead.data.name}</h4>
                <div className="text-muted" style={{ fontSize: '0.75rem' }}>{lead.data.location}</div>

                <div className="flex gap-1 mt-4 pt-2" style={{ borderTop: '1px solid var(--border)' }}>
                  <select
                    style={{ width: '100%', border: 'none', background: 'transparent', fontSize: '0.75rem', outline: 'none', cursor: 'pointer' }}
                    value={lead.status}
                    onChange={(e) => handleStatusChange(lead.refId, e.target.value)}
                  >
                    {COLUMNS.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default FundraisingBoard;
