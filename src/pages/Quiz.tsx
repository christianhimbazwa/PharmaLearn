import React from 'react';
import { Link } from 'react-router-dom';
import { CATEGORIES } from '../constants';
import { HelpCircle, Trophy, Timer, Target, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';

const CATEGORY_IMAGES: Record<string, string> = {
  'Sciences fondamentales': 'https://images.unsplash.com/photo-1532187643603-ba119ca4109e?auto=format&fit=crop&q=80&w=800',
  'Sciences pharmaceutiques': 'https://images.unsplash.com/photo-1576086213369-97a306d36557?auto=format&fit=crop&q=80&w=800',
  'Sciences cliniques': 'https://images.unsplash.com/photo-1576091160550-217359f4ecf8?auto=format&fit=crop&q=80&w=800',
  'Réglementation': 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&q=80&w=800'
};

const Quiz = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="relative mb-12 rounded-3xl overflow-hidden h-60 shadow-xl group">
        <img 
          src="https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&q=80&w=2070" 
          alt="Réussite" 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-blue-900/90 via-blue-900/40 to-transparent flex flex-col justify-center px-6 sm:px-12">
          <Trophy className="w-10 h-10 sm:w-12 h-12 text-blue-400 mb-4" />
          <h1 className="text-2xl sm:text-4xl font-black text-white mb-2 leading-tight break-words">Centre d'Excellence <br/>& Évaluation</h1>
          <p className="text-blue-100 max-w-md font-medium text-sm sm:text-base">Défiez vos connaissances, identifiez vos lacunes et devenez un expert incontournable.</p>
        </div>
      </div>

      <div className="mb-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Centre de Quiz Interactifs</h1>
        <p className="text-gray-500">Testez vos connaissances et suivez votre progression à travers différentes spécialités.</p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {[
          { label: "Quiz complétés", value: "12", icon: Trophy, color: "text-amber-500", bg: "bg-amber-50" },
          { label: "Précision moyenne", value: "85%", icon: Target, color: "text-emerald-500", bg: "bg-emerald-50" },
          { label: "Temps d'étude", value: "4h 20m", icon: Timer, color: "text-blue-500", bg: "bg-blue-50" },
        ].map((stat, idx) => (
          <div key={idx} className="p-6 bg-white rounded-2xl border border-gray-100 shadow-sm flex items-center space-x-4">
            <div className={`w-12 h-12 ${stat.bg} ${stat.color} rounded-xl flex items-center justify-center`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">{stat.label}</p>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <h2 className="text-2xl font-bold text-gray-900 mb-8">Choisir une catégorie</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {CATEGORIES.map((cat, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.1 }}
          >
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-2xl transition-all overflow-hidden group flex flex-col h-full">
              <div className="h-44 overflow-hidden relative">
                <img 
                  src={CATEGORY_IMAGES[cat.name] || 'https://images.unsplash.com/photo-1576091160550-217359f4ecf8?auto=format&fit=crop&q=80&w=800'} 
                  alt={cat.name} 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900/60 via-transparent to-transparent" />
              </div>
              <div className="p-8 flex flex-col flex-1">
                <div className="flex items-start justify-between mb-6 gap-2">
                  <div className="p-3.5 bg-emerald-50 rounded-2xl text-emerald-600">
                    <HelpCircle className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-bold px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full whitespace-nowrap">
                    {Math.floor(Math.random() * 50) + 20} Quiz disponibles
                  </span>
                </div>
                <h3 className="text-2xl font-display font-black text-gray-900 mb-2 leading-tight">{cat.name}</h3>
                <p className="text-gray-500 mb-8 leading-relaxed flex-1 text-sm font-medium">
                  Quiz couvrant {cat.subcategories.join(', ').toLowerCase()}.
                </p>
                <Link
                  to={`/cours?category=${cat.name}`}
                  className="w-full py-4 bg-gray-900 text-white rounded-xl font-bold flex items-center justify-center space-x-2 hover:bg-emerald-600 transition-colors"
                >
                  <span>Explorer les quiz</span>
                  <ChevronRight className="w-5 h-5" />
                </Link>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default Quiz;
