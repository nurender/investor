import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar.tsx';
import Dashboard from './pages/Dashboard.tsx';
import InvestorList from './pages/InvestorList.tsx';
import CompanyList from './pages/CompanyList.tsx';
import NewsPage from './pages/NewsPage.tsx';
import SavedLeads from './pages/SavedLeads.tsx';
import Matchmaker from './pages/Matchmaker.tsx';

function App() {
  return (
    <Router>
      <div className="app-layout">
        {/* Sidebar Navigation */}
        <Sidebar />
        
        {/* Main Content Area */}
        <div className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/investors" element={<InvestorList />} />
            <Route path="/companies" element={<CompanyList />} />
            <Route path="/news" element={<NewsPage />} />
            <Route path="/saved" element={<SavedLeads />} />
            <Route path="/matchmaker" element={<Matchmaker />} />
          </Routes>
          
          <footer style={{ marginTop: '4rem', padding: '2rem 0', borderTop: '1px solid var(--border-light)' }}>
            <p className="text-muted">© 2026 InvestTrack Intelligence Platform. Built for Startup Excellence.</p>
          </footer>
        </div>
      </div>
    </Router>
  );
}

export default App;
