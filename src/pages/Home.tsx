import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { BookOpen, Pill, HelpCircle, ArrowRight, GraduationCap, Users, ShieldCheck, Sparkles, LogIn, Stethoscope, Microscope, Beaker, Building2, Activity, HeartPulse, FlaskConical, Dna, Leaf, Syringe, Trophy, FileText, Bookmark, User, Search, X } from 'lucide-react';
import { auth, signInWithGoogle } from '../lib/firebase';
import { signOut } from 'firebase/auth';
import { BowlOfHygieia, GoogleIcon } from '../components/Icons';
import { useAuth } from '../context/AuthContext';
import { useGame } from '../context/GameContext';
import { useSubscription } from '../context/SubscriptionContext';
import { SUBSCRIPTION_PLANS, WHATSAPP_NUMBER_DISPLAY } from '../constants/plans';
import { Flame, Zap, Award, CheckCircle, Brain, AlertTriangle, Check, ThumbsUp, Info, MessageCircle, Crown } from 'lucide-react';
import { SAMPLE_DRUGS } from '../constants';

interface StudyItem {
  name: string;
  category: 'Médicament' | 'Cas Clinique' | 'Théorie & Cours' | 'Simulation' | 'Quiz';
  description: string;
  path: string;
}

const STUDY_ITEMS: StudyItem[] = [
  // Drugs
  { name: 'Paracétamol', category: 'Médicament', description: 'Analgésique et Antipyrétique', path: '/medicaments?q=Paracétamol' },
  { name: 'Amoxicilline', category: 'Médicament', description: 'Antibiotique (Bêta-lactamine)', path: '/medicaments?q=Amoxicilline' },
  { name: 'Metformine', category: 'Médicament', description: 'Antidiabétique oral (Biguanide)', path: '/medicaments?q=Metformine' },
  { name: 'Atorvastatine', category: 'Médicament', description: 'Hypolipémiant (Statine)', path: '/medicaments?q=Atorvastatine' },
  { name: 'Ramipril', category: 'Médicament', description: 'Antihypertenseur (IEC)', path: '/medicaments?q=Ramipril' },
  { name: 'Ibuprofène', category: 'Médicament', description: 'AINS (Anti-inflammatoire)', path: '/medicaments?q=Ibuprofène' },
  { name: 'Oméprazole', category: 'Médicament', description: 'Inhibiteur de la pompe à protons (IPP)', path: '/medicaments?q=Oméprazole' },
  { name: 'Salbutamol', category: 'Médicament', description: 'Bronchodilatateur (Asthme)', path: '/medicaments?q=Salbutamol' },
  { name: 'Aspirine', category: 'Médicament', description: 'Antiagrégant plaquettaire', path: '/medicaments?q=Aspirine' },
  { name: 'Bisoprolol', category: 'Médicament', description: 'Bêta-bloquant cardio-sélectif', path: '/medicaments?q=Bisoprolol' },
  { name: 'Rivaroxaban', category: 'Médicament', description: 'Anticoagulant direct (Facteur Xa)', path: '/medicaments?q=Rivaroxaban' },
  { name: 'Prednisone', category: 'Médicament', description: 'Corticostéroïde anti-inflammatoire', path: '/medicaments?q=Prednisone' },
  { name: 'Sertraline', category: 'Médicament', description: 'Antidépresseur (ISRS)', path: '/medicaments?q=Sertraline' },
  { name: 'Diazépam', category: 'Médicament', description: 'Anxiolytique (Benzodiazépine)', path: '/medicaments?q=Diazépam' },

  // Clinical Cases
  { name: 'Hypertension artérielle et diabète', category: 'Cas Clinique', description: 'Cas intermédiaire de pharmacie clinique cardiovasculaire', path: '/cas-cliniques' },
  { name: 'Gestion d\'une interaction médicamenteuse', category: 'Cas Clinique', description: 'Cas avancé d\'inhibition enzymatique et anticoagulation', path: '/cas-cliniques' },
  { name: 'Conseil officinal : Toux et rhume', category: 'Cas Clinique', description: 'Cas pédiatrique de premier recours à l\'officine', path: '/cas-cliniques' },

  // Courses & Chapters
  { name: 'Physiologie cardiorespiratoire fondamentale', category: 'Théorie & Cours', description: 'Anatomie, ECG et régulation de la pression artérielle', path: '/cours' },
  { name: 'Technologie galénique et formulation', category: 'Théorie & Cours', description: 'Formes liquides, solides et bio-disponibilité', path: '/cours' },
  { name: 'Pharmacognosie phytochimique', category: 'Théorie & Cours', description: 'Principes actifs d\'origine naturelle et extractions', path: '/cours' },
  { name: 'Pharmacologie générale', category: 'Théorie & Cours', description: 'Cibles d\'action moléculaires et pharmacocinétique', path: '/cours' },
  { name: 'Biologie moléculaire et génétique', category: 'Théorie & Cours', description: 'Transcription, PCR et thérapies géniques innovantes', path: '/cours' },
  { name: 'Toxicologie clinique officinale', category: 'Théorie & Cours', description: 'Surdosage, antidotes et urgences de comptoir', path: '/cours' },
  { name: 'Droit pharmaceutique et déontologie', category: 'Théorie & Cours', description: 'Législation des substances vénéneuses et responsabilité', path: '/cours' },

  // Quizzes & Simulations
  { name: 'Simulateur d\'ordonnances réelles', category: 'Simulation', description: 'Analysez des prescriptions complexes pour détecter des erreurs', path: '/simulation' },
  { name: 'Quiz de révision de pharmacopée', category: 'Quiz', description: 'Testez vos connaissances en mécanismes d\'action et posologies', path: '/quiz' },
];

interface FlashCase {
  id: number;
  title: string;
  patient: string;
  scenario: string;
  choices: {
    id: string;
    text: string;
    isCorrect: boolean;
    feedback: string;
  }[];
  explanation: string;
}

const FLASH_CASES: FlashCase[] = [
  {
    id: 1,
    title: "Le Risque 'Triple Whammy' ⚠️",
    patient: "Mme Martin, 72 ans, hypertendue sous Ramipril (IEC) et Furosémide (Diurétique). Elle vient pour une arthrose lombaire douloureuse.",
    scenario: "Le médecin lui a également prescrit de l'Ibuprofène (AINS) 400mg pour calmer sa crise douloureuse. Quel est le risque majeur de cette association ?",
    choices: [
      {
        id: "a",
        text: "Insuffisance rénale aiguë par baisse brutale de la filtration glomérulaire",
        isCorrect: true,
        feedback: "Correct ! L'association IEC + Diurétique + AINS coupe les régulations d'afférence et d'efférence rénales (effet Triple Whammy), provoquant une chute de la filtration glomérulaire."
      },
      {
        id: "b",
        text: "Inhibition totale de l'effet diurétique avec rétention d'eau sévère",
        isCorrect: false,
        feedback: "Bien que les AINS diminuent légèrement l'effet des diurétiques, le risque vital immédiat ici est l'insuffisance rénale aiguë."
      },
      {
        id: "c",
        text: "Tachypnée réflexe causée par l'interaction directe pulmonaire",
        isCorrect: false,
        feedback: "Aucun mécanisme respiratoire direct n'est associé à cette association médicamenteuse."
      }
    ],
    explanation: "Les AINS bloquent les prostaglandines vasodilatatrices (artériole afférente), tandis que l'IEC bloque l'angiotensine II vasoconstrictrice (artériole efférente). Combiné au diurétique qui diminue la volémie, la pression de filtration du rein s'effondre."
  },
  {
    id: 2,
    title: "L'Erreur d'Orthographe & Doublon 💊",
    patient: "M. Lucas, 65 ans, sort d'une consultation de cardiologie avec une ordonnance de Bisoprolol 5mg. Il prend déjà du Cardensiel 5mg prescrit par son généraliste.",
    scenario: "Le patient demande s'il doit prendre les deux comprimés le matin. Quelle est votre décision clinique ?",
    choices: [
      {
        id: "a",
        text: "Refuser la délivrance du Bisoprolol car le Cardensiel est la même molécule",
        isCorrect: true,
        feedback: "Excellent ! Le Cardensiel est le nom de marque (princeps) du Bisoprolol. Les prendre ensemble doublerait la dose de bêta-bloquant, risquant une bradycardie sévère."
      },
      {
        id: "b",
        text: "Autoriser les deux en espaçant de 12 heures pour stabiliser la tension",
        isCorrect: false,
        feedback: "Non ! C'est un doublon strict. Espacer les prises ne résout pas le problème de surdosage d'un bêta-bloquant."
      },
      {
        id: "c",
        text: "Remplacer l'un d'eux par de l'Ibuprofène pour éviter les maux de tête",
        isCorrect: false,
        feedback: "Absolument pas ! L'Ibuprofène est un AINS et ne remplace aucunement un traitement cardiologique bêta-bloquant."
      }
    ],
    explanation: "Le Bisoprolol est le générique du Cardensiel. Il s'agit d'une erreur de prescription par doublon, fréquente lors du passage entre spécialistes et généralistes."
  },
  {
    id: 3,
    title: "L'Asthme sous Haute Tension 🫁",
    patient: "Inès, 24 ans, asthmatique connue (traitée par Salbutamol au besoin), consulte pour des palpitations. Le médecin lui prescrit du Propranolol (un bêta-bloquant non sélectif).",
    scenario: "Pourquoi cette association exige-t-elle une intervention immédiate du pharmacien ?",
    choices: [
      {
        id: "a",
        text: "Le Propranolol peut déclencher un bronchospasme fatal chez l'asthmatique",
        isCorrect: true,
        feedback: "Bravo ! Les bêta-bloquants non sélectifs bloquent les récepteurs bêta-2 des bronches, s'opposant à l'action du Salbutamol et causant un bronchospasme immédiat."
      },
      {
        id: "b",
        text: "Le Salbutamol va inactiver l'effet de baisse de tension du Propranolol",
        isCorrect: false,
        feedback: "Ce n'est pas le danger vital direct. Le risque majeur est la crise d'asthme aiguë sévère résistante aux secours."
      },
      {
        id: "c",
        text: "L'association provoque une décoloration bénigne de l'émail dentaire",
        isCorrect: false,
        feedback: "C'est tout à fait incorrect. Les bêta-bloquants n'ont aucun effet connu sur la dentition."
      }
    ],
    explanation: "Chez l'asthmatique, tout bêta-bloquant (et particulièrement les non-sélectifs comme le Propranolol) est contre-indiqué car il s'oppose à l'action du traitement bronchodilatateur."
  }
];

