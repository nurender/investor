import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Bookmark, Download, Trash2, ExternalLink, List, LayoutGrid } from 'lucide-react';
import FundraisingBoard from '../components/FundraisingBoard';

const SavedLeads = () => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('list'); // 'list' or 'pipeline'

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = () => {
    axios.get('http://localhost:5000/api/saved-leads')
      .then(res => {
        setLeads(res.data);
        setLoading(false);
      })
      .catch(err => console.error(err));
  };

  const removeLead = (refId) => {
    axios.post('http://localhost:5000/api/saved-leads/toggle', { refId })
      .then(() => fetchLeads())
      .catch(err => console.error(err));
  };

  const exportLeads = () => {
    const headers = ['Type', 'Name', 'Sector/Type', 'Location', 'Status', 'LinkedIn/Website'];
    const rows = leads.map(l => [
      l.type,
      l.data.name,
      l.type === 'Investor' ? l.data.type : l.data.sector,
      l.data.location,
      l.status,
      l.type === 'Investor' ? l.data.linkedIn : l.data.website
    ]);

    let csvContent = "data:text/csv;charset=utf-8,"
      + headers.join(",") + "\n"
      + rows.map(e => e.join(",")).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "saved_leads_crm.csv");
    document.body.appendChild(link);
    link.click();
  };

  if (loading) return <div className="container mt-8">Loading Sales Pipeline...</div>;

  return (
    <div className="container mt-8">
      <div className="flex justify-between mb-8">
        <div>
          <h1>Sales Pipeline & CRM</h1>
          <p className="text-muted">Shortlist, track, and manage your fundraising workflow.</p>
        </div>
        <div className="flex gap-4">
          <div className="flex" style={{ background: '#f1f5f9', padding: '4px', borderRadius: '8px' }}>
            <button
              onClick={() => setView('list')}
              className="btn"
              style={{ background: view === 'list' ? 'white' : 'transparent', boxShadow: view === 'list' ? '0 1px 2px rgba(0,0,0,0.1)' : 'none', padding: '6px 12px' }}
            >
              <List size={18} />
            </button>
            <button
              onClick={() => setView('pipeline')}
              className="btn"
              style={{ background: view === 'pipeline' ? 'white' : 'transparent', boxShadow: view === 'pipeline' ? '0 1px 2px rgba(0,0,0,0.1)' : 'none', padding: '6px 12px' }}
            >
              <LayoutGrid size={18} />
            </button>
          </div>
          <button onClick={exportLeads} className="btn btn-primary gap-2">
            <Download size={18} /> Export for CRM
          </button>
        </div>
      </div>

      {view === 'pipeline' ? (
        <FundraisingBoard leads={leads} onUpdate={fetchLeads} />
      ) : (
        <div className="grid">
          {leads.length > 0 ? (
            leads.map(lead => (
              <div key={lead._id} className="card flex justify-between">
                <div className="flex gap-4">
                  <div style={{ background: lead.type === 'Investor' ? '#dbeafe' : '#dcfce7', padding: '12px', borderRadius: '12px' }}>
                    <Bookmark size={20} />
                  </div>
                  <div>
                    <div className="flex gap-2 mb-1">
                      <span className="badge" style={{ background: '#f1f5f9' }}>{lead.type}</span>
                      <span className="badge badge-blue">{lead.status}</span>
                    </div>
                    <h3 style={{ fontSize: '1.125rem' }}>{lead.data.name}</h3>
                    <p className="text-muted" style={{ fontSize: '0.875rem' }}>{lead.data.location}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <a href={lead.type === 'Investor' ? lead.data.linkedIn : lead.data.website} target="_blank" className="btn btn-outline" style={{ padding: '8px' }}>
                    <ExternalLink size={18} />
                  </a>
                  <button onClick={() => removeLead(lead.refId)} className="btn btn-outline" style={{ padding: '8px', color: '#ef4444' }}>
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="card text-center" style={{ padding: '4rem' }}>
              <Bookmark size={48} className="text-muted mb-4" />
              <h3>No saved leads yet</h3>
              <p className="text-muted">Start bookmarking investors and companies to see them here.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SavedLeads;
