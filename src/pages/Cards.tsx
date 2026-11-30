import React, { useState } from 'react';
import { Bookmark, Lightbulb, Zap, ChevronRight, X, Loader2, Info, CheckCircle, GraduationCap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { generateStudyCard, GeneratedStudyCard } from '../services/geminiService';

const Cards = () => {
  const [selectedCardTitle, setSelectedCardTitle] = useState<string | null>(null);
  const [cardContent, setCardContent] = useState<GeneratedStudyCard | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const CARDS = [
    { title: "Antibiotiques : Classification", color: "bg-blue-500", icon: "💊", imageUrl: "https://images.unsplash.com/photo-1584017911766-d451b3d0e843?auto=format&fit=crop&q=80&w=600" },
    { title: "Anticoagulants oraux", color: "bg-red-500", icon: "🩸", imageUrl: "https://images.unsplash.com/photo-1579152276508-8cc4406ff379?auto=format&fit=crop&q=80&w=600" },
    { title: "Système Rénine-Angiotensine", color: "bg-emerald-500", icon: "🫀", imageUrl: "https://images.unsplash.com/photo-1559757175-5700dde675bc?auto=format&fit=crop&q=80&w=600" },
    { title: "Calculs de doses et débits", color: "bg-purple-500", icon: "➗", imageUrl: "https://images.unsplash.com/photo-1581093588401-fbb62a02f120?auto=format&fit=crop&q=80&w=600" },
    { title: "Interactions du Cytochrome P450", color: "bg-amber-500", icon: "🧪", imageUrl: "https://images.unsplash.com/photo-1603126857599-f6e157fa2fe6?auto=format&fit=crop&q=80&w=600" },
    { title: "Urgences en officine", color: "bg-rose-500", icon: "🚨", imageUrl: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=600" },
    { title: "Insulines et Diabète", color: "bg-orange-500", icon: "💉", imageUrl: "https://images.unsplash.com/photo-1505751172676-0e90582c8b99?auto=format&fit=crop&q=80&w=600" },
    { title: "Antidépresseurs : Classes", color: "bg-pink-500", icon: "🧠", imageUrl: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?auto=format&fit=crop&q=80&w=600" },
    { title: "AINS et Corticoïdes", color: "bg-cyan-500", icon: "🧊", imageUrl: "https://images.unsplash.com/photo-1585435421671-0c16764dca61?auto=format&fit=crop&q=80&w=600" },
    { title: "Bêta-bloquants", color: "bg-indigo-500", icon: "❤️", imageUrl: "https://images.unsplash.com/photo-1516062423079-7ca13cdc7f5a?auto=format&fit=crop&q=80&w=600" },
    { title: "Asthme et BPCO", color: "bg-teal-500", icon: "🫁", imageUrl: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&q=80&w=600" },
    { title: "Contraception Hormonale", color: "bg-violet-500", icon: "🗓️", imageUrl: "https://images.unsplash.com/photo-1471864190281-ad5fe9bb0720?auto=format&fit=crop&q=80&w=600" },
    { title: "Statines et Dyslipidémies", color: "bg-lime-500", icon: "🍔", imageUrl: "https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&q=80&w=600" },
    { title: "Anticonvulsivants", color: "bg-yellow-500", icon: "🧠", imageUrl: "https://images.unsplash.com/photo-1507146153580-69a1fe6d8aa1?auto=format&fit=crop&q=80&w=600" },
    { title: "VIH et Antirétroviraux", color: "bg-red-600", icon: "🎗️", imageUrl: "https://images.unsplash.com/photo-1583912267550-d44d4a8bc89a?auto=format&fit=crop&q=80&w=600" },
    { title: "Phyto-Aromathérapie", color: "bg-green-600", icon: "🌿", imageUrl: "https://images.unsplash.com/photo-1512411475713-68f4410a51fc?auto=format&fit=crop&q=80&w=600" },
    { title: "Médicaments et Grossesse", color: "bg-pink-400", icon: "🤰", imageUrl: "https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&q=80&w=600" },
    { title: "Vaccinations 2026", color: "bg-blue-400", icon: "🛡️", imageUrl: "https://images.unsplash.com/photo-1460672985063-6764ac8b9c74?auto=format&fit=crop&q=80&w=600" },
    { title: "Adaptations Rénale", color: "bg-amber-600", icon: "💧", imageUrl: "https://images.unsplash.com/photo-1530210124550-912dc1381cb8?auto=format&fit=crop&q=80&w=600" },
    { title: "Corticoïdes locaux", color: "bg-orange-400", icon: "🧴", imageUrl: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&q=80&w=600" },
  ];

  const openCard = async (title: string) => {
    setSelectedCardTitle(title);
    setIsLoading(true);
    setCardContent(null);
    try {
      const content = await generateStudyCard(title);
      setCardContent(content);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-12">
        <div className="inline-flex items-center space-x-2 px-4 py-1.5 bg-amber-50 text-amber-700 rounded-full border border-amber-100 text-[10px] font-black uppercase tracking-widest mb-4">
          <GraduationCap className="w-3.5 h-3.5" />
          <span>Outils de Mémorisation 2026</span>
        </div>
        <h1 className="text-4xl font-display font-black text-gray-900 mb-2 tracking-tight">Fiches de Révision Rapides</h1>
        <p className="text-gray-500 text-lg">L'essentiel à retenir, des moyens mnémotechniques et des tableaux de synthèse optimisés par l'IA.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {CARDS.map((card, idx) => (
          <div key={idx} className="group relative bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden hover:shadow-2xl transition-all duration-300">
            <div className={`h-2.5 w-full ${card.color}`} />
            <div className="h-40 overflow-hidden relative">
              <img 
                src={card.imageUrl} 
                alt={card.title} 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-gray-900/40 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-6 text-3xl select-none filter drop-shadow">
                {card.icon}
              </div>
            </div>
            <div className="p-8">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg uppercase tracking-wider">Fiche {idx + 1}</span>
                <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400 group-hover:text-emerald-500 group-hover:bg-emerald-50 transition-colors">
                  <Bookmark className="w-5 h-5" />
                </div>
              </div>
              <h3 className="text-xl font-display font-black text-gray-900 mb-4 leading-tight">{card.title}</h3>
              <div className="space-y-4 mb-8">
                <div className="flex items-center text-sm text-gray-500">
                  <div className="w-6 h-6 rounded-lg bg-emerald-50 flex items-center justify-center mr-3">
                    <Lightbulb className="w-3.5 h-3.5 text-emerald-600" />
                  </div>
                  <span className="font-medium">Mnémotechniques d'experts</span>
                </div>
                <div className="flex items-center text-sm text-gray-500">
                  <div className="w-6 h-6 rounded-lg bg-blue-50 flex items-center justify-center mr-3">
                    <CheckCircle className="w-3.5 h-3.5 text-blue-600" />
                  </div>
                  <span className="font-medium">Points critiques Vidal 2026</span>
                </div>
              </div>
              <button 
                onClick={() => openCard(card.title)}
                className="w-full py-4 bg-gray-900 text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-emerald-600 transition-all flex items-center justify-center shadow-lg shadow-black/5"
              >
                <span>Ouvrir la fiche</span>
                <ChevronRight className="w-4 h-4 ml-2" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Card Detail Overlay */}
      <AnimatePresence>
        {selectedCardTitle && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-gray-900/40 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-white w-full max-w-4xl h-full max-h-[90vh] rounded-[3rem] shadow-2xl overflow-hidden flex flex-col relative"
            >
              <button 
                onClick={() => setSelectedCardTitle(null)}
                className="absolute top-6 right-6 p-3 bg-gray-100 hover:bg-gray-200 rounded-2xl text-gray-500 transition-all z-10"
              >
                <X className="w-6 h-6" />
              </button>

              <div className="p-8 sm:p-12 overflow-y-auto custom-scrollbar">
                {isLoading ? (
                  <div className="h-full flex flex-col items-center justify-center py-20">
                    <Loader2 className="w-16 h-16 text-emerald-600 animate-spin mb-6" />
                    <h3 className="text-2xl font-display font-black text-gray-900 uppercase tracking-tighter">Génération de la fiche</h3>
                    <p className="text-gray-500 font-medium">L'IA synthétise les dernières recommandations pour vous...</p>
                  </div>
                ) : cardContent ? (
                  <div className="space-y-12">
                    <header>
                      <div className="flex items-center space-x-3 mb-4">
                        <div className="w-12 h-12 bg-emerald-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-emerald-200">
                          <Zap className="w-6 h-6" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600">Fiche Technique Interactive</span>
                      </div>
                      <h2 className="text-4xl sm:text-5xl font-display font-black text-gray-900 tracking-tight leading-none">{cardContent.title}</h2>
                    </header>

                    <section>
                      <h3 className="text-lg font-black uppercase tracking-widest text-gray-400 mb-6 flex items-center">
                        <Lightbulb className="w-5 h-5 mr-3 text-amber-500" />
                        Moyens Mnémotechniques
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {cardContent.mnemonics?.map((m, i) => (
                          <div key={i} className="bg-amber-50 p-6 rounded-3xl border border-amber-100/50">
                            <p className="text-xl font-display font-black text-amber-900 mb-3 leading-tight">
                              "{typeof m.phrase === 'string' ? m.phrase : (m as any).title || (m as any).phrase || JSON.stringify(m)}"
                            </p>
                            <p className="text-sm text-amber-800/80 font-medium">
                              {typeof m.explanation === 'string' ? m.explanation : (m as any).description || (m as any).explanation || JSON.stringify(m)}
                            </p>
                          </div>
                        ))}
                      </div>
                    </section>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                      <section>
                        <h3 className="text-lg font-black uppercase tracking-widest text-gray-400 mb-6 flex items-center">
                          <CheckCircle className="w-5 h-5 mr-3 text-emerald-500" />
                          Points Clés Essentiels
                        </h3>
                        <ul className="space-y-4">
                          {cardContent.keyPoints?.map((point, i) => (
                            <li key={i} className="flex items-start group">
                              <div className="w-6 h-6 rounded-full bg-emerald-50 flex items-center justify-center shrink-0 mr-4 group-hover:bg-emerald-600 transition-colors">
                                <span className="text-[10px] font-black text-emerald-600 group-hover:text-white">{i + 1}</span>
                              </div>
                              <p className="text-gray-700 font-semibold leading-relaxed">
                                {typeof point === 'string' ? point : (point as any).title || (point as any).description || JSON.stringify(point)}
                              </p>
                            </li>
                          ))}
                        </ul>
                      </section>

                      <section>
                        <h3 className="text-lg font-black uppercase tracking-widest text-gray-400 mb-6 flex items-center">
                          <Info className="w-5 h-5 mr-3 text-blue-500" />
                          Perle Clinique
                        </h3>
                        <div className="bg-blue-600 p-8 rounded-[2.5rem] text-white shadow-xl shadow-blue-200">
                          <p className="text-lg font-medium leading-relaxed italic">
                            "{cardContent.clinicalPearl}"
                          </p>
                          <div className="flex items-center mt-6 space-x-3 opacity-60">
                            <Info className="w-4 h-4" />
                            <span className="text-xs font-black uppercase tracking-widest">Conseil d'expert pharmacien</span>
                          </div>
                        </div>
                      </section>
                    </div>

                    {cardContent.comparisonTable && (
                      <section>
                        <h3 className="text-lg font-black uppercase tracking-widest text-gray-400 mb-6">Synthèse Comparative</h3>
                        <div className="overflow-x-auto rounded-3xl border border-gray-100 overflow-hidden shadow-sm">
                          <table className="w-full text-left">
                            <thead className="bg-gray-50">
                              <tr>
                                {cardContent.comparisonTable.header?.map((h, i) => (
                                  <th key={i} className="px-6 py-4 text-xs font-black uppercase tracking-widest text-gray-500 border-b border-gray-100">{h}</th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {cardContent.comparisonTable.rows?.map((row, i) => (
                                <tr key={i} className="hover:bg-gray-50 transition-colors">
                                  {row?.map((cell, j) => (
                                    <td key={j} className="px-6 py-4 text-sm font-semibold text-gray-700 border-b border-gray-100">{cell}</td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </section>
                    )}
                  </div>
                ) : null}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Cards;
