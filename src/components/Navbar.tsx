import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, Pill, HelpCircle, FileText, Bookmark, Menu, X, LogOut, Flame, Zap, Trophy, Users, Bell, MessageSquare, Crown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { auth, signInWithGoogle } from '../lib/firebase';
import { signOut } from 'firebase/auth';
import { GoogleIcon, BowlOfHygieia } from './Icons';

import { useAuth } from '../context/AuthContext';
import { useGame } from '../context/GameContext';
import { useSubscription } from '../context/SubscriptionContext';

const Navbar = () => {
  const [isOpen, setIsOpen] = React.useState(false);
  const { user } = useAuth();
  const { gameState } = useGame();
  const { currentPlan, openUpgradeModal } = useSubscription();
  const location = useLocation();

  const navItems = [
    { name: 'Cours', path: '/cours', icon: BookOpen },
    { name: 'Médicaments', path: '/medicaments', icon: Pill },
    { name: 'Quiz', path: '/quiz', icon: HelpCircle },
    { name: 'Cas Cliniques', path: '/cas-cliniques', icon: FileText },
    { name: 'Fiches', path: '/fiches', icon: Bookmark },
    { name: 'Tarifs', path: '/abonnements', icon: Crown },
    { name: 'Classement', path: '/classement', icon: Trophy },
    { name: 'Notifications', path: '/notifications', icon: Bell },
    { name: 'Feedback', path: '/feedback', icon: MessageSquare },
    ...(user && user.email === 'christianhimbazwa@gmail.com' ? [{ name: 'Visiteurs', path: '/visites', icon: Users }] : []),
  ];

  const isActive = (path: string) => location.pathname === path;

  const [isOnline, setIsOnline] = React.useState(navigator.onLine);

  React.useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleGlobalLogout = () => {
    signOut(auth);
  };

  return (
    <nav className="bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-50">
      {!isOnline && (
        <div className="bg-amber-500 text-white text-[10px] py-0.5 text-center font-black uppercase tracking-[0.3em]">
          Mode Hors-ligne
        </div>
      )}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20">
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-medical-950 rounded-xl flex items-center justify-center shadow-lg shadow-medical-950/20">
                <BowlOfHygieia className="text-white w-6 h-6" />
              </div>
              <span className="text-xl font-display font-black text-gray-900 tracking-tight">
                PharmaLearn<span className="text-medical-600">.</span>
              </span>
            </Link>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-1 overflow-x-auto">
            {navItems.map((item) => (
              <Link
                key={item.name}
                to={item.path}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 whitespace-nowrap shrink-0 ${
                  isActive(item.path)
                    ? 'bg-medical-50 text-medical-700'
                    : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <item.icon className={`w-3.5 h-3.5 ${isActive(item.path) ? 'text-medical-600' : 'text-gray-400'}`} />
                <span>{item.name}</span>
              </Link>
            ))}

            <button
              type="button"
              onClick={() => openUpgradeModal('student_pro')}
              className="ml-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors flex items-center space-x-1.5 whitespace-nowrap shrink-0"
              title="Versions payantes & paiement WhatsApp"
            >
              <Crown className="w-3.5 h-3.5" />
              <span>{currentPlan === 'free' ? 'Passer Pro' : 'Forfait Pro'}</span>
            </button>
            
            {/* Gamification Stats Dashboard Pill */}
            <div className="hidden xl:flex items-center space-x-3 bg-gray-50/80 border border-gray-100 px-3 py-1.5 rounded-2xl ml-2 shrink-0">
              <div className="flex items-center space-x-1" title="Série de jours d'étude">
                <Flame className="w-4 h-4 text-orange-500" />
                <span className="text-xs font-black text-gray-700">{gameState.streak} j</span>
              </div>
              <div className="w-[1px] h-3 bg-gray-200" />
              <div className="flex items-center space-x-1" title="Points d'expérience">
                <Zap className="w-4 h-4 text-amber-500" />
                <span className="text-xs font-black text-gray-700">{gameState.xp} XP</span>
              </div>
              <div className="w-[1px] h-3 bg-gray-200" />
              <div className="flex items-center space-x-1 bg-medical-50/80 border border-medical-100/50 px-2 py-0.5 rounded-lg" title="Niveau d'expertise">
                <Trophy className="w-3 h-3 text-medical-600" />
                <span className="text-[10px] font-black text-medical-700">Niv. {gameState.level}</span>
              </div>
            </div>

            <div className="h-4 w-[1px] bg-gray-200 mx-2 shrink-0" />
            
            {user && (
              <div className="flex items-center space-x-3 pl-1 shrink-0">
                <img src={user.photoURL || ''} alt={user.displayName || ''} className="w-8 h-8 rounded-2xl border-2 border-white shadow-sm ring-1 ring-gray-100" />
                <button 
                  onClick={handleGlobalLogout}
                  className="p-2 text-gray-400 hover:text-medical-950 transition-colors"
                  title="Déconnexion"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            )}
            {!user && (
              <button 
                onClick={signInWithGoogle}
                className="px-5 py-2.5 bg-medical-950 text-white rounded-xl text-sm font-black hover:bg-medical-900 active:scale-[0.98] transition-all flex items-center space-x-4 shadow-lg shadow-medical-950/20"
              >
                <GoogleIcon className="w-4 h-4" />
                <span>Connexion</span>
              </button>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-t border-gray-100 overflow-hidden"
          >
            <div className="px-2 pt-2 pb-3 space-y-1">
              {/* Mobile Gamified Pill */}
              <div className="mx-3 my-4 p-4 bg-gray-50 rounded-2xl border border-gray-100 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Flame className="w-5 h-5 text-orange-500" />
                  <div>
                    <p className="text-[10px] font-black uppercase text-gray-400">Série d'étude</p>
                    <p className="text-xs font-black text-gray-900">{gameState.streak} jours d'affilée</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Zap className="w-5 h-5 text-amber-500" />
                  <div>
                    <p className="text-[10px] font-black uppercase text-gray-400">Expérience</p>
                    <p className="text-xs font-black text-gray-900">{gameState.xp} XP</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2 bg-white px-3 py-1.5 rounded-xl shadow-sm border border-gray-100">
                  <Trophy className="w-4 h-4 text-medical-600 animate-bounce" />
                  <div>
                    <p className="text-[9px] font-black uppercase text-medical-700 leading-none">Niveau</p>
                    <p className="text-xs font-black text-gray-900">{gameState.level}</p>
                  </div>
                </div>
              </div>

              {navItems.map((item) => (
                <Link
                  key={item.name}
                  to={item.path}
                  onClick={() => setIsOpen(false)}
                  className={`block px-3 py-3 rounded-xl text-base font-bold flex items-center space-x-4 ${
                    isActive(item.path)
                      ? 'bg-medical-50 text-medical-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <item.icon className="w-5 h-5 opacity-70" />
                  <span>{item.name}</span>
                </Link>
              ))}
              <div className="px-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    openUpgradeModal('student_pro');
                  }}
                  className="w-full px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold flex items-center justify-center space-x-2"
                >
                  <Crown className="w-4 h-4" />
                  <span>{currentPlan === 'free' ? 'Passer Pro (WhatsApp)' : 'Gérer mon forfait Pro'}</span>
                </button>
              </div>
              {user ? (
                <button
                  onClick={handleGlobalLogout}
                  className="w-full text-left px-3 py-3 text-red-600 font-bold text-sm flex items-center space-x-4"
                >
                  <LogOut className="w-5 h-5" />
                  <span>Déconnexion</span>
                </button>
              ) : (
                <div className="mt-6 px-3 pb-4">
                  <button
                    onClick={signInWithGoogle}
                    className="w-full text-left px-4 py-4 text-white font-black text-sm flex items-center space-x-4 bg-medical-950 rounded-2xl shadow-xl shadow-medical-950/20"
                  >
                    <GoogleIcon className="w-5 h-5" />
                    <span>Connexion Google</span>
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
