import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import './index.css';

// Layouts & Components
import Navbar from './components/Navbar';
import SwaramAI from './components/SwaramAI';

// Pages
import Home from './pages/Home';
import ArtistProfile from './pages/Artist/ArtistProfile';
import ArtistOnboarding from './pages/Artist/ArtistOnboarding';
import Dashboard from './pages/Dashboard/Dashboard';
import RevenueTracker from './pages/Dashboard/RevenueTracker';
import CommunityImpact from './pages/Dashboard/CommunityImpact';
import Discover from './pages/Fan/Discover';

function App() {
  return (
    <Router>
      <AuthProvider>
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
          <Navbar />
          <main style={{ flex: 1 }}>
            <Routes>
              <Route path="/" element={<><Home /><SwaramAI page="home" /></>} />
              <Route path="/artist/:id" element={<><ArtistProfile /><SwaramAI page="artist" /></>} />
              <Route path="/onboarding" element={<><ArtistOnboarding /><SwaramAI page="onboarding" /></>} />
              <Route path="/dashboard" element={<><Dashboard /><SwaramAI page="dashboard" /></>} />
              <Route path="/revenue" element={<><RevenueTracker /><SwaramAI page="revenue" /></>} />
              <Route path="/impact" element={<><CommunityImpact /><SwaramAI page="impact" /></>} />
              <Route path="/discover" element={<><Discover /><SwaramAI page="discover" /></>} />
            </Routes>
          </main>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