const getDrugInteraction = (idA: string, idB: string) => {
  if (!idA || !idB) return null;
  if (idA === idB) return {
    severity: 'info',
    title: "Même molécule",
    description: "Vous avez sélectionné deux fois le même médicament. Il s'agit simplement d'un double dosage !",
    advice: "Vérifiez que le patient ne prend pas ce traitement en doublon sous des noms commerciaux différents."
  };

  const pair = [idA, idB].sort().join('-');

  switch (pair) {
    // 5: Ramipril, 6: Ibuprofene
    case '5-6':
      return {
        severity: 'danger',
        title: "Interaction Majeure (Néphrotoxicité & Hypertension)",
        description: "L'Ibuprofène (AINS) diminue l'effet antihypertenseur du Ramipril (IEC) en inhibant la synthèse des prostaglandines vasodilatatrices. De plus, l'association augmente drastiquement le risque d'insuffisance rénale aiguë.",
        advice: "Évitez l'usage prolongé d'AINS chez ce patient. Surveillez régulièrement la fonction rénale (créatininémie) et la pression artérielle."
      };
    // 6: Ibuprofene, 9: Aspirine
    case '6-9':
      return {
        severity: 'danger',
        title: "Interaction Sévère (Risque Hémorragique & Ulcère)",
        description: "L'association de deux anti-inflammatoires non stéroïdiens (ou AINS + Aspirine à dose antiagrégante) multiplie le risque d'ulcère gastroduodénal et d'hémorragies digestives majeures.",
        advice: "Association fortement déconseillée. Si l'antidouleur est nécessaire, privilégiez le Paracétamol. Si l'association est incontournable, prescrivez un IPP protecteur (ex: Oméprazole)."
      };
    // 8: Salbutamol, 10: Bisoprolol
    case '8-10':
      return {
        severity: 'danger',
        title: "Contre-indication relative (Antagonisme pharmacologique)",
        description: "Le Bisoprolol (bêta-bloquant) oppose directement l'effet du Salbutamol (bêta-2 agoniste). Chez le patient asthmatique ou BPCO, cela peut provoquer un bronchospasme sévère et annuler l'action du bronchodilatateur en cas de crise.",
        advice: "Association à éviter absolument chez les patients asthmatiques. Si un traitement cardiovasculaire est requis, privilégiez d'autres classes comme les IEC."
      };
    // 3: Metformine, 6: Ibuprofene
    case '3-6':
      return {
        severity: 'warning',
        title: "Précaution d'emploi (Fonction Rénale)",
        description: "L'Ibuprofène peut altérer la fonction rénale, ce qui augmente le risque d'accumulation de la Metformine et par conséquent le risque d'acidose lactique.",
        advice: "Assurez-vous d'une bonne hydratation du patient. Contrôlez régulièrement la clairance de la créatinine, surtout chez le sujet âgé."
      };
    // 1: Paracétamol, 6: Ibuprofène
    case '1-6':
      return {
        severity: 'safe',
        title: "Association Synergique (Antalgie Complémentaire)",
        description: "Le Paracétamol et l'Ibuprofène possèdent des mécanismes d'action complémentaires. Leur association est sûre et efficace pour la prise en charge de douleurs aiguës modérées.",
        advice: "Il est conseillé d'alterner les prises (ex: Paracétamol puis Ibuprofène 3 heures après) pour lisser l'effet antalgique tout en respectant les doses maximales."
      };
    // 1: Paracétamol, 2: Amoxicilline
    case '1-2':
      return {
        severity: 'safe',
        title: "Association Sûre (Infection & Fièvre)",
        description: "Aucune interaction connue. C'est le protocole de première ligne standard pour traiter une infection bactérienne fébrile ou douloureuse.",
        advice: "Conseillez au patient de bien terminer toute sa boîte d'Amoxicilline même si la fièvre diminue grâce au paracétamol."
      };
    default:
      return {
        severity: 'safe',
        title: "Aucune interaction majeure détectée",
        description: "Dans l'état actuel des connaissances scientifiques et cliniques, aucune interaction médicamenteuse néfaste de premier plan n'est répertoriée entre ces deux principes actifs.",
        advice: "Poursuivez la dispensation normale en rappelant le respect des posologies individuelles et des horaires de prise."
      };
  }
};

