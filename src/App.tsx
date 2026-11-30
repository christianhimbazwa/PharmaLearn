import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Courses from './pages/Courses';
import CourseDetail from './pages/CourseDetail';
import Drugs from './pages/Drugs';
import Quiz from './pages/Quiz';
import Cases from './pages/Cases';
import Cards from './pages/Cards';
import Simulation from './pages/Simulation';
import Visits from './pages/Visits';
import Leaderboard from './pages/Leaderboard';
import Notifications from './pages/Notifications';
import Feedback from './pages/Feedback';
import Pricing from './pages/Pricing';
import LoginGate from './components/LoginGate';
import UserGuide from './components/UserGuide';
import WhatsAppPaymentModal from './components/WhatsAppPaymentModal';

import { AuthProvider, useAuth } from './context/AuthContext';
import { GameProvider } from './context/GameContext';
import { SubscriptionProvider } from './context/SubscriptionContext';
import { GameToast } from './components/GameToast';
import { Pill } from 'lucide-react';

function App() {
  return (
    <AuthProvider>
      <SubscriptionProvider>
        <GameProvider>
          <Router>
            <AppContent />
          </Router>
        </GameProvider>
      </SubscriptionProvider>
    </AuthProvider>
  );
}

function AppContent() {
  const { user, loading } = useAuth();
  const location = useLocation();
  const isSimulation = location.pathname === '/simulation';

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center">
        <div className="w-16 h-16 bg-emerald-600 rounded-2xl flex items-center justify-center animate-pulse shadow-xl">
          <Pill className="text-white w-8 h-8 rotate-12" />
        </div>
        <p className="mt-4 text-emerald-900 font-bold tracking-widest uppercase text-xs">PharmaExpert 2026</p>
      </div>
    );
  }

  if (!user) {
    return <LoginGate />;
  }

  return (
    <div className={`min-h-screen ${isSimulation ? 'bg-[#050505]' : 'bg-white'} flex flex-col font-sans`}>
      {!isSimulation && <Navbar />}
      <GameToast />
      <UserGuide />
      <WhatsAppPaymentModal />
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/cours" element={<Courses />} />
          <Route path="/cours/:id" element={<CourseDetail />} />
          <Route path="/medicaments" element={<Drugs />} />
          <Route path="/quiz" element={<Quiz />} />
          <Route path="/cas-cliniques" element={<Cases />} />
          <Route path="/fiches" element={<Cards />} />
          <Route path="/simulation" element={<Simulation />} />
          <Route path="/visites" element={<Visits />} />
          <Route path="/classement" element={<Leaderboard />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/feedback" element={<Feedback />} />
          <Route path="/abonnements" element={<Pricing />} />
        </Routes>
      </main>
      {!isSimulation && <Footer />}
    </div>
  );
}

export default App;
