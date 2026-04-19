import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import HackNavBar from './components/HackNavBar';
import HeroPage from './pages/HeroPage';
import PeoplePage from './pages/PeoplePage';
import TeamsPage from './pages/TeamsPage';
import HackathonsPage from './pages/HackathonsPage';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import GitHubAnalysisPage from './pages/GitHubAnalysisPage';
import Footer from './components/Footer';
import SplineBackground from './components/SplineBackground';
import OriginalAwardPage from './pages/OriginalAwardPage';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="relative min-h-screen w-screen overflow-x-hidden bg-[#0a0a1a]">
          <SplineBackground />
          <HackNavBar />
          <div className="relative z-10 w-full">
            <Routes>
              <Route path="/" element={<HeroPage />} />
              <Route path="/award" element={<OriginalAwardPage />} />
              <Route path="/people" element={<PeoplePage />} />
              <Route path="/teams" element={<TeamsPage />} />
              <Route path="/hackathons" element={<HackathonsPage />} />
              <Route path="/login" element={<AuthPage mode="login" />} />
              <Route path="/signup" element={<AuthPage mode="signup" />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/github-analysis" element={<GitHubAnalysisPage />} />
            </Routes>
          </div>
          <Footer />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: {
                background: '#111127',
                color: '#fff',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '12px',
              },
              success: {
                iconTheme: { primary: '#7c3aed', secondary: '#fff' },
              },
              error: {
                iconTheme: { primary: '#ef4444', secondary: '#fff' },
              },
            }}
          />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
