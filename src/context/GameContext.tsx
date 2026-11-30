import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';

interface GameState {
  xp: number;
  streak: number;
  level: number;
  lastActive: string | null; // ISO Date string (YYYY-MM-DD)
  completedLessons: string[];
  solvedCases: string[];
  badges: string[];
}

interface GameContextType {
  gameState: GameState;
  addXP: (amount: number, reason: string) => void;
  completeLesson: (lessonId: string) => void;
  solveCase: (caseId: string) => void;
  claimBadge: (badgeId: string) => void;
  resetProgress: () => void;
  notification: { message: string; xp: number; id: number } | null;
  clearNotification: () => void;
}

const DEFAULT_GAME_STATE: GameState = {
  xp: 0,
  streak: 0,
  level: 1,
  lastActive: null,
  completedLessons: [],
  solvedCases: [],
  badges: ['welcome'],
};

const GameContext = createContext<GameContextType | undefined>(undefined);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [gameState, setGameState] = useState<GameState>(DEFAULT_GAME_STATE);
  const [notification, setNotification] = useState<{ message: string; xp: number; id: number } | null>(null);

  // Load from LocalStorage (per user, fallback to guest)
  useEffect(() => {
    const key = user ? `pharmalearn_game_${user.uid}` : 'pharmalearn_game_guest';
    const saved = localStorage.getItem(key);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Verify streak on load
        const verifiedState = verifyStreak(parsed);
        setGameState(verifiedState);
      } catch (e) {
        setGameState(DEFAULT_GAME_STATE);
      }
    } else {
      // Initialize new state, set streak to 1 for today
      const todayStr = new Date().toISOString().split('T')[0];
      const newState = {
        ...DEFAULT_GAME_STATE,
        streak: 1,
        lastActive: todayStr,
        xp: 20, // 20 XP welcome gift!
      };
      setGameState(newState);
      localStorage.setItem(key, JSON.stringify(newState));
      triggerNotification("Cadeau de bienvenue ! PharmaLearn est initialisé.", 20);
    }
  }, [user]);

  // Sync state to localstorage helper
  const saveState = (updatedState: GameState) => {
    const key = user ? `pharmalearn_game_${user.uid}` : 'pharmalearn_game_guest';
    localStorage.setItem(key, JSON.stringify(updatedState));
    setGameState(updatedState);
  };

  const triggerNotification = (message: string, xp: number) => {
    setNotification({ message, xp, id: Date.now() });
  };

  const clearNotification = () => {
    setNotification(null);
  };

  // Check and update streaks
  const verifyStreak = (state: GameState): GameState => {
    if (!state.lastActive) return { ...state, streak: 1, lastActive: new Date().toISOString().split('T')[0] };
    
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    const lastActiveDate = new Date(state.lastActive);
    const diffTime = Math.abs(today.getTime() - lastActiveDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (state.lastActive === todayStr) {
      // Already active today
      return state;
    } else if (diffDays <= 1) {
      // Consecutive day!
      const newStreak = state.streak + 1;
      let extraXP = 15; // Daily streak bonus!
      let messages = `Incroyable ! Votre série continue : ${newStreak} jours consécutifs !`;
      
      return {
        ...state,
        streak: newStreak,
        lastActive: todayStr,
        xp: state.xp + extraXP,
      };
    } else {
      // Streak broken
      return {
        ...state,
        streak: 1, // Reset to 1 day
        lastActive: todayStr,
      };
    }
  };

  // Dynamic Level Calculation (Duolingo style: 100 XP per level)
  const calculateLevel = (xp: number): number => {
    return Math.floor(xp / 100) + 1;
  };

  const addXP = (amount: number, reason: string) => {
    setGameState(prev => {
      const newXP = prev.xp + amount;
      const prevLevel = prev.level;
      const newLevel = calculateLevel(newXP);
      
      let badges = [...prev.badges];
      if (newLevel > prevLevel && !badges.includes(`level_${newLevel}`)) {
        badges.push(`level_${newLevel}`);
        triggerNotification(`Niveau Supérieur ! Vous êtes maintenant Niveau ${newLevel} : ${getLevelTitle(newLevel)} ! 🏆`, 50);
      } else {
        triggerNotification(reason, amount);
      }

      // Check for other XP-based badges
      if (newXP >= 500 && !badges.includes('scholar_500')) {
        badges.push('scholar_500');
        triggerNotification("Badge débloqué : Expert Académique (500 XP) ! 🎓", 100);
      }

      const updated = {
        ...prev,
        xp: newXP,
        level: newLevel,
        badges,
        lastActive: new Date().toISOString().split('T')[0]
      };
      
      const key = user ? `pharmalearn_game_${user.uid}` : 'pharmalearn_game_guest';
      localStorage.setItem(key, JSON.stringify(updated));
      return updated;
    });
  };

  const getLevelTitle = (lvl: number): string => {
    if (lvl <= 2) return "Apprenti Préparateur";
    if (lvl <= 4) return "Technicien Officine";
    if (lvl <= 6) return "Docteur en Pharmacie Junior";
    if (lvl <= 9) return "Professeur d'Université";
    return "Maitre de l'Apothicairerie";
  };

  const completeLesson = (lessonId: string) => {
    setGameState(prev => {
      if (prev.completedLessons.includes(lessonId)) return prev;
      const updatedLessons = [...prev.completedLessons, lessonId];
      const bonusXP = 30; // 30 XP for lesson completion!
      
      let badges = [...prev.badges];
      if (updatedLessons.length >= 1 && !badges.includes('first_lesson')) {
        badges.push('first_lesson');
      }

      const newXP = prev.xp + bonusXP;
      const prevLevel = prev.level;
      const newLevel = calculateLevel(newXP);

      const updated = {
        ...prev,
        completedLessons: updatedLessons,
        xp: newXP,
        level: newLevel,
        badges,
      };
      
      triggerNotification("Cours terminé avec brio ! +30 XP 📚", bonusXP);
      
      const key = user ? `pharmalearn_game_${user.uid}` : 'pharmalearn_game_guest';
      localStorage.setItem(key, JSON.stringify(updated));
      return updated;
    });
  };

  const solveCase = (caseId: string) => {
    setGameState(prev => {
      if (prev.solvedCases.includes(caseId)) return prev;
      const updatedCases = [...prev.solvedCases, caseId];
      const bonusXP = 40; // 40 XP for clinical solving!
      
      const newXP = prev.xp + bonusXP;
      const prevLevel = prev.level;
      const newLevel = calculateLevel(newXP);

      const updated = {
        ...prev,
        solvedCases: updatedCases,
        xp: newXP,
        level: newLevel,
      };

      triggerNotification("Cas Clinique résolu ! +40 XP 🩺", bonusXP);

      const key = user ? `pharmalearn_game_${user.uid}` : 'pharmalearn_game_guest';
      localStorage.setItem(key, JSON.stringify(updated));
      return updated;
    });
  };

  const claimBadge = (badgeId: string) => {
    setGameState(prev => {
      if (prev.badges.includes(badgeId)) return prev;
      const updatedBadges = [...prev.badges, badgeId];
      const updated = { ...prev, badges: updatedBadges };
      
      const key = user ? `pharmalearn_game_${user.uid}` : 'pharmalearn_game_guest';
      localStorage.setItem(key, JSON.stringify(updated));
      return updated;
    });
  };

  const resetProgress = () => {
    const todayStr = new Date().toISOString().split('T')[0];
    const freshState = {
      ...DEFAULT_GAME_STATE,
      lastActive: todayStr,
      streak: 1,
      xp: 20
    };
    saveState(freshState);
    triggerNotification("Progression réinitialisée. Nouveau départ ! 🌱", 0);
  };

  return (
    <GameContext.Provider value={{
      gameState,
      addXP,
      completeLesson,
      solveCase,
      claimBadge,
      resetProgress,
      notification,
      clearNotification
    }}>
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
};
