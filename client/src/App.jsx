import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import InvestorList from './pages/InvestorList';
import CompanyList from './pages/CompanyList';

function App() {
  return (
    <Router>
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Navbar />
        <main style={{ flex: 1, paddingBottom: '3rem' }}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/investors" element={<InvestorList />} />
            <Route path="/companies" element={<CompanyList />} />
          </Routes>
        </main>
        <footer style={{ padding: '2rem', textAlign: 'center', borderTop: '1px solid var(--border)', background: 'white' }}>
          <p className="text-muted">© 2026 InvestTrack Intelligence Platform. All rights reserved.</p>
        </footer>
      </div>
    </Router>
  );
}

export default App;
