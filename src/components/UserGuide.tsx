import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  ChevronRight, 
  ChevronLeft, 
  BookOpen, 
  Pill, 
  Trophy, 
  GraduationCap, 
  Flame, 
  Sparkles, 
  Lightbulb, 
  HelpCircle, 
  CheckCircle,
  Activity,
  FileText
} from 'lucide-react';

interface GuideStep {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  content: string[];
  tips: string;
  color: string;
  bgLight: string;
}

const GUIDE_STEPS: GuideStep[] = [
  {
    title: "Bienvenue sur PharmaLearn 👋",
    subtitle: "Votre plateforme d'apprentissage clinique officinal",
    icon: <Sparkles className="w-10 h-10 text-emerald-600 animate-pulse" />,
    content: [
      "Conçu spécifiquement pour les pharmaciens, internes et étudiants en pharmacie.",
      "Validez vos connaissances théoriques et pratiquez l'analyse d'ordonnances.",
      "Suivez votre progression grâce à notre système de score et de badges."
    ],
    tips: "Utilisez la barre de recherche intelligente sur l'accueil pour chercher instantanément un médicament ou un chapitre de cours !",
    color: "emerald",
    bgLight: "bg-emerald-50 text-emerald-700 border-emerald-150"
  },
  {
    title: "1. Cours & Fiches Mémo 📚",
    subtitle: "Maîtrisez le programme universitaire officiel",
    icon: <BookOpen className="w-10 h-10 text-blue-600" />,
    content: [
      "Accédez aux cours structurés par thématiques (Technologie galénique, Pharmacologie, Droit...).",
      "Consultez les 'Fiches Mémo' synthétiques pour des révisions rapides avant vos examens.",
      "Ajoutez des fiches à vos favoris pour les retrouver en un clic."
    ],
    tips: "Chaque chapitre de cours dispose d'un bouton de validation de lecture pour gagner des points d'XP !",
    color: "blue",
    bgLight: "bg-blue-50 text-blue-700 border-blue-150"
  },
  {
    title: "2. Base de Médicaments 💊",
    subtitle: "Recherche d'interactions et de posologies",
    icon: <Pill className="w-10 h-10 text-teal-600" />,
    content: [
      "Parcourez notre dictionnaire clinique de médicaments clés (Paracétamol, Amoxicilline...).",
      "Analysez leurs indications majeures, contre-indications et profils d'effets indésirables.",
      "Étudiez les interactions médicamenteuses majeures à éviter absolument à l'officine."
    ],
    tips: "Cliquez sur n'importe quel médicament pour l'ouvrir. C'est l'outil parfait pendant vos gardes ou stages !",
    color: "teal",
    bgLight: "bg-teal-50 text-teal-700 border-teal-150"
  },
  {
    title: "3. Cas Cliniques & Simulations 🔬",
    subtitle: "Devenez un as de la validation d'ordonnances",
    icon: <GraduationCap className="w-10 h-10 text-purple-600" />,
    content: [
      "Cas Cliniques: Analysez des scénarios patients complets et répondez aux choix thérapeutiques.",
      "Simulateur: Faites face à de vraies prescriptions à l'écran, déterminez si l'ordonnance est valide ou si elle présente une contre-indication fatale.",
      "Proposez des alternatives thérapeutiques adaptées pour sécuriser la dispensation."
    ],
    tips: "Le simulateur d'ordonnances réelles est chronométré pour vous entraîner aux conditions réelles du comptoir !",
    color: "purple",
    bgLight: "bg-purple-50 text-purple-700 border-purple-150"
  },
  {
    title: "4. Classement & Gamification 🏆",
    subtitle: "Progressez et mesurez-vous à vos pairs",
    icon: <Trophy className="w-10 h-10 text-amber-500 animate-bounce" />,
    content: [
      "XP & Niveaux: Gagnez des points d'expérience à chaque bonne réponse et lecture de cours.",
      "Série d'Études: Connectez-vous chaque jour pour maintenir votre série active (streak) et multiplier vos gains.",
      "Classement Académique: Comparez vos scores avec les étudiants de toute la France sur le tableau d'honneur."
    ],
    tips: "Partagez vos retours et questions cliniques directement via l'onglet Feedback !",
    color: "amber",
    bgLight: "bg-amber-50 text-amber-700 border-amber-150"
  }
];

