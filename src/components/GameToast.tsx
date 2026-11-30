import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useGame } from '../context/GameContext';
import { Sparkles, Trophy, Flame, Zap } from 'lucide-react';

export const GameToast: React.FC = () => {
  const { notification, clearNotification } = useGame();

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        clearNotification();
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [notification, clearNotification]);

  return (
    <AnimatePresence>
      {notification && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 md:left-auto md:right-8 md:translate-x-0 z-[9999] w-[calc(100%-2rem)] max-w-sm px-4 md:px-0">
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 350, damping: 25 }}
            onClick={clearNotification}
            className="cursor-pointer bg-slate-900/95 backdrop-blur-xl border border-emerald-500/30 text-white p-5 rounded-[2rem] shadow-2xl shadow-emerald-900/20 flex items-start space-x-4 relative overflow-hidden group"
          >
            {/* Ambient Background Glow */}
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 to-transparent pointer-events-none" />
            
            {/* Particle Glow effect on the left */}
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center shrink-0 shadow-lg shadow-emerald-500/20 animate-pulse">
              {notification.message.includes("Niveau") ? (
                <Trophy className="w-6 h-6 text-slate-900" />
              ) : notification.message.includes("série") ? (
                <Flame className="w-6 h-6 text-slate-900" />
              ) : (
                <Zap className="w-6 h-6 text-slate-900" />
              )}
            </div>

            <div className="flex-1 min-w-0 pr-4">
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-400 block mb-1">
                {notification.xp > 0 ? `+${notification.xp} XP Gagnés` : 'Succès d\'Apprentissage'}
              </span>
              <p className="text-sm font-bold text-gray-100 leading-tight">
                {notification.message}
              </p>
            </div>

            {/* Micro Sparkle Decoration */}
            <div className="absolute top-2 right-2 text-emerald-400/40 group-hover:text-emerald-400 transition-colors">
              <Sparkles className="w-4 h-4 animate-spin [animation-duration:10s]" />
            </div>

            {/* Glowing active line at the bottom */}
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-400" />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
