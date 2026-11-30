import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SAMPLE_DRUGS } from '../constants';
import { Search, Pill, Info, AlertTriangle, Activity, Stethoscope, ShieldAlert, RefreshCw, Loader2, Plus, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { getCollection, writeDocument } from '../services/firestoreService';
import { searchDrugInfo } from '../services/geminiService';
import { Drug } from '../types';
import { useAuth } from '../context/AuthContext';

const Drugs = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const querySearch = searchParams.get('q') || searchParams.get('search') || '';

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDrug, setSelectedDrug] = useState<Drug | null>(null);
  const [drugs, setDrugs] = useState<Drug[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSearchingAI, setIsSearchingAI] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const isAdmin = user?.email === 'christianhimbazwa@gmail.com';

  useEffect(() => {
    fetchDrugs();
  }, []);

  useEffect(() => {
    if (querySearch && drugs.length > 0) {
      setSearchTerm(querySearch);
      const matched = drugs.find(d => 
        d.name.toLowerCase().includes(querySearch.toLowerCase()) || 
        querySearch.toLowerCase().includes(d.name.toLowerCase())
      );
      if (matched) {
        setSelectedDrug(matched);
      }
    }
  }, [querySearch, drugs]);

  const fetchDrugs = async () => {
    setLoading(true);
    try {
      const dbDrugs = await getCollection<Drug>('drugs');
      if (dbDrugs && dbDrugs.length > 0) {
        setDrugs(dbDrugs);
      } else {
        setDrugs(SAMPLE_DRUGS.map(d => ({ ...d, form: (d as any).form || "Non spécifiée" })));
      }
    } catch (e) {
      console.error(e);
      setDrugs(SAMPLE_DRUGS.map(d => ({ ...d, form: (d as any).form || "Non spécifiée" })));
    } finally {
      setLoading(false);
    }
  };

  const handleAISearch = async () => {
    if (!searchTerm.trim()) return;
    
    setIsSearchingAI(true);
    setAiError(null);
    try {
      let result = await searchDrugInfo(searchTerm);
      
      const isFallback = result.class === "Non répertorié" || result.mechanism === "Indisponible";
      
      if (isFallback) {
        // Look up in existing loaded base or predefined sample database
        const localMatch = drugs.find(d => 
          d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          d.class.toLowerCase().includes(searchTerm.toLowerCase()) ||
          d.indications.toLowerCase().includes(searchTerm.toLowerCase())
        ) || SAMPLE_DRUGS.find(d => 
          d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          d.class.toLowerCase().includes(searchTerm.toLowerCase()) ||
          d.indications.toLowerCase().includes(searchTerm.toLowerCase())
        );
        
        if (localMatch) {
          result = {
            ...localMatch,
            form: (localMatch as any).form || "Comprimé/Gélule"
          } as Drug;
          setSelectedDrug(result);
          setAiError("Informations cliniques de référence affichées (Générales).");
        } else {
          setSelectedDrug(null);
          setAiError("Désolé, nous n'avons pas pu trouver de données pour ce médicament. Veuillez vérifier l'orthographe.");
        }
      } else {
        setSelectedDrug(result);
        // Optionally save to DB if it doesn't exist
        const exists = drugs.some(d => d.name.toLowerCase() === result.name.toLowerCase());
        if (!exists) {
          setDrugs(prev => [result, ...prev]);
          try {
            await writeDocument('drugs', result.id, result);
          } catch (dbErr) {
            console.warn("Could not save AI drug to DB", dbErr);
          }
        }
      }
    } catch (err) {
      const localMatch = drugs.find(d => 
        d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.class.toLowerCase().includes(searchTerm.toLowerCase())
      ) || SAMPLE_DRUGS.find(d => 
        d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.class.toLowerCase().includes(searchTerm.toLowerCase())
      );
      
      if (localMatch) {
        setSelectedDrug({
          ...localMatch,
          form: (localMatch as any).form || "Comprimé/Gélule"
        } as Drug);
        setAiError("Informations cliniques de référence affichées (Générales).");
      } else {
        setAiError("Désolé, nous n'avons pas pu trouver d'informations pour ce médicament. Veuillez vérifier l'orthographe.");
      }
      console.error(err);
    } finally {
      setIsSearchingAI(false);
    }
  };

  const filteredDrugs = useMemo(() => {
    return drugs.filter(drug => 
      drug.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      drug.class.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, drugs]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="relative mb-12 rounded-3xl overflow-hidden h-60 shadow-xl group">
        <img 
          src="https://images.unsplash.com/photo-1583946028577-1122be181463?auto=format&fit=crop&q=80&w=2070" 
          alt="Pharmacologie" 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-teal-900/90 via-teal-900/40 to-transparent flex flex-col justify-center px-6 sm:px-12">
          <Pill className="w-10 h-10 sm:w-12 h-12 text-teal-400 mb-4" />
          <h1 className="text-2xl sm:text-4xl font-black text-white mb-2 leading-tight break-words">Base Thérapeutique <br/>Poly-Sources 2026</h1>
          <p className="text-teal-100 max-w-md font-medium text-sm sm:text-base">Indexation intelligente via Theriaque, Vidal et Medscape pour une précision clinique absolue.</p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start mb-12 gap-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Base Médicamenteuse Certifiée 2026</h1>
          <p className="text-gray-500">Accès unifié aux référentiels Theriaque, Vidal et Medscape optimisé par l'IA.</p>
        </div>
        <div className="flex items-center space-x-3 w-full md:w-auto">
          {isAdmin && drugs.length <= SAMPLE_DRUGS.length && (
            <button 
              onClick={async () => {
                for (const drug of SAMPLE_DRUGS) {
                  await writeDocument('drugs', drug.id, { ...drug, form: (drug as any).form || "Comprimé/Gélule" });
                }
                fetchDrugs();
              }}
              className="px-4 py-2 bg-emerald-100 text-emerald-700 rounded-lg text-sm font-bold hover:bg-emerald-200 transition-colors shrink-0"
            >
              Initialiser la Base
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
            <h3 className="text-sm font-bold text-gray-900 mb-3 flex items-center">
              <Activity className="w-4 h-4 mr-2 text-emerald-600" />
              Classes Majeures
            </h3>
            <div className="flex flex-wrap gap-2">
              {['Tous', 'Antihypertenseur', 'Antibiotique', 'Analgésique', 'Antidiabétique', 'Antidépresseur', 'IPP'].map(cat => (
                <button
                  key={cat}
                  onClick={() => setSearchTerm(cat === 'Tous' ? '' : cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    (cat === 'Tous' && searchTerm === '') || searchTerm === cat
                      ? 'bg-emerald-600 text-white shadow-md shadow-emerald-200'
                      : 'bg-gray-50 text-gray-600 hover:bg-emerald-50 hover:text-emerald-600 border border-gray-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Recherche Vidal/Theriaque/Medscape (ex: Doliprane)"
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all text-sm"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAISearch()}
                />
              </div>
              <button
                onClick={handleAISearch}
                disabled={isSearchingAI || !searchTerm.trim()}
                className="px-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:opacity-90 text-white rounded-xl text-xs font-bold font-sans flex items-center justify-center transition-all shadow-sm active:scale-95 disabled:opacity-40 whitespace-nowrap"
                title="Lancer la recherche IA"
              >
                {isSearchingAI ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4 sm:mr-1.5" />
                )}
                <span className="hidden sm:inline">Chercher IA</span>
              </button>
            </div>
            {aiError && (
              <p className="text-xs text-red-500 font-medium px-2">{aiError}</p>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
            <div className="p-4 bg-gray-50 border-b border-gray-100">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Bibliothèque Locale ({filteredDrugs.length})</span>
            </div>
            <div className="p-3 flex flex-col gap-2 max-h-[500px] overflow-y-auto">
              {loading ? (
                <div className="p-8 flex justify-center">
                  <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
                </div>
              ) : filteredDrugs.map((drug) => (
                <button
                  key={drug.id}
                  onClick={() => setSelectedDrug(drug)}
                  className={`w-full p-3 rounded-xl text-left transition-all flex items-center space-x-3 border ${
                    selectedDrug?.id === drug.id 
                      ? 'bg-emerald-50 border-emerald-200 shadow-sm ring-1 ring-emerald-500/20' 
                      : 'bg-white border-gray-100 hover:border-emerald-200 hover:bg-emerald-50/50'
                  }`}
                >
                  <div className={`w-12 h-12 rounded-lg shrink-0 overflow-hidden flex items-center justify-center ${selectedDrug?.id === drug.id ? 'bg-emerald-600' : 'bg-gray-100'}`}>
                    {drug.imageUrl ? (
                      <img 
                        src={drug.imageUrl} 
                        alt={drug.name} 
                        className="w-full h-full object-cover" 
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <Pill className={`w-6 h-6 ${selectedDrug?.id === drug.id ? 'text-white' : 'text-gray-400'}`} />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className={`font-bold truncate ${selectedDrug?.id === drug.id ? 'text-emerald-900' : 'text-gray-900'}`}>{drug.name}</h3>
                    <p className="text-[10px] text-gray-500 uppercase tracking-wide truncate">{drug.class}</p>
                  </div>
                </button>
              ))}
              {filteredDrugs.length === 0 && !isSearchingAI && (
                <div className="p-6 text-center bg-gray-50/50 rounded-2xl border border-dashed border-gray-200 my-2">
                  <Sparkles className="w-8 h-8 text-emerald-500 mx-auto mb-3 animate-pulse" />
                  <p className="text-sm font-bold text-gray-800">Médicament absent</p>
                  <p className="text-xs text-gray-500 mt-1 mb-4 leading-relaxed">
                    {searchTerm ? `« ${searchTerm} » n'est pas encore enregistré dans l'index de référence.` : "Saisissez un médicament à rechercher."}
                  </p>
                  {searchTerm.trim().length > 0 && (
                    <button
                      onClick={handleAISearch}
                      className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-600/10 hover:shadow-emerald-600/20 active:scale-[0.98] transition-all flex items-center justify-center space-x-2"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Lancer la recherche IA</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Details View */}
        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            {isSearchingAI ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                key="loading-ai"
                className="h-full flex flex-col items-center justify-center p-12 bg-white rounded-3xl border border-gray-100 shadow-sm text-center"
              >
                <Loader2 className="w-12 h-12 text-emerald-600 animate-spin mb-4" />
                <h3 className="text-xl font-bold text-gray-900">Consultation de la base 2026...</h3>
                <p className="text-gray-500">L'IA génère la fiche technique actualisée.</p>
              </motion.div>
            ) : selectedDrug ? (
              <motion.div
                key={selectedDrug.id}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden"
              >
                <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white relative h-64 overflow-hidden">
                  {selectedDrug.imageUrl ? (
                    <img 
                      src={selectedDrug.imageUrl} 
                      alt={selectedDrug.name} 
                      className="absolute inset-0 w-full h-full object-cover opacity-60 mix-blend-overlay"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="absolute top-0 right-0 p-8 opacity-10">
                      <Pill className="w-32 h-32" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                  <div className="relative z-10 p-8 h-full flex flex-col justify-end">
                    <div className="flex items-center space-x-3 mb-4">
                      <Pill className="w-8 h-8" />
                      <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-bold backdrop-blur-sm uppercase tracking-wider">
                        {selectedDrug.class}
                      </span>
                    </div>
                    <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight mb-2 break-words">{selectedDrug.name}</h2>
                    <p className="text-emerald-100 font-medium font-mono text-xs sm:text-sm">ID: {selectedDrug.id} • Référence Pharma 2026</p>
                  </div>
                </div>

                <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8 bg-gray-50/30">
                  <section className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                    <h3 className="flex items-center text-gray-800 font-bold mb-3">
                      <Activity className="w-5 h-5 mr-2 text-emerald-600" />
                      Mécanisme & Effets
                    </h3>
                    <p className="text-gray-600 text-sm leading-relaxed">
                      {typeof selectedDrug.mechanism === 'string' ? selectedDrug.mechanism : JSON.stringify(selectedDrug.mechanism)}
                    </p>
                  </section>

                  <section className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                    <h3 className="flex items-center text-gray-800 font-bold mb-3">
                      <Stethoscope className="w-5 h-5 mr-2 text-emerald-600" />
                      Indications
                    </h3>
                    <p className="text-gray-600 text-sm leading-relaxed">
                      {typeof selectedDrug.indications === 'string' ? selectedDrug.indications : JSON.stringify(selectedDrug.indications)}
                    </p>
                  </section>

                  <section className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                    <h3 className="flex items-center text-gray-800 font-bold mb-3">
                      <Info className="w-5 h-5 mr-2 text-emerald-600" />
                      Posologie & Forme
                    </h3>
                    <div className="space-y-3">
                      <div className="p-3 bg-emerald-50 rounded-lg">
                        <span className="block text-xs font-bold text-emerald-700 uppercase mb-1">Forme galénique</span>
                      <p className="text-emerald-900 text-sm font-medium">
                        {typeof selectedDrug.form === 'string' ? selectedDrug.form : JSON.stringify(selectedDrug.form)}
                      </p>
                      </div>
                      <p className="text-gray-600 text-sm leading-relaxed">
                        {typeof selectedDrug.dosage === 'string' ? selectedDrug.dosage : JSON.stringify(selectedDrug.dosage)}
                      </p>
                    </div>
                  </section>

                  <section className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                    <h3 className="flex items-center text-gray-800 font-bold mb-3">
                      <AlertTriangle className="w-5 h-5 mr-2 text-amber-500" />
                      Effets Indésirables
                    </h3>
                    <p className="text-gray-600 text-sm leading-relaxed">
                      {typeof selectedDrug.sideEffects === 'string' ? selectedDrug.sideEffects : JSON.stringify(selectedDrug.sideEffects)}
                    </p>
                  </section>

                  <section className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                    <h3 className="flex items-center text-gray-800 font-bold mb-3">
                      <ShieldAlert className="w-5 h-5 mr-2 text-red-500" />
                      Contre-indications
                    </h3>
                    <p className="text-gray-600 text-sm leading-relaxed">
                      {typeof selectedDrug.contraindications === 'string' ? selectedDrug.contraindications : JSON.stringify(selectedDrug.contraindications)}
                    </p>
                  </section>

                  <section className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                    <h3 className="flex items-center text-gray-800 font-bold mb-3">
                      <RefreshCw className="w-5 h-5 mr-2 text-blue-500" />
                      Interactions Médicamenteuses
                    </h3>
                    <p className="text-gray-600 text-sm leading-relaxed">
                      {typeof selectedDrug.interactions === 'string' ? selectedDrug.interactions : JSON.stringify(selectedDrug.interactions)}
                    </p>
                  </section>
                </div>
              </motion.div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center p-12 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200 text-center">
                <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-sm mb-6">
                  <Pill className="text-gray-300 w-10 h-10" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Recherche Médicamenteuse 2026</h3>
                <p className="text-gray-500 max-w-xs">Recherchez un médicament ou demandez à l'IA de générer une fiche technique actualisée.</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default Drugs;