const UserGuide = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [hasPulse, setHasPulse] = useState(true);

  // Automatically trigger the guide on first load of the user session if not dismissed before
  useEffect(() => {
    const isDismissed = localStorage.getItem('ph_guide_dismissed');
    if (!isDismissed) {
      // Auto open after a small delay
      const timer = setTimeout(() => {
        setIsOpen(true);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleClose = () => {
    setIsOpen(false);
    localStorage.setItem('ph_guide_dismissed', 'true');
    setHasPulse(false);
  };

  const handleNext = () => {
    if (currentStep < GUIDE_STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleClose();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleTrigger = () => {
    setIsOpen(true);
    setCurrentStep(0);
    setHasPulse(false);
  };

  const step = GUIDE_STEPS[currentStep];

  return (
    <>
      {/* Persistent Floating FAB Help/Guide Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <button
          id="btn-user-guide-trigger"
          onClick={handleTrigger}
          className="flex items-center space-x-2 bg-medical-950 hover:bg-medical-900 text-white px-4 py-3 rounded-2xl shadow-xl hover:shadow-2xl active:scale-95 transition-all group border border-white/10"
        >
          <div className="relative">
            <HelpCircle className="w-5 h-5 text-emerald-400 group-hover:rotate-12 transition-transform" />
            {hasPulse && (
              <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
            )}
          </div>
          <span className="text-xs font-black uppercase tracking-wider">Guide d'étude</span>
        </button>
      </div>

      {/* Guide Modal Overlay */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              id="user-guide-modal"
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="w-full max-w-lg bg-white rounded-3xl border border-gray-100 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              {/* Modal Header */}
              <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                <div className="flex items-center space-x-2">
                  <div className="p-1 rounded bg-medical-100 text-medical-800">
                    <GraduationCap className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                    Guide de Démarrage Rapide
                  </span>
                </div>
                <button
                  onClick={handleClose}
                  className="p-1.5 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-all"
                  title="Fermer le guide"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-gray-100 h-1">
                <div 
                  className="bg-medical-600 h-1 transition-all duration-300"
                  style={{ width: `${((currentStep + 1) / GUIDE_STEPS.length) * 100}%` }}
                />
              </div>

              {/* Step Content */}
              <div className="p-6 overflow-y-auto flex-grow space-y-6">
                
                {/* Visual Icon Header block */}
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center border border-gray-100 shadow-inner shrink-0">
                    {step.icon}
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-gray-900 tracking-tight leading-tight">
                      {step.title}
                    </h3>
                    <p className="text-xs text-gray-500 font-medium mt-0.5">
                      {step.subtitle}
                    </p>
                  </div>
                </div>

                {/* Bullets List */}
                <div className="space-y-3.5">
                  {step.content.map((paragraph, idx) => (
                    <div key={idx} className="flex items-start space-x-3 text-sm text-gray-600 leading-relaxed">
                      <div className="mt-1">
                        <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                      </div>
                      <p className="font-medium">{paragraph}</p>
                    </div>
                  ))}
                </div>

                {/* Tip callout */}
                <div className={`p-4 rounded-2xl border flex items-start space-x-3 ${step.bgLight}`}>
                  <div className="mt-0.5 shrink-0">
                    <Lightbulb className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-widest block mb-0.5">Astuce de Pro</span>
                    <p className="text-xs font-semibold leading-relaxed">{step.tips}</p>
                  </div>
                </div>

              </div>

              {/* Modal Footer Controls */}
              <div className="px-6 py-5 border-t border-gray-100 flex items-center justify-between bg-gray-50/50">
                <div className="flex space-x-1">
                  {GUIDE_STEPS.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentStep(idx)}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === currentStep ? 'w-5 bg-medical-600' : 'w-1.5 bg-gray-250'
                      }`}
                      title={`Étape ${idx + 1}`}
                    />
                  ))}
                </div>

                <div className="flex items-center space-x-2">
                  {currentStep > 0 && (
                    <button
                      onClick={handlePrev}
                      className="px-4 py-2.5 border border-gray-200 text-gray-600 hover:bg-gray-100 active:scale-95 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Retour</span>
                    </button>
                  )}

                  <button
                    id="btn-user-guide-next"
                    onClick={handleNext}
                    className="px-5 py-2.5 bg-medical-950 text-white hover:bg-medical-900 active:scale-95 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center space-x-1.5 shadow-md shadow-medical-950/10"
                  >
                    <span>
                      {currentStep === GUIDE_STEPS.length - 1 ? "Compris, c'est parti !" : "Suivant"}
                    </span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default UserGuide;
