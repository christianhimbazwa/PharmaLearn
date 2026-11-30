import React, { useState } from 'react';
import { FileText, Stethoscope, ChevronRight, AlertCircle, CheckCircle2, XCircle, ArrowLeft, BrainCircuit, Sparkles, Loader2, Crown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { generateClinicalCase } from '../services/geminiService';
import { useSubscription } from '../context/SubscriptionContext';
import { WHATSAPP_NUMBER_DISPLAY } from '../constants/plans';

interface CaseQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

interface ClinicalCase {
  id: string;
  title: string;
  specialty: string;
  difficulty: string;
  scenario: string;
  questions: CaseQuestion[];
  imageUrl?: string;
}

const CLINICAL_CASES: ClinicalCase[] = [
  {
    id: "1",
    title: "Hypertension artérielle et diabète",
    specialty: "Cardiologie",
    difficulty: "Intermédiaire",
    scenario: "M. Martin, 62 ans, diabétique de type 2 (HbA1c 7.8%), présente une tension artérielle persistante à 155/95 mmHg malgré des mesures hygiéno-diététiques. Il est actuellement sous Metformine 1000mg x2/jr.",
    imageUrl: "https://images.unsplash.com/photo-1576091160550-217359f4ecf8?auto=format&fit=crop&q=80&w=600",
    questions: [
      {
        question: "Quelle classe thérapeutique est recommandée en première intention pour l'HTA chez ce patient diabétique ?",
        options: ["Bêta-bloquant seul", "Inhibiteur de l'Enzyme de Conversion (IEC) ou ARA II", "Diurétique de l'anse", "Inhibiteur calcique seul"],
        correctAnswer: 1,
        explanation: "Les IEC ou ARA II sont recommandés en première intention chez le patient diabétique pour leur effet néphroprotecteur."
      },
      {
        question: "Quel est l'objectif tensionnel cible pour M. Martin selon les recommandations actuelles ?",
        options: ["< 150/90 mmHg", "< 140/90 mmHg", "< 130/80 mmHg", "< 120/70 mmHg"],
        correctAnswer: 2,
        explanation: "Pour la plupart des patients diabétiques, une cible < 130/80 mmHg is recommandée si elle est tolérée."
      }
    ]
  },
  {
    id: "2",
    title: "Gestion d'une interaction médicamenteuse",
    specialty: "Pharmacie clinique",
    difficulty: "Avancé",
    scenario: "Mme Durand, sous Fluindione (Previscan) pour une fibrillation auriculaire, se présente avec une ordonnance de Clarithromycine pour une bronchite.",
    imageUrl: "https://images.unsplash.com/photo-1584017911766-d451b3d0e843?auto=format&fit=crop&q=80&w=600",
    questions: [
      {
        question: "Quel est le risque principal de cette association ?",
        options: ["Diminution de l'effet anticoagulant", "Risque d'hémorragie par inhibition enzymatique", "Insuffisance rénale aiguë", "Oto-toxicité"],
        correctAnswer: 1,
        explanation: "La clarithromycine est un inhibiteur puissant du CYP3A4 et peut augmenter les concentrations d'anticoagulants oraux, augmentant le risque hémorragique (augmentation de l'INR)."
      }
    ]
  },
  {
    id: "3",
    title: "Conseil officinal : Toux et rhume",
    specialty: "Officine",
    difficulty: "Débutant",
    scenario: "Une cliente demande un sirop pour son fils de 4 ans qui a une toux sèche nocturne gênante sans fièvre.",
    imageUrl: "https://images.unsplash.com/photo-1542884748-2b87b36c6b90?auto=format&fit=crop&q=80&w=600",
    questions: [
      {
        question: "Quel conseil est prioritaire avant toute dispensation ?",
        options: ["Donner un antitussif opiacé", "Vérifier l'absence de signes de gravité (dyspnée)", "Proposer un antibiotique", "Conseiller un baume camphré"],
        correctAnswer: 1,
        explanation: "En pédiatrie, il est crucial d'éliminer les signes de gravité respiratoire avant de proposer un traitement symptomatique."
      }
    ]
  }
];

const Cases = () => {
  const { hasAccess, openUpgradeModal } = useSubscription();
  const [activeCase, setActiveCase] = useState<ClinicalCase | null>(null);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [userSigns, setUserSigns] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canUseAiGenerator = hasAccess('student_pro');

  const handleGenerateCase = async () => {
    if (!canUseAiGenerator) {
      openUpgradeModal(
        'student_pro',
        `La génération personnalisée de cas cliniques par IA est réservée aux versions payantes (Étudiant Pro & Excellence). Contactez le ${WHATSAPP_NUMBER_DISPLAY} sur WhatsApp pour activer votre accès.`
      );
      return;
    }
    if (!userSigns.trim()) return;
    
    setIsGenerating(true);
    setError(null);
    try {
      const newCase = await generateClinicalCase(userSigns);
      setActiveCase(newCase as ClinicalCase);
      setUserSigns('');
    } catch (err) {
      setError("Impossible de générer le cas. Veuillez vérifier votre connexion et réessayer.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleOptionSelect = (idx: number) => {
    if (isAnswered) return;
    setSelectedOption(idx);
    setIsAnswered(true);
    if (idx === activeCase?.questions[currentQuestionIdx].correctAnswer) {
      setScore(score + 1);
    }
  };

  const nextStep = () => {
    if (!activeCase) return;
    if (currentQuestionIdx + 1 < activeCase.questions.length) {
      setCurrentQuestionIdx(currentQuestionIdx + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setIsFinished(true);
    }
  };

  const resetState = () => {
    setActiveCase(null);
    setCurrentQuestionIdx(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setScore(0);
    setIsFinished(false);
  };

  if (activeCase) {
    const question = activeCase.questions[currentQuestionIdx];

    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <button 
          onClick={resetState}
          className="flex items-center text-gray-500 hover:text-emerald-600 font-bold mb-8 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Retour aux cas
        </button>

        <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-2xl overflow-hidden">
          <div className="p-8 bg-emerald-600 text-white">
            <div className="flex items-center justify-between mb-4">
              <span className="px-3 py-1 bg-white/20 rounded-lg text-xs font-bold uppercase tracking-widest backdrop-blur-sm">
                Cas : {activeCase.specialty}
              </span>
              <span className="text-emerald-100 text-sm font-medium">Question {currentQuestionIdx + 1}/{activeCase.questions?.length || 0}</span>
            </div>
            <h2 className="text-3xl font-display font-black leading-tight">
              {typeof activeCase.title === 'string' ? activeCase.title : JSON.stringify(activeCase.title)}
            </h2>
          </div>

          <div className="p-8">
            {!isFinished ? (
              <>
                <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100 mb-8 italic text-gray-600 leading-relaxed">
                  " {typeof activeCase.scenario === 'string' ? activeCase.scenario : JSON.stringify(activeCase.scenario)} "
                </div>

                <h3 className="text-xl font-bold text-gray-900 mb-6">
                  {typeof question.question === 'string' ? question.question : JSON.stringify(question.question)}
                </h3>

                <div className="space-y-4">
                  {question.options?.map((option, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleOptionSelect(idx)}
                      disabled={isAnswered}
                      className={`w-full p-5 rounded-2xl border text-left font-semibold transition-all flex justify-between items-center ${
                        isAnswered
                          ? idx === question.correctAnswer
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                            : idx === selectedOption
                            ? 'bg-red-50 border-red-500 text-red-900'
                            : 'bg-white border-gray-100 opacity-50'
                          : 'bg-white border-gray-100 hover:border-emerald-500 hover:shadow-lg'
                      }`}
                    >
                      <span>{option}</span>
                      {isAnswered && (
                        idx === question.correctAnswer ? (
                          <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                        ) : idx === selectedOption ? (
                          <XCircle className="w-6 h-6 text-red-600" />
                        ) : null
                      )}
                    </button>
                  ))}
                </div>

                <AnimatePresence>
                  {isAnswered && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-8 p-6 bg-blue-50 rounded-2xl border border-blue-100"
                    >
                      <h4 className="text-blue-900 font-bold mb-2 flex items-center">
                        <AlertCircle className="w-5 h-5 mr-2" />
                        Explication Scientifique
                      </h4>
                      <p className="text-blue-800 text-sm leading-relaxed">
                        {typeof question.explanation === 'string' ? question.explanation : (question.explanation as any).title || (question.explanation as any).description || JSON.stringify(question.explanation)}
                      </p>
                      
                      <button
                        onClick={nextStep}
                        className="mt-6 w-full py-4 bg-emerald-600 text-white rounded-xl font-black uppercase tracking-widest hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-200 flex items-center justify-center space-x-2"
                      >
                        <span>Continuer</span>
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            ) : (
              <div className="text-center py-12">
                <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6 text-emerald-600">
                  <CheckCircle2 className="w-12 h-12" />
                </div>
                <h2 className="text-3xl font-display font-black text-gray-900 mb-2">Cas Résolu !</h2>
                <p className="text-gray-500 mb-8">Vous avez obtenu un score de {score} sur {activeCase.questions.length}.</p>
                <div className="flex flex-wrap justify-center gap-4">
                  <button
                    onClick={resetState}
                    className="px-8 py-4 bg-gray-900 text-white rounded-xl font-black uppercase tracking-widest hover:bg-black transition-colors"
                  >
                    Autres cas
                  </button>
                  <button
                    onClick={() => {
                      setCurrentQuestionIdx(0);
                      setSelectedOption(null);
                      setIsAnswered(false);
                      setScore(0);
                      setIsFinished(false);
                    }}
                    className="px-8 py-4 bg-emerald-600 text-white rounded-xl font-black uppercase tracking-widest hover:bg-emerald-700 transition-colors"
                  >
                    Recommencer
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-12">
          <div className="inline-flex items-center space-x-3 px-6 py-2.5 bg-emerald-50 rounded-full border border-emerald-100 mb-6 text-emerald-600 font-bold text-xs uppercase tracking-widest">
            <Stethoscope className="w-4 h-4" />
            <span>Simulation Pratique 2026</span>
          </div>
          <h1 className="text-5xl font-display font-black text-gray-900 mb-4 tracking-tight">Scenario Clinique</h1>
          <p className="text-xl text-gray-500 max-w-2xl">Affinez votre œil clinique en résolvant des cas complexes rencontrés en milieu hospitalier et en officine.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          {/* AI Case Generator Input */}
          <div className="md:col-span-2 bg-gradient-to-br from-indigo-900 via-gray-900 to-indigo-950 p-1 rounded-[2.5rem] shadow-2xl relative group">
            <div className="absolute -top-6 -right-6 w-24 h-24 bg-emerald-500/20 rounded-full blur-3xl group-hover:bg-emerald-500/40 transition-all"></div>
            <div className="bg-gray-900/40 backdrop-blur-xl p-8 sm:p-10 rounded-[2.4rem] h-full border border-white/5">
              <div className="flex flex-col lg:flex-row items-center gap-8">
                <div className="shrink-0">
                  <div className="w-20 h-20 bg-emerald-500/10 rounded-3xl flex items-center justify-center border border-emerald-500/20 shadow-inner">
                    <BrainCircuit className="w-10 h-10 text-emerald-400" />
                  </div>
                </div>
                <div className="flex-1 w-full">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="flex items-center space-x-2">
                      <Sparkles className="w-4 h-4 text-emerald-400" />
                      <span className="text-emerald-400 text-xs font-black uppercase tracking-widest">IA Générative 2026</span>
                    </div>
                    {!canUseAiGenerator && (
                      <button
                        type="button"
                        onClick={() => openUpgradeModal('student_pro')}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300 hover:text-amber-200 transition-colors"
                      >
                        <Crown className="w-3.5 h-3.5" />
                        <span>Version Étudiant Pro · Infos WhatsApp {WHATSAPP_NUMBER_DISPLAY}</span>
                      </button>
                    )}
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-display font-black text-white mb-4 leading-tight">Créez votre propre cas clinique</h2>
                  <p className="text-gray-400 mb-6 text-sm sm:text-base leading-relaxed">Saisissez des signes cliniques, biologiques ou un contexte spécifique (ex: "Patient 45 ans, asthme, suspicion d'interaction entre théophylline et ciprofloxacine") et laissez l'IA générer une simulation interactive.</p>
                  
                  <div className="relative">
                    <textarea
                      value={userSigns}
                      onChange={(e) => setUserSigns(e.target.value)}
                      placeholder="Décrivez les signes ou le contexte ici..."
                      className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all min-h-[120px] resize-none text-sm"
                    />
                    <button
                      onClick={handleGenerateCase}
                      disabled={isGenerating || (canUseAiGenerator && !userSigns.trim())}
                      className="absolute bottom-4 right-4 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-gray-700 disabled:cursor-not-allowed text-white rounded-xl font-black uppercase tracking-widest text-xs transition-all flex items-center space-x-2 shadow-lg shadow-emerald-900/40"
                    >
                      {isGenerating ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Génération...</span>
                        </>
                      ) : !canUseAiGenerator ? (
                        <>
                          <Crown className="w-4 h-4" />
                          <span>Débloquer via WhatsApp</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4" />
                          <span>Générer</span>
                        </>
                      )}
                    </button>
                  </div>
                  {error && (
                    <p className="mt-4 text-red-400 text-xs font-bold flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1.5" />
                      {error}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {CLINICAL_CASES.map((item, idx) => (
            <div key={idx} className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden hover:shadow-2xl hover:border-emerald-500/20 transition-all group flex flex-col">
              {item.imageUrl && (
                <div className="h-44 overflow-hidden relative">
                  <img 
                    src={item.imageUrl} 
                    alt={item.title} 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-900/60 via-transparent to-transparent" />
                </div>
              )}
              <div className="p-8 flex flex-col flex-1">
                <div className="flex items-center justify-between mb-6">
                  <span className={`text-[10px] font-black uppercase tracking-wider px-4 py-1.5 rounded-xl ${
                    item.difficulty === 'Débutant' ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' :
                    item.difficulty === 'Intermédiaire' ? 'bg-blue-100 text-blue-700 border border-blue-200' :
                    'bg-purple-100 text-purple-700 border border-purple-200'
                  }`}>
                    {item.difficulty}
                  </span>
                  <span className="text-xs text-gray-400 font-black uppercase tracking-widest">{item.specialty}</span>
                </div>
                <h3 className="text-2xl font-display font-black text-gray-900 mb-4 group-hover:text-emerald-600 transition-colors leading-tight">{item.title}</h3>
                <p className="text-gray-500 mb-8 text-sm leading-relaxed flex-1">
                  " {item.scenario.substring(0, 100)}... "
                </p>
                <button 
                  onClick={() => setActiveCase(item)}
                  className="flex items-center justify-center w-full py-4 bg-gray-50 text-gray-900 font-make font-black uppercase tracking-widest rounded-2xl group-hover:bg-emerald-600 group-hover:text-white transition-all shadow-sm"
                >
                  <span>Résoudre le cas</span>
                  <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-20 p-10 bg-gray-900 rounded-[3rem] text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-1/2 h-full bg-emerald-600 skew-x-[-20deg] translate-x-1/2 opacity-20"></div>
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-10">
            <div className="max-w-xl">
              <div className="w-16 h-16 bg-emerald-600 rounded-3xl flex items-center justify-center mb-6 shadow-xl shadow-emerald-500/20">
                <FileText className="w-8 h-8" />
              </div>
              <h4 className="text-3xl font-display font-black mb-4 leading-tight">Nouveaux cas chaque semaine</h4>
              <p className="text-gray-400 text-lg">Notre équipe de pharmaciens cliniciens ajoute régulièrement de nouveaux scénarios basés sur les dernières recommandations thérapeutiques de l'EMA et de la HAS.</p>
            </div>
            <div className="shrink-0">
               <div className="flex -space-x-4">
                  {[1,2,3,4].map(i => (
                    <img key={i} src={`https://i.pravatar.cc/100?u=${i}`} className="w-16 h-16 rounded-full border-4 border-gray-900" />
                  ))}
                  <div className="w-16 h-16 rounded-full bg-emerald-600 border-4 border-gray-900 flex items-center justify-center font-black text-xs">
                    +1.2k
                  </div>
               </div>
               <p className="mt-4 text-emerald-400 font-bold text-center">Experts déjà inscrits</p>
            </div>
          </div>
        </div>
      </div>
  );
};

export default Cases;