const Home = () => {
  const { user } = useAuth();
  const { gameState, resetProgress, addXP } = useGame();
  const { currentPlan, openUpgradeModal } = useSubscription();

  const [studyQuery, setStudyQuery] = useState('');
  
  // Interactive console states
  const [activeConsoleTab, setActiveConsoleTab] = useState<'interactions' | 'flash_case'>('interactions');
  const [selectedDrugA, setSelectedDrugA] = useState('1'); // Default: Paracetamol
  const [selectedDrugB, setSelectedDrugB] = useState('6'); // Default: Ibuprofen
  
  const [currentCaseIndex, setCurrentCaseIndex] = useState(0);
  const [selectedChoiceId, setSelectedChoiceId] = useState<string | null>(null);
  const [caseSolved, setCaseSolved] = useState(false);
  const [caseFeedback, setCaseFeedback] = useState<string | null>(null);
  const [isCorrectAnswer, setIsCorrectAnswer] = useState<boolean | null>(null);

  const interactionReport = useMemo(() => {
    return getDrugInteraction(selectedDrugA, selectedDrugB);
  }, [selectedDrugA, selectedDrugB]);

  const filteredStudyItems = useMemo(() => {
    if (!studyQuery.trim()) return [];
    const lower = studyQuery.toLowerCase();
    return STUDY_ITEMS.filter(item => 
      item.name.toLowerCase().includes(lower) || 
      item.category.toLowerCase().includes(lower) ||
      item.description.toLowerCase().includes(lower)
    ).slice(0, 5);
  }, [studyQuery]);

  const navItems = [
    { name: 'Cours', path: '/cours', icon: BookOpen },
    { name: 'Médicaments', path: '/medicaments', icon: Pill },
    { name: 'Simulation', path: '/simulation', icon: FlaskConical },
    { name: 'Quiz', path: '/quiz', icon: HelpCircle },
    { name: 'Cas Cliniques', path: '/cas-cliniques', icon: FileText },
    { name: 'Fiches', path: '/fiches', icon: Bookmark },
  ];

  return (
    <div className="bg-white min-h-screen selection:bg-medical-500/30 selection:text-medical-900">
      <div className="relative">
        {/* Hero Section - Prestigous Med-Tech Style */}
      <section className="relative pt-32 pb-24 overflow-hidden">
        {/* Subtle Background Pattern */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none -z-10 bg-[radial-gradient(#0d9488_1px,transparent_1px)] [background-size:32px_32px]" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
              >
                <div className="flex items-center space-x-3 mb-6">
                  <div className="h-[1px] w-12 bg-medical-600"></div>
                  <span className="text-[10px] sm:text-xs font-display font-black uppercase tracking-[0.3em] text-medical-600 bg-medical-50 border border-medical-100 px-3.5 py-1.5 rounded-full flex items-center space-x-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-medical-500 shrink-0" />
                    <span>Bonjour, {user?.displayName?.split(' ')[0] || 'Étudiant'} !</span>
                  </span>
                </div>

                <h1 className="text-4xl sm:text-6xl font-display font-black text-gray-900 leading-[1] tracking-tight mb-6">
                  Que souhaitez-vous <br />
                  <span className="text-medical-600 italic font-serif font-normal lowercase tracking-tight">étudier aujourd'hui ?</span>
                </h1>

                <p className="text-sm text-gray-500 mb-8 max-w-lg leading-relaxed font-medium">
                  Saisissez un médicament, une classe thérapeutique, une pathologie, ou un cas clinique pour débuter instantanément votre apprentissage.
                </p>

                {/* Main Interactive Search Input */}
                <div className="relative max-w-xl mb-6 z-30">
                  <div className="relative">
                    <input
                      type="text"
                      value={studyQuery}
                      onChange={(e) => setStudyQuery(e.target.value)}
                      placeholder="Ex: Amoxicilline, Cardiologie, Asthme, Diabète..."
                      className="w-full pl-12 pr-10 py-4 bg-white border border-gray-200 rounded-2xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-medical-600/20 focus:border-medical-600 placeholder-gray-400 shadow-sm"
                    />
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                      <Search className="w-5 h-5" />
                    </div>
                    {studyQuery && (
                      <button
                        onClick={() => setStudyQuery('')}
                        className="absolute right-4 top-1/2 -translate-y-1/2 p-1 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Real-Time Search Results dropdown */}
                  <AnimatePresence>
                    {studyQuery && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 5 }}
                        className="absolute left-0 right-0 mt-2 bg-white border border-gray-100 rounded-2xl shadow-xl z-50 overflow-hidden p-2"
                      >
                        {filteredStudyItems.length > 0 ? (
                          <div className="divide-y divide-gray-50">
                            {filteredStudyItems.map((item) => {
                              return (
                                <Link
                                  key={item.name}
                                  to={item.path}
                                  className="flex items-center justify-between p-3.5 hover:bg-gray-50 rounded-xl transition-all group"
                                >
                                  <div className="flex items-start space-x-3">
                                    <div className="mt-0.5 p-1.5 rounded-lg bg-medical-50 text-medical-600">
                                      {item.category === 'Médicament' && <Pill className="w-4 h-4" />}
                                      {item.category === 'Cas Clinique' && <FileText className="w-4 h-4" />}
                                      {item.category === 'Théorie & Cours' && <BookOpen className="w-4 h-4" />}
                                      {item.category === 'Simulation' && <FlaskConical className="w-4 h-4" />}
                                      {item.category === 'Quiz' && <HelpCircle className="w-4 h-4" />}
                                    </div>
                                    <div>
                                      <h4 className="text-xs font-bold text-gray-900 group-hover:text-medical-600 transition-colors">
                                        {item.name}
                                      </h4>
                                      <p className="text-[10px] text-gray-400 font-medium">{item.description}</p>
                                    </div>
                                  </div>
                                  <div className="flex items-center space-x-1 text-[9px] font-black uppercase tracking-wider text-medical-600 shrink-0 bg-medical-50/50 px-2 py-1 rounded-md border border-medical-100/30">
                                    <span>{item.category}</span>
                                    <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                                  </div>
                                </Link>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="p-6 text-center text-xs text-gray-400 italic">
                            Aucun résultat trouvé pour "{studyQuery}". Essayez autre chose !
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Quick study chips suggestions */}
                <div className="mb-8 max-w-xl">
                  <span className="text-[9px] font-black uppercase tracking-widest text-gray-400 block mb-3">Recommandations pour vous :</span>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { label: 'Cardiologie 🫀', query: 'Bisoprolol' },
                      { label: 'Antibiotiques 🦠', query: 'Amoxicilline' },
                      { label: 'Diabète 🩸', query: 'Metformine' },
                      { label: 'Interactions ⚠️', query: 'interaction' },
                      { label: 'Simulation ⚗️', query: 'simulation' }
                    ].map((chip) => (
                      <button
                        key={chip.label}
                        onClick={() => setStudyQuery(chip.query)}
                        className={`px-3 py-1.5 text-[11px] font-semibold rounded-xl border transition-all ${
                          studyQuery === chip.query
                            ? 'bg-medical-950 text-white border-medical-950'
                            : 'bg-white text-gray-500 border-gray-150 hover:bg-gray-50 hover:text-gray-900'
                        }`}
                      >
                        {chip.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Standard Resource Hub Links */}
                <div className="border-t border-gray-150/50 pt-6">
                  <span className="text-[9px] font-black uppercase tracking-widest text-gray-400 block mb-3">Ou explorez l'ensemble des modules :</span>
                  <div className="flex flex-wrap gap-2.5">
                    {navItems.map((item) => (
                      <Link
                        key={item.name}
                        to={item.path}
                        className="px-3.5 py-2.5 bg-white border border-gray-100 rounded-xl text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-medical-600 hover:bg-medical-50 hover:border-medical-200 transition-all flex items-center space-x-1.5 shadow-xs"
                      >
                        <item.icon className="w-3.5 h-3.5" />
                        <span>{item.name}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Right Visual - Bento-ish Hero Card */}
            <div className="lg:col-span-5 hidden lg:block">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1, ease: "easeOut" }}
                className="relative"
              >
                <div className="aspect-[4/5] bg-gray-100 rounded-[4rem] overflow-hidden shadow-2xl relative border-8 border-white">
                  <img 
                    src="https://images.unsplash.com/photo-1579154273090-e55490ea6647?auto=format&fit=crop&q=80&w=2000" 
                    alt="Research"
                    className="w-full h-full object-cover grayscale brightness-75 hover:grayscale-0 hover:brightness-100 transition-all duration-1000"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-medical-950/80 via-transparent to-transparent opacity-60" />
                  <div className="absolute bottom-12 left-12 right-12 text-white">
                    <p className="text-sm font-display font-black uppercase tracking-widest mb-2 text-medical-400">Status 2026</p>
                    <h3 className="text-3xl font-black leading-tight">Vigilance & Excellence <br/> Thérapeutique</h3>
                  </div>
                </div>
                
                {/* Floating Element 1 */}
                <div className="absolute -top-10 -right-10 bg-white p-8 rounded-[2.5rem] shadow-2xl border border-gray-100/50 backdrop-blur-xl animate-float">
                  <BowlOfHygieia className="w-16 h-16 text-medical-600" />
                  <div className="mt-4 text-center">
                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Authentic</p>
                    <p className="text-xs font-bold text-gray-900 italic font-serif">Apothecary</p>
                  </div>
                </div>

                {/* Floating Element 2 - Bowl of Hygieia variant */}
                <div className="absolute top-1/2 -right-16 bg-white p-6 rounded-[2rem] shadow-2xl border border-gray-150 animate-float [animation-delay:2s] hidden xl:block">
                  <BowlOfHygieia className="w-12 h-12 text-medical-600" />
                </div>

                {/* Floating Element 3 */}
                <div className="absolute -bottom-6 -left-12 bg-emerald-600 p-6 rounded-3xl shadow-xl text-white flex items-center space-x-4 rotate-3 border border-emerald-500">
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div className="pr-4">
                    <p className="text-xs font-black uppercase tracking-widest opacity-85">Certifié</p>
                    <p className="font-bold">HAS / EMA</p>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* NEW: Interactive Clinical Console & Simulation Panel (Clair, ultra-interactive UX) */}
      <section className="py-20 bg-slate-50/75 border-y border-slate-200/50 relative overflow-hidden">
        {/* Decorative Grid Accent */}
        <div className="absolute inset-0 opacity-[0.012] pointer-events-none bg-[radial-gradient(#000000_1px,transparent_1px)] [background-size:20px_20px]" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          {/* Header */}
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-medical-600 bg-medical-50 border border-medical-100 px-4 py-2 rounded-full inline-flex items-center space-x-2">
              <Brain className="w-3.5 h-3.5 text-medical-500 shrink-0" />
              <span>Console Clinique Interactive</span>
            </span>
            <h2 className="text-3xl sm:text-4xl font-display font-black text-gray-900 tracking-tight leading-none mt-4 mb-4">
              Explorez et Résolvez en Temps Réel
            </h2>
            <p className="text-sm text-gray-500 font-medium leading-relaxed">
              Mettez vos connaissances à l'épreuve ! Testez des associations médicamenteuses ou validez vos réflexes professionnels sur un cas clinique rapide.
            </p>
          </div>

          {/* Interactive Mode Tabs Switcher */}
          <div className="flex justify-center mb-12">
            <div className="bg-gray-200/70 p-1.5 rounded-2xl flex items-center shadow-xs">
              <button
                onClick={() => setActiveConsoleTab('interactions')}
                className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-300 flex items-center space-x-2 ${
                  activeConsoleTab === 'interactions'
                    ? 'bg-white text-medical-950 shadow-sm'
                    : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                <Pill className="w-4 h-4" />
                <span>Analyseur d'Interactions 🧪</span>
              </button>
              <button
                onClick={() => setActiveConsoleTab('flash_case')}
                className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-300 flex items-center space-x-2 ${
                  activeConsoleTab === 'flash_case'
                    ? 'bg-white text-medical-950 shadow-sm'
                    : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                <Zap className="w-4 h-4 text-amber-500" />
                <span>Cas Diagnostic Flash ⚡</span>
              </button>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {activeConsoleTab === 'interactions' ? (
              <motion.div
                key="interactions-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8"
              >
                {/* Selector Inputs Panel */}
                <div className="lg:col-span-5 bg-white border border-slate-200/60 rounded-[2.5rem] p-8 shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="flex items-center space-x-2 mb-6">
                      <span className="w-2.5 h-2.5 rounded-full bg-medical-500" />
                      <h3 className="text-sm font-black uppercase tracking-widest text-slate-400">
                        Association Thérapeutique
                      </h3>
                    </div>

                    {/* Drug A */}
                    <div className="space-y-2 mb-6">
                      <label className="block text-xs font-bold text-slate-700">
                        Premier Médicament :
                      </label>
                      <div className="relative">
                        <select
                          value={selectedDrugA}
                          onChange={(e) => setSelectedDrugA(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3.5 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-medical-500/20 focus:border-medical-500"
                        >
                          {SAMPLE_DRUGS.map((d) => (
                            <option key={`a-${d.id}`} value={d.id}>
                              {d.name} ({d.class})
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Bridge indicator */}
                    <div className="flex justify-center my-2">
                      <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 font-bold text-sm">
                        +
                      </div>
                    </div>

                    {/* Drug B */}
                    <div className="space-y-2">
                      <label className="block text-xs font-bold text-slate-700">
                        Second Médicament :
                      </label>
                      <div className="relative">
                        <select
                          value={selectedDrugB}
                          onChange={(e) => setSelectedDrugB(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3.5 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-medical-500/20 focus:border-medical-500"
                        >
                          {SAMPLE_DRUGS.map((d) => (
                            <option key={`b-${d.id}`} value={d.id}>
                              {d.name} ({d.class})
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 pt-6 border-t border-slate-100 text-[11px] text-slate-400 leading-relaxed flex items-start space-x-2">
                    <Info className="w-4 h-4 text-medical-500 shrink-0 mt-0.5" />
                    <span>
                      Modifiez les molécules ci-dessus pour simuler instantanément leur co-prescription et obtenir une analyse clinique conforme aux référentiels (HAS).
                    </span>
                  </div>
                </div>

                {/* Analysis Report Display */}
                <div className="lg:col-span-7">
                  {interactionReport && (
                    <div className={`h-full border rounded-[2.5rem] p-8 md:p-10 flex flex-col justify-between shadow-xs transition-all ${
                      interactionReport.severity === 'danger'
                        ? 'bg-rose-50/60 border-rose-200/70 text-slate-900'
                        : interactionReport.severity === 'warning'
                        ? 'bg-amber-50/60 border-amber-200/70 text-slate-900'
                        : 'bg-emerald-50/50 border-emerald-200/70 text-slate-900'
                    }`}>
                      <div>
                        {/* Severity Indicator Badge */}
                        <div className="flex items-center justify-between mb-8">
                          <span className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${
                            interactionReport.severity === 'danger'
                              ? 'bg-rose-100 border-rose-200 text-rose-800'
                              : interactionReport.severity === 'warning'
                              ? 'bg-amber-100 border-amber-200 text-amber-800'
                              : 'bg-emerald-100 border-emerald-200 text-emerald-800'
                          }`}>
                            {interactionReport.severity === 'danger' ? (
                              <>
                                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                                <span>Contre-indication Majeure !</span>
                              </>
                            ) : interactionReport.severity === 'warning' ? (
                              <>
                                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                                <span>Précaution d'emploi Requise</span>
                              </>
                            ) : (
                              <>
                                <CheckCircle className="w-3.5 h-3.5 shrink-0" />
                                <span>Association Valide & Sûre</span>
                              </>
                            )}
                          </span>

                          <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest">
                            Rapport Clinique v4.0
                          </span>
                        </div>

                        {/* Title & Description */}
                        <h3 className="text-lg md:text-xl font-black mb-4 tracking-tight leading-snug">
                          {interactionReport.title}
                        </h3>
                        <p className="text-slate-600 text-sm leading-relaxed mb-6">
                          {interactionReport.description}
                        </p>

                        {/* Dynamic Clinical Advice block */}
                        <div className={`p-5 rounded-2xl border ${
                          interactionReport.severity === 'danger'
                            ? 'bg-white border-rose-100/80'
                            : interactionReport.severity === 'warning'
                            ? 'bg-white border-amber-100/80'
                            : 'bg-white border-emerald-100/80'
                        }`}>
                          <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-2 flex items-center space-x-1.5">
                            <Activity className={`w-3.5 h-3.5 ${
                              interactionReport.severity === 'danger'
                                ? 'text-rose-500'
                                : interactionReport.severity === 'warning'
                                ? 'text-amber-500'
                                : 'text-emerald-500'
                            }`} />
                            <span>Conduite Clinique à Tenir :</span>
                          </h4>
                          <p className="text-xs font-medium text-slate-700 leading-relaxed">
                            {interactionReport.advice}
                          </p>
                        </div>
                      </div>

                      <div className="mt-8 pt-6 border-t border-slate-200/60 flex items-center justify-between text-[11px] text-slate-400">
                        <div className="flex items-center space-x-1">
                          <ShieldCheck className="w-3.5 h-3.5 text-medical-600" />
                          <span className="font-semibold">Moteur d'interaction interactif PharmaLearn</span>
                        </div>
                        <span className="font-mono">Mise à jour : Juillet 2026</span>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="flash-case-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8"
              >
                {/* Left side - Scenario details */}
                <div className="lg:col-span-5 bg-white border border-slate-200/60 rounded-[2.5rem] p-8 shadow-sm flex flex-col justify-between">
                  <div>
                    {/* Header bar and Quick Selection */}
                    <div className="flex items-center justify-between mb-6">
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                        Cas Clinique du Jour
                      </span>
                      <div className="flex items-center space-x-1.5 bg-slate-100 p-1 rounded-lg">
                        {FLASH_CASES.map((item, idx) => (
                          <button
                            key={item.id}
                            onClick={() => {
                              setCurrentCaseIndex(idx);
                              setSelectedChoiceId(null);
                              setCaseSolved(false);
                              setCaseFeedback(null);
                              setIsCorrectAnswer(null);
                            }}
                            className={`w-6 h-6 rounded-md text-[10px] font-black transition-colors ${
                              currentCaseIndex === idx
                                ? 'bg-medical-950 text-white'
                                : 'hover:bg-slate-200 text-slate-600'
                            }`}
                          >
                            0{idx + 1}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Case Badge & Title */}
                    <span className="inline-flex items-center space-x-1 px-2.5 py-1 bg-amber-50 text-amber-700 border border-amber-100 rounded-full text-[9px] font-black uppercase tracking-wider mb-4">
                      <Zap className="w-3 h-3 fill-amber-500" />
                      <span>{FLASH_CASES[currentCaseIndex].title}</span>
                    </span>

                    <h3 className="text-lg font-black text-slate-900 mb-4 tracking-tight leading-snug">
                      Situation Patient :
                    </h3>
                    <p className="text-slate-600 text-sm leading-relaxed mb-6 bg-slate-50/50 p-4 border border-slate-100 rounded-2xl font-serif italic">
                      "{FLASH_CASES[currentCaseIndex].patient}"
                    </p>

                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-2">
                      Question Médicale :
                    </h4>
                    <p className="text-slate-800 text-sm font-bold leading-relaxed">
                      {FLASH_CASES[currentCaseIndex].scenario}
                    </p>
                  </div>

                  <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                    <span className="font-semibold">Gain potentiel : +15 XP</span>
                    <span className="font-mono text-[10px] bg-slate-100 px-2.5 py-1 rounded-md text-slate-600 uppercase tracking-widest font-bold">
                      Difficulté : Moyenne
                    </span>
                  </div>
                </div>

                {/* Right side - Interactive choices and feedback */}
                <div className="lg:col-span-7">
                  <div className="bg-white border border-slate-200/60 rounded-[2.5rem] p-8 md:p-10 shadow-sm h-full flex flex-col justify-between">
                    <div>
                      <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 mb-6">
                        Proposez votre alternative ou diagnostic :
                      </h3>

                      {/* Choice items */}
                      <div className="space-y-4">
                        {FLASH_CASES[currentCaseIndex].choices.map((choice) => {
                          const isSelected = selectedChoiceId === choice.id;
                          return (
                            <button
                              key={choice.id}
                              disabled={caseSolved}
                              onClick={() => {
                                setSelectedChoiceId(choice.id);
                                setCaseFeedback(null);
                                setIsCorrectAnswer(null);
                              }}
                              className={`w-full text-left p-5 rounded-2xl border transition-all duration-300 flex items-start space-x-4 ${
                                isSelected
                                  ? 'bg-medical-50/60 border-medical-500 shadow-sm ring-1 ring-medical-500'
                                  : caseSolved
                                  ? 'bg-slate-50/40 border-slate-100 opacity-60 text-slate-400 cursor-not-allowed'
                                  : 'bg-white border-slate-200/60 hover:bg-slate-50 hover:border-slate-300'
                              }`}
                            >
                              <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border text-xs font-black transition-colors ${
                                isSelected
                                  ? 'bg-medical-600 border-medical-600 text-white'
                                  : 'bg-slate-100 border-slate-200 text-slate-500'
                              }`}>
                                {choice.id.toUpperCase()}
                              </div>
                              <span className={`text-xs md:text-sm font-semibold leading-relaxed ${
                                isSelected ? 'text-medical-950 font-bold' : 'text-slate-700'
                              }`}>
                                {choice.text}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Result Output feedback */}
                      {caseSolved && caseFeedback && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.98 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className={`mt-6 p-5 rounded-2xl border ${
                            isCorrectAnswer
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                              : 'bg-rose-50 border-rose-200 text-rose-950'
                          }`}
                        >
                          <div className="flex items-start space-x-3">
                            <div className={`p-1.5 rounded-xl shrink-0 mt-0.5 ${
                              isCorrectAnswer ? 'bg-emerald-100' : 'bg-rose-100'
                            }`}>
                              {isCorrectAnswer ? (
                                <ThumbsUp className="w-4 h-4 text-emerald-700" />
                              ) : (
                                <AlertTriangle className="w-4 h-4 text-rose-700" />
                              )}
                            </div>
                            <div>
                              <h4 className="text-xs font-black uppercase tracking-wider mb-1">
                                {isCorrectAnswer ? 'Excellente Décision !' : 'Erreur Thérapeutique Détectée'}
                              </h4>
                              <p className="text-xs font-semibold leading-relaxed">
                                {caseFeedback}
                              </p>
                              
                              <p className="mt-3 text-[11px] text-slate-500 border-t border-slate-200/50 pt-2 font-medium">
                                <span className="font-bold text-slate-700 block mb-1">Mécanisme Scientifique :</span>
                                {FLASH_CASES[currentCaseIndex].explanation}
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </div>

                    {/* Footer Actions */}
                    <div className="mt-8 pt-6 border-t border-slate-150 flex items-center justify-between gap-4">
                      {caseSolved ? (
                        <button
                          onClick={() => {
                            setSelectedChoiceId(null);
                            setCaseSolved(false);
                            setCaseFeedback(null);
                            setIsCorrectAnswer(null);
                          }}
                          className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs uppercase tracking-wider transition-all"
                        >
                          Réessayer ce cas
                        </button>
                      ) : (
                        <button
                          disabled={!selectedChoiceId}
                          onClick={() => {
                            if (!selectedChoiceId) return;
                            const choiceObj = FLASH_CASES[currentCaseIndex].choices.find(c => c.id === selectedChoiceId);
                            if (choiceObj) {
                              setCaseSolved(true);
                              setCaseFeedback(choiceObj.feedback);
                              setIsCorrectAnswer(choiceObj.isCorrect);
                              if (choiceObj.isCorrect) {
                                addXP(15, "Défi Cas Clinique Réussi !");
                              } else {
                                addXP(5, "Participation au Défi Clinique");
                              }
                            }
                          }}
                          className={`px-8 py-3.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all shrink-0 ${
                            selectedChoiceId
                              ? 'bg-medical-950 text-white hover:bg-medical-900 shadow-md shadow-medical-950/10'
                              : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                          }`}
                        >
                          Soumettre ma décision
                        </button>
                      )}

                      <div className="flex items-center space-x-1.5 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                        <Check className="w-4 h-4 text-emerald-600" />
                        <span>Validation immédiate</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </section>

      {/* Interactive UX Learning Flow & Roadmap */}
      <section className="py-20 bg-white border-t border-gray-100 relative overflow-hidden">
        {/* Subtle grid accent */}
        <div className="absolute inset-0 opacity-[0.015] pointer-events-none bg-[radial-gradient(#000000_1.5px,transparent_1.5px)] [background-size:24px_24px]" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Header */}
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-medical-600 bg-medical-50 border border-medical-100 px-4 py-2 rounded-full inline-flex items-center space-x-2">
              <Sparkles className="w-3.5 h-3.5 text-medical-500 shrink-0" />
              <span>Parcours Clinique Intuitif</span>
            </span>
            <h2 className="text-3xl sm:text-4xl font-display font-black text-gray-900 tracking-tight leading-none mt-4 mb-4">
              Votre Parcours d'Apprentissage Guidé
            </h2>
            <p className="text-sm text-gray-500 font-medium leading-relaxed">
              Suivez ce flux d'apprentissage conçu pour vous faire passer de la théorie académique à la validation clinique de terrain.
            </p>
          </div>

          {/* Dynamic Next Action Recommendation Banner */}
          <div className="max-w-4xl mx-auto mb-16">
            <div className="p-6 bg-gradient-to-r from-emerald-50 to-teal-50/50 text-slate-900 rounded-[2rem] shadow-xs border border-emerald-100 flex flex-col md:flex-row items-center justify-between gap-4 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none">
                <BowlOfHygieia className="w-32 h-32 text-emerald-600" />
              </div>
              
              <div className="flex items-center space-x-4 relative z-10">
                <div className="w-12 h-12 bg-emerald-100 border border-emerald-200 rounded-2xl flex items-center justify-center shrink-0">
                  <Activity className="w-6 h-6 text-emerald-600 animate-pulse" />
                </div>
                <div>
                  <span className="text-[9px] font-black uppercase tracking-widest text-emerald-600 block">Recommandation UX personnalisée</span>
                  <h3 className="text-sm font-bold text-slate-900">
                    {gameState.completedLessons.length === 0 ? (
                      "Commencez par consolider vos bases théoriques"
                    ) : gameState.solvedCases.length === 0 ? (
                      "Mettez en pratique vos connaissances sur un Cas Clinique"
                    ) : (
                      "Testez votre réactivité sur le Simulateur d'Ordonnances !"
                    )}
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-1 font-medium">
                    {gameState.completedLessons.length === 0 ? (
                      "Validez votre premier chapitre théorique pour accumuler vos premiers points d'XP."
                    ) : gameState.solvedCases.length === 0 ? (
                      "Vous maîtrisez la théorie ! Mesurez-vous maintenant à un scénario patient réel."
                    ) : (
                      "Lancez-vous dans le défi chronométré de validation d'ordonnance officinale."
                    )}
                  </p>
                </div>
              </div>
              
              <Link
                to={
                  gameState.completedLessons.length === 0 
                    ? "/cours" 
                    : gameState.solvedCases.length === 0 
                    ? "/cas-cliniques" 
                    : "/simulation"
                }
                className="px-6 py-3 bg-medical-950 hover:bg-medical-900 rounded-xl font-black text-xs uppercase tracking-wider text-white transition-all flex items-center space-x-2 shrink-0 shadow-md shadow-medical-950/10 active:scale-95 z-10"
              >
                <span>S'y lancer maintenant</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Timeline UX Steps */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 relative">
            
            {/* Horizontal Connection Dotted Lines for Desktop */}
            <div className="hidden md:block absolute top-12 left-[10%] right-[10%] h-0.5 border-t-2 border-dashed border-gray-200 -z-0" />

            {[
              {
                stepNum: "01",
                title: "Théorie & Mémos",
                description: "Assimilez les fiches cliniques et chapitres de pharmacologie.",
                icon: BookOpen,
                link: "/cours",
                btnLabel: "Étudier",
                isActive: true,
                isCompleted: gameState.completedLessons.length > 0,
                badgeText: `${gameState.completedLessons.length} validé${gameState.completedLessons.length > 1 ? 's' : ''}`,
                colorClass: "text-blue-600 bg-blue-50 border-blue-100",
                hoverColorClass: "hover:border-blue-300"
              },
              {
                stepNum: "02",
                title: "Médicaments",
                description: "Explorez les posologies, indications et interactions critiques.",
                icon: Pill,
                link: "/medicaments",
                btnLabel: "Rechercher",
                isActive: true,
                isCompleted: true, // Always accessible
                badgeText: "Dictionnaire actif",
                colorClass: "text-teal-600 bg-teal-50 border-teal-100",
                hoverColorClass: "hover:border-teal-300"
              },
              {
                stepNum: "03",
                title: "Cas Cliniques",
                description: "Résolvez des scénarios patients et évitez les erreurs fatales.",
                icon: GraduationCap,
                link: "/cas-cliniques",
                btnLabel: "Résoudre",
                isActive: true,
                isCompleted: gameState.solvedCases.length > 0,
                badgeText: `${gameState.solvedCases.length} résolu${gameState.solvedCases.length > 1 ? 's' : ''}`,
                colorClass: "text-purple-600 bg-purple-50 border-purple-100",
                hoverColorClass: "hover:border-purple-300"
              },
              {
                stepNum: "04",
                title: "Simulateur",
                description: "Analysez de vraies ordonnances sous pression chronométrée.",
                icon: FlaskConical,
                link: "/simulation",
                btnLabel: "Simuler",
                isActive: true,
                isCompleted: gameState.xp > 150,
                badgeText: "Mode Chrono",
                colorClass: "text-rose-600 bg-rose-50 border-rose-100",
                hoverColorClass: "hover:border-rose-300"
              },
              {
                stepNum: "05",
                title: "Honneurs & XP",
                description: "Accumulez les badges et hissez-vous au sommet du classement.",
                icon: Trophy,
                link: "/classement",
                btnLabel: "Palmarès",
                isActive: true,
                isCompleted: gameState.xp >= 100,
                badgeText: `${gameState.xp} XP`,
                colorClass: "text-amber-600 bg-amber-50 border-amber-100",
                hoverColorClass: "hover:border-amber-300"
              }
            ].map((flow, index) => {
              const FlowIcon = flow.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1, duration: 0.5 }}
                  className={`bg-white border rounded-3xl p-6 shadow-sm hover:shadow-lg transition-all flex flex-col justify-between relative z-10 group ${flow.hoverColorClass} ${
                    !flow.isActive ? 'opacity-65' : ''
                  }`}
                >
                  <div>
                    {/* Step Number Badge */}
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[10px] font-black tracking-widest text-gray-400 font-mono">ÉTAPE {flow.stepNum}</span>
                      {flow.isCompleted ? (
                        <span className="flex items-center space-x-1 text-[9px] font-black uppercase tracking-wider text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full">
                          <CheckCircle className="w-3 h-3 shrink-0" />
                          <span>Fait</span>
                        </span>
                      ) : (
                        <span className="flex items-center space-x-1 text-[9px] font-black uppercase tracking-wider text-gray-400 bg-gray-50 border border-gray-150 px-2 py-0.5 rounded-full">
                          <span>À faire</span>
                        </span>
                      )}
                    </div>

                    {/* Step Icon */}
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border mb-4 shrink-0 shadow-xs ${flow.colorClass}`}>
                      <FlowIcon className="w-5 h-5" />
                    </div>

                    {/* Step Title & Description */}
                    <h3 className="text-sm font-black text-gray-900 group-hover:text-medical-600 transition-colors mb-1">
                      {flow.title}
                    </h3>
                    <p className="text-xs text-gray-400 font-medium leading-relaxed mb-4">
                      {flow.description}
                    </p>
                  </div>

                  {/* Step Footer Link & Status text */}
                  <div className="space-y-3 pt-3 border-t border-gray-50 mt-2">
                    <div className="flex items-center justify-between text-[10px] font-bold text-gray-500">
                      <span>Statut :</span>
                      <span className="text-gray-900 font-mono">{flow.badgeText}</span>
                    </div>
                    <Link
                      to={flow.link}
                      className={`w-full py-2.5 rounded-xl text-center text-[10px] font-black uppercase tracking-wider block transition-all ${
                        flow.isActive
                          ? 'bg-medical-950 hover:bg-medical-900 text-white shadow-xs'
                          : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      }`}
                    >
                      {flow.btnLabel}
                    </Link>
                  </div>
                </motion.div>
              );
            })}

          </div>

          {/* Interactive Flow Tip Footer */}
          <div className="mt-12 text-center text-xs text-gray-400 font-semibold flex items-center justify-center space-x-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Votre progression est synchronisée automatiquement en temps réel sur votre profil académique.</span>
          </div>

        </div>
      </section>

      {/* Gamified Learning & Level Progress Hub (Google/Apple/Duolingo UX blend) */}
      <section className="bg-gray-50/50 py-24 border-y border-gray-100 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <span className="text-xs font-display font-black uppercase tracking-[0.25em] text-medical-600 bg-medical-50/80 px-4 py-2 rounded-full mb-4 inline-block">
                Cabinet de Récompenses
              </span>
              <h2 className="text-3xl sm:text-4xl font-display font-black text-gray-900 tracking-tight leading-none mb-3">
                Votre Maîtrise Pharma.
              </h2>
              <p className="text-sm text-gray-500 font-medium max-w-xl pr-6 leading-relaxed">
                Chaque module assimilé et chaque simulation moléculaire opérée renforce votre expertise et débloque de nouvelles distinctions cliniques.
              </p>
            </div>
            {/* Soft stats shortcut */}
            <div className="flex items-center space-x-6 text-sm">
              <div className="text-center md:text-right border-l md:border-l-0 md:border-r border-gray-200 pl-4 md:pl-0 md:pr-6">
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Total XP</p>
                <p className="text-xl font-black text-medical-950 font-mono">{gameState.xp}</p>
              </div>
              <div className="text-center md:text-right">
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Badges Académiques</p>
                <p className="text-xl font-black text-medical-950 font-mono">{gameState.badges.length}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Level Card - Detailed visual tracker (Duolingo Style Core) */}
            <div className="lg:col-span-4 bg-white rounded-[2.5rem] border border-gray-100 p-8 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between group">
              <div>
                <div className="flex items-center justify-between mb-6">
                  <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Progression Thérapeutique</span>
                  <Award className="w-5 h-5 text-medical-500" />
                </div>

                <div className="flex items-center space-x-6 mb-8">
                  {/* Neon level dynamic ring */}
                  <div className="w-20 h-20 bg-gradient-to-tr from-medical-600 to-teal-400 rounded-3xl flex items-center justify-center font-display font-black text-3xl text-white shadow-lg shadow-medical-600/20 group-hover:scale-105 transition-transform">
                    {gameState.level}
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-gray-900 leading-tight">
                      {gameState.level <= 2 ? "Apprenti Officine" : gameState.level <= 4 ? "Docteur Préparateur" : "Maître de l'Apothicairerie"}
                    </h3>
                    <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mt-1">Niveau d'Expertise</p>
                  </div>
                </div>

                {/* Level Progress bar */}
                <div className="space-y-3 mb-4">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-gray-400">XP Niveau {gameState.level}</span>
                    <span className="text-medical-600 font-mono">{gameState.xp % 100} / 100 XP</span>
                  </div>
                  <div className="w-full h-3.5 bg-gray-50 rounded-full overflow-hidden border border-gray-100/30 p-0.5">
                    <motion.div 
                      className="h-full bg-gradient-to-r from-medical-500 to-teal-400 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${gameState.xp % 100}%` }}
                      transition={{ duration: 1.2, ease: "easeOut" }}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-gray-100 flex items-center justify-between text-xs">
                <span className="text-gray-400 font-medium font-serif italic">Prochain rang académique :</span>
                <span className="font-bold text-gray-900">Niveau {gameState.level + 1}</span>
              </div>
            </div>

            {/* Micro Challenges & Solved Metrics (Apple UX Tactile feel) */}
            <div className="lg:col-span-4 bg-slate-50 border border-slate-200/60 rounded-[2.5rem] p-8 text-slate-900 flex flex-col justify-between shadow-xs relative overflow-hidden group">
              {/* Soft grid background */}
              <div className="absolute inset-0 opacity-[0.015] pointer-events-none bg-[radial-gradient(#000000_1px,transparent_1px)] [background-size:20px_20px]" />

              <div className="relative z-10">
                <div className="flex items-center justify-between mb-8">
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Statistiques Académiques</span>
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-white border border-slate-100 rounded-2xl shadow-xs">
                    <p className="text-[9px] text-slate-500 font-black uppercase tracking-wider mb-1">Série active</p>
                    <div className="flex items-center space-x-2">
                      <Flame className="w-5 h-5 text-orange-500 font-bold" />
                      <span className="text-lg font-black font-mono text-slate-900">{gameState.streak} j</span>
                    </div>
                  </div>
                  <div className="p-4 bg-white border border-slate-100 rounded-2xl shadow-xs">
                    <p className="text-[9px] text-slate-500 font-black uppercase tracking-wider mb-1">Cas résolus</p>
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-5 h-5 text-emerald-500" />
                      <span className="text-lg font-black font-mono text-slate-900">{gameState.solvedCases.length}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-white border border-slate-100 rounded-2xl shadow-xs">
                  <p className="text-[9px] text-slate-500 font-black uppercase tracking-wider mb-2">Modules de cours validés</p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-800">{gameState.completedLessons.length} modules</span>
                    <span className="text-xs text-medical-600 font-bold uppercase tracking-wider">Certifié HAS</span>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-4 border-t border-slate-200/60 flex items-center justify-between text-[10px] relative z-10">
                <span className="text-slate-400 font-medium font-serif italic">Cabinet d'évaluation PharmaLearn</span>
                <span className="font-mono text-emerald-600 text-xs">Sync • OK</span>
              </div>
            </div>

            {/* Badges Cabinet (Aesthetic Medals display) */}
            <div className="lg:col-span-4 bg-white rounded-[2.5rem] border border-gray-100 p-8 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 block mb-6">Cabinet de Médailles</span>
                
                <div className="space-y-4">
                  {/* Badge 1: Pioneer */}
                  <div className="flex items-center space-x-4 p-3 bg-gray-50 rounded-2xl border border-gray-100/50">
                    <div className="w-10 h-10 bg-amber-100 border border-amber-200 rounded-xl flex items-center justify-center text-lg shadow-sm">
                      🌟
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-gray-900 uppercase tracking-wide">Pionnier de l'Officine</h4>
                      <p className="text-[10px] text-gray-400 font-medium leading-none mt-1">Création de profil PharmaLearn</p>
                    </div>
                  </div>

                  {/* Badge 2: Scholar */}
                  <div className={`flex items-center space-x-4 p-3 rounded-2xl border ${
                    gameState.xp >= 100 
                      ? 'bg-blue-50/50 border-blue-100/50' 
                      : 'bg-gray-50/50 border-dashed border-gray-200 opacity-60'
                  }`}>
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg border shadow-sm ${
                      gameState.xp >= 100 ? 'bg-blue-100 border-blue-200' : 'bg-gray-100 border-gray-200 grayscale'
                    }`}>
                      🎓
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-gray-900 uppercase tracking-wide">Docteur Vélite</h4>
                      <p className="text-[10px] text-gray-400 font-medium leading-none mt-1">
                        {gameState.xp >= 100 ? 'Niveau d\'étude supérieur (>100 XP)' : 'Atteindre 100 XP d\'étude'}
                      </p>
                    </div>
                  </div>

                  {/* Badge 3: Chemist solver */}
                  <div className={`flex items-center space-x-4 p-3 rounded-2xl border ${
                    gameState.completedLessons.length >= 1 || gameState.solvedCases.length >= 1
                      ? 'bg-emerald-50/50 border-emerald-100/50' 
                      : 'bg-gray-50/50 border-dashed border-gray-200 opacity-60'
                  }`}>
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg border shadow-sm ${
                      gameState.completedLessons.length >= 1 || gameState.solvedCases.length >= 1 ? 'bg-emerald-100 border-emerald-200' : 'bg-gray-100 border-gray-200 grayscale'
                    }`}>
                      ⚗️
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-gray-900 uppercase tracking-wide">Alchimiste Expérimenté</h4>
                      <p className="text-[10px] text-gray-400 font-medium leading-none mt-1">
                        {gameState.completedLessons.length >= 1 || gameState.solvedCases.length >= 1 ? 'Module ou simulation opérée' : 'Résoudre un module ou simul.'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-gray-50 flex justify-end">
                <button 
                  onClick={() => {
                    if (window.confirm("Voulez-vous vraiment réinitialiser vos XP ?")) {
                      resetProgress();
                    }
                  }}
                  className="text-[9px] font-black uppercase tracking-widest text-gray-400 hover:text-red-500 transition-colors"
                >
                  Réinitialiser l'étude
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Philosophy Section - Light Theme */}
      <section className="bg-slate-50 border-y border-slate-200/60 py-32 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-medical-500/5 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/3" />
        
        {/* Large Decorative Bowl */}
        <div className="absolute left-[-5%] bottom-[-10%] opacity-[0.02] pointer-events-none rotate-[-15deg]">
          <BowlOfHygieia className="w-[600px] h-[600px] text-slate-900" />
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
            <div className="relative">
              <div className="absolute -top-12 -left-12 text-slate-200/70 font-display font-black text-[20vw] leading-none select-none">
                01
              </div>
              <h2 className="text-4xl md:text-6xl font-display font-black text-slate-900 leading-tight relative z-10">
                La quête de la <br />
                <span className="text-medical-600">Précision Absolue.</span>
              </h2>
            </div>
            <div>
              <p className="text-slate-600 text-xl leading-relaxed mb-10 font-serif italic">
                "Dans la science des médicaments, l'approximation est l'ennemi. Nous bâtissons une plateforme où chaque donnée est une certitude, où chaque formation forge un professionnel inébranlable."
              </p>
              <div className="flex items-center space-x-6">
                <div className="h-[1px] flex-1 bg-slate-200"></div>
                <span className="text-xs font-display font-black uppercase tracking-widest text-medical-600 shrink-0">
                  Mission PharmaLearn
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Bento Grid */}
      <section className="py-32 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
            <div className="max-w-2xl">
              <span className="text-xs font-display font-black uppercase tracking-[0.2em] text-medical-600 bg-medical-50 px-4 py-2 rounded-full mb-6 inline-block">
                L'Infrastructure
              </span>
              <h2 className="text-4xl md:text-5xl font-display font-black text-gray-900 leading-tight">
                Une technologie conçue pour <br/> l'excellence clinique.
              </h2>
            </div>
            <div className="h-[1px] flex-1 bg-gray-100 hidden md:block mx-12 mb-6"></div>
            <div className="text-right">
              <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Build v2.0</p>
              <p className="text-sm font-bold text-gray-900">Edition 2026</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            {/* The Modern Apothecary - Premium Editorial Card */}
            <div className="md:col-span-8 group">
              <div className="h-full bg-slate-50 border border-slate-200/60 rounded-[3.5rem] p-16 relative overflow-hidden shadow-xs transition-all duration-700">
                <div className="absolute inset-0 opacity-10 pointer-events-none">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,#0d9488_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
                </div>
                
                <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center h-full">
                  <div>
                    <span className="inline-block px-4 py-1.5 bg-medical-100 border border-medical-200 rounded-full text-[10px] font-black uppercase tracking-[0.3em] text-medical-800 mb-8">
                      Le Nouveau Standard
                    </span>
                    <h3 className="text-4xl md:text-5xl font-display font-black text-slate-900 mb-8 tracking-[-0.03em] leading-[0.95]">
                      L'Art de <br />
                      <span className="text-medical-600 italic font-serif font-normal lowercase">l'Apothicairerie</span> <br />
                      Moderne.
                    </h3>
                    <p className="text-slate-600 text-base leading-relaxed mb-10 font-medium">
                      Accédez à une synthèse scientifique rigoureuse, conçue par et pour les experts de la santé. La précision au service du patient.
                    </p>
                    <Link to="/cours" className="inline-flex items-center space-x-4 px-8 py-4 bg-medical-950 text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-medical-900 transition-all shadow-md shadow-medical-950/10 group/btn">
                      <span>Explorer</span>
                      <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-2 transition-transform" />
                    </Link>
                  </div>
                  
                  <div className="relative hidden lg:block">
                    <div className="aspect-square bg-slate-100 rounded-[3rem] overflow-hidden border border-slate-200 shadow-lg relative group-hover:scale-105 transition-transform duration-1000">
                      <img 
                        src="https://images.unsplash.com/photo-1576086213369-97a306d36557?auto=format&fit=crop&q=80&w=1000" 
                        alt="Apothecary Detail" 
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-tr from-slate-100 via-transparent to-transparent opacity-20" />
                    </div>
                    {/* Decorative element */}
                    <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-medical-600 rounded-3xl flex items-center justify-center shadow-lg rotate-12 group-hover:rotate-0 transition-all duration-700">
                      <BowlOfHygieia className="w-12 h-12 text-white" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Side Column Bento */}
            <div className="md:col-span-4 flex flex-col gap-8">
              <Link to="/simulation" className="flex-1 bg-emerald-50/40 rounded-[2.5rem] p-8 text-slate-900 relative overflow-hidden group border border-emerald-100 shadow-xs">
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                <div className="relative z-10 flex flex-col h-full">
                  <div className="w-12 h-12 bg-emerald-100 border border-emerald-200 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500">
                    <FlaskConical className="w-6 h-6 text-emerald-700" />
                  </div>
                  <h3 className="text-2xl font-display font-black mb-4 tracking-tight text-slate-900">Portail de <br/> Simulation <span className="text-emerald-600 font-mono tracking-tighter">4.0</span></h3>
                  <p className="text-slate-500 text-sm leading-relaxed mb-8 font-medium">
                    Expérimentez les interactions molécules en temps réel avec notre moteur chimique avancé.
                  </p>
                  <div className="mt-auto flex items-center space-x-2 text-emerald-700 text-[10px] font-black uppercase tracking-widest">
                    <span>Accéder au Lab</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
                  </div>
                </div>
                {/* Abstract pattern */}
                <div className="absolute top-[20%] right-[-20%] w-64 h-64 border border-emerald-100 rounded-full group-hover:scale-150 transition-transform duration-1000 select-none pointer-events-none" />
              </Link>

              <div className="flex-1 bg-white border border-gray-100 rounded-[2.5rem] p-8 hover:bg-gray-50 transition-colors">
                <div className="flex items-center space-x-4 mb-6">
                  <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center">
                    <Activity className="w-6 h-6 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-display font-black text-gray-900 italic font-serif">Mise à jour Live</h3>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs font-bold text-gray-400">
                    <span>EMA Protocol v4</span>
                    <span className="text-medical-600">Sync • Now</span>
                  </div>
                  <div className="w-full h-1 bg-gray-100 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-medical-500" 
                      animate={{ width: ["0%", "100%"] }}
                      transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Paid Versions & WhatsApp Subscription Section */}
      <section className="py-24 bg-slate-50 border-t border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 mb-3">
                <Crown className="w-4 h-4" />
                <span>Versions Payantes PharmaLearn</span>
                <span aria-hidden="true">·</span>
                <span>WhatsApp {WHATSAPP_NUMBER_DISPLAY}</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-display font-bold text-slate-900 tracking-tight text-balance">
                Passez à la version complète pour votre réussite clinique
              </h2>
              <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                Débloquez les cours avancés (P1 &amp; P2), le générateur de cas cliniques IA et le simulateur moléculaire. Toute demande de paiement ou d&apos;information s&apos;effectue directement sur WhatsApp au {WHATSAPP_NUMBER_DISPLAY}.
              </p>
            </div>
            <Link
              to="/abonnements"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-xs font-bold hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
            >
              <span>Comparer toutes les offres</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {SUBSCRIPTION_PLANS.map((plan) => {
              const isRecommended = Boolean(plan.recommended);
              const isCurrent = currentPlan === plan.id;
              return (
                <div
                  key={plan.id}
                  className={`rounded-2xl p-6 flex flex-col justify-between ${
                    isRecommended
                      ? 'bg-medical-950 text-white border border-medical-900 shadow-lg'
                      : 'bg-white text-slate-900 border border-slate-200'
                  }`}
                >
                  <div>
                    <div className={`text-xs font-medium mb-2 ${isRecommended ? 'text-emerald-300' : 'text-slate-500'}`}>
                      {plan.audience}
                    </div>
                    <h3 className={`text-lg font-display font-bold ${isRecommended ? 'text-white' : 'text-slate-900'}`}>
                      {plan.name}
                    </h3>
                    <div className="mt-4 mb-5 pb-4 border-b border-current/10 flex items-baseline gap-1.5">
                      <span className="text-2xl font-display font-bold tabular-nums">
                        {plan.pricing.quarterly.label}
                      </span>
                      <span className={`text-xs ${isRecommended ? 'text-slate-300' : 'text-slate-500'}`}>
                        {plan.pricing.quarterly.periodLabel}
                      </span>
                    </div>
                    <ul className="space-y-2.5 mb-6">
                      {plan.features.slice(0, 4).map((feat) => (
                        <li key={feat} className="flex items-start gap-2 text-xs leading-relaxed">
                          <Check className={`w-4 h-4 shrink-0 mt-0.5 ${isRecommended ? 'text-emerald-400' : 'text-emerald-600'}`} />
                          <span className={isRecommended ? 'text-slate-200' : 'text-slate-600'}>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {plan.id === 'free' ? (
                    <Link
                      to="/cours"
                      className="w-full py-2.5 px-4 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 text-xs font-semibold text-center hover:bg-slate-100 transition-colors whitespace-nowrap"
                    >
                      {isCurrent ? 'Version active' : 'Accès gratuit'}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openUpgradeModal(plan.id as 'student_pro' | 'excellence' | 'institution')}
                      className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-2 whitespace-nowrap ${
                        isRecommended
                          ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                          : 'bg-medical-950 hover:bg-medical-900 text-white'
                      }`}
                    >
                      <MessageCircle className="w-4 h-4 shrink-0" />
                      <span>{plan.ctaLabel}</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Auth / CTA Section - Light Elegance */}
      <section className="py-32">
        <div className="max-w-5xl mx-auto px-4">
          <div className="bg-slate-50 border border-slate-200 rounded-[4rem] text-slate-900 p-16 md:p-24 relative overflow-hidden shadow-xs">
            {/* Decoration */}
            <div className="absolute top-0 right-0 p-12 opacity-[0.03] pointer-events-none">
              <BowlOfHygieia className="w-64 h-64 rotate-12 text-slate-900" />
            </div>
            
            <div className="relative z-10 text-center">
              <h2 className="text-4xl md:text-6xl font-display font-black mb-10 leading-tight text-slate-900">
                Prêt à redéfinir votre <br/> 
                <span className="italic font-serif font-normal lowercase text-medical-600">excellence professionnelle ?</span>
              </h2>
              
              {user ? (
                <div className="flex flex-col items-center space-y-10">
                  <p className="text-xl text-slate-500 font-medium">Bon retour, expert en santé.</p>
                  <div className="bg-white p-4 rounded-3xl border border-slate-200/60 shadow-sm flex items-center space-x-6">
                    <img src={user.photoURL || ''} alt="" className="w-16 h-16 rounded-2xl ring-2 ring-medical-500/30" />
                    <div className="text-left pr-8">
                      <p className="font-bold text-lg text-slate-900">{user.displayName}</p>
                      <p className="text-xs text-medical-600 font-display font-black uppercase tracking-widest">Connecté</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap justify-center gap-6">
                    <Link to="/cours" className="px-10 py-5 bg-medical-950 text-white hover:bg-medical-900 rounded-2xl font-black text-lg transition-all shadow-md shadow-medical-950/10">
                      Continuer mon Curriculum
                    </Link>
                    <button onClick={() => signOut(auth)} className="px-10 py-5 bg-white border border-slate-200 text-slate-700 rounded-2xl font-bold text-lg hover:bg-slate-50 transition-all">
                      Déconnexion
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <p className="text-xl text-slate-500 mb-12 max-w-lg font-serif italic">
                    Accédez aux modules certifiés et rejoignez une communauté d'élite dédiée à la sécurité des patients.
                  </p>
                  <div className="w-full max-w-lg">
                    <button 
                      onClick={signInWithGoogle}
                      className="group relative w-full px-12 py-6 bg-white border border-slate-200 text-slate-800 rounded-[2rem] font-black text-2xl hover:bg-slate-50 hover:shadow-lg active:scale-[0.98] transition-all flex items-center justify-center space-x-6 shadow-md shadow-slate-100"
                    >
                      <GoogleIcon className="w-8 h-8" />
                      <span>Se connecter avec Google</span>
                      <ArrowRight className="w-6 h-6 opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-slate-400" />
                    </button>
                  </div>
                  <p className="mt-12 text-xs text-slate-400 font-display font-black uppercase tracking-[0.3em]">
                    Free Access • Professionals only • 2026
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Footer Minimalist Rail */}
      <footer className="py-12 border-t border-gray-100 bg-white">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center space-x-4">
            <BowlOfHygieia className="w-8 h-8 text-medical-600" />
            <span className="text-xs font-display font-black uppercase tracking-widest text-gray-400">
              PharmaLearn Professional © 2026
            </span>
          </div>
          <div className="flex space-x-12">
            {['Privacy', 'Ethics', 'EMA Sync', 'Status'].map((item) => (
              <a key={item} href="#" className="text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-medical-600 transition-colors">
                {item}
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
    </div>
  );
};

export default Home;
