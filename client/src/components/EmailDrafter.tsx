import React, { useState } from 'react';
import axios from 'axios';
import { Send, Copy, RefreshCw, Mail, Sparkles } from 'lucide-react';

const EmailDrafter = ({ targetId, targetName, targetType }) => {
  const [userStartup, setUserStartup] = useState('');
  const [userVision, setUserVision] = useState('');
  const [pitch, setPitch] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const generatePitch = async () => {
    if (!userStartup || !userVision) {
      alert("Please enter your startup details first!");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post('http://localhost:5000/api/generate-pitch', {
        targetId,
        targetType,
        userStartupName: userStartup,
        userVision
      });
      setPitch(res.data.pitch);
    } catch (err) {
      console.error(err);
      alert("Failed to generate pitch. Check server console.");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(pitch);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="card" style={{ background: '#f8fafc', border: '1px solid var(--border)' }}>
      <div className="flex gap-2 mb-4" style={{ color: 'var(--primary)' }}>
        <Sparkles size={20} />
        <h3 style={{ margin: 0 }}>AI Pitch Drafter</h3>
      </div>

      {!pitch ? (
        <div className="grid" style={{ gap: '1rem' }}>
          <div>
            <label style={{ fontSize: '0.75rem', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Your Startup Name</label>
            <input 
              type="text" 
              className="btn btn-outline" 
              style={{ width: '100%', textAlign: 'left', cursor: 'text' }}
              placeholder="e.g. InvestTrack"
              value={userStartup}
              onChange={(e) => setUserStartup(e.target.value)}
            />
          </div>
          <div>
            <label style={{ fontSize: '0.75rem', fontWeight: 600, display: 'block', marginBottom: '4px' }}>One-line Vision</label>
            <textarea 
              className="btn btn-outline" 
              style={{ width: '100%', textAlign: 'left', cursor: 'text', height: '60px', padding: '10px' }}
              placeholder="e.g. AI-powered intelligence for venture capital and deal sourcing."
              value={userVision}
              onChange={(e) => setUserVision(e.target.value)}
            />
          </div>
          <button 
            onClick={generatePitch} 
            disabled={loading}
            className="btn btn-primary gap-2"
          >
            {loading ? <RefreshCw size={16} className="animate-spin" /> : <Sparkles size={16} />}
            Generate Personalized Pitch
          </button>
        </div>
      ) : (
        <div>
          <div style={{ position: 'relative' }}>
            <textarea 
              value={pitch}
              onChange={(e) => setPitch(e.target.value)}
              style={{ 
                width: '100%', 
                height: '300px', 
                padding: '1rem', 
                borderRadius: '8px', 
                border: '1px solid var(--border)',
                fontFamily: 'inherit',
                fontSize: '0.875rem',
                lineHeight: '1.5',
                resize: 'none'
              }}
            />
            <div className="flex gap-2" style={{ position: 'absolute', bottom: '1rem', right: '1rem' }}>
              <button onClick={copyToClipboard} className="btn btn-outline" style={{ background: 'white', padding: '6px 12px', fontSize: '0.75rem' }}>
                <Copy size={14} className="mr-2" /> {copied ? 'Copied!' : 'Copy'}
              </button>
              <button onClick={() => setPitch('')} className="btn btn-outline" style={{ background: 'white', padding: '6px 12px', fontSize: '0.75rem' }}>
                <RefreshCw size={14} className="mr-2" /> Regeneate
              </button>
            </div>
          </div>
          <div className="mt-4 flex gap-2">
             <a 
              href={`mailto:?subject=${encodeURIComponent(pitch.split('\n')[0].replace('Subject: ', ''))}&body=${encodeURIComponent(pitch.split('\n').slice(2).join('\n'))}`}
              className="btn btn-primary gap-2"
              style={{ flex: 1 }}
             >
               <Send size={16} /> Open in Mail App
             </a>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmailDrafter;
