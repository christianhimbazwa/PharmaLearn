import React, { useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CATEGORIES } from '../constants';
import { Search, Filter, BookOpen, ChevronRight, Plus, X, Lock, Crown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { useSubscription } from '../context/SubscriptionContext';
import { WHATSAPP_NUMBER_DISPLAY } from '../constants/plans';
import { getDocument, writeDocument } from '../services/firestoreService';

const Courses = () => {
  const { user } = useAuth();
  const { hasAccess, openUpgradeModal } = useSubscription();
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || '';
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedSubcategory, setSelectedSubcategory] = useState('');
  const [sortBy, setSortBy] = useState<'title' | 'newest' | 'oldest'>('title');

  const [isAddingCourse, setIsAddingCourse] = useState(false);
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [newCourseCat, setNewCourseCat] = useState(CATEGORIES[0].name);
  const [newCourseSub, setNewCourseSub] = useState(CATEGORIES[0].subcategories[0]);

  const isUser = !!user;
  const isAdmin = user?.email === 'christianhimbazwa@gmail.com';

  const subcategories = useMemo(() => {
    if (!selectedCategory) return [];
    return CATEGORIES.find(c => c.name === selectedCategory)?.subcategories || [];
  }, [selectedCategory]);

  // Curriculum courses map based on levels and subcategories
  const REALISTIC_TOPICS: Record<string, string[]> = {
    // BAC 1
    'Sciences fondamentales': [
      'Chimie inorganique générale',
      'Biologie animale et cellulaire',
      'Botanique et physiologie végétale',
      'Chimie organique fondamentale',
      'Physique générale et biophysique'
    ],
    'Sciences humaines & de la santé': [
      'Anthropologie médicale et sociologie de la santé',
      'Histoire de la pharmacie et déontologie initiatique',
      'Psychologie générale et relation thérapeutique',
      'Santé publique et épidémiologie',
      'Méthodologie d\'éducation thérapeutique',
      'Logique et philosophie des sciences'
    ],
    'Langues & Outils': [
      'Anglais scientifique médical',
      'Bases de données et outils numériques de santé',
      'Expression orale, écrite et communication',
      'Statistiques descriptives appliquées',
      'Droit et citoyenneté universitaire'
    ],

    // BAC 2
    'Anatomie & Physiologie': [
      'Anatomie humaine descriptive',
      'Physiologie cardiorespiratoire fondamentale',
      'Neurophysiologie et motricité',
      'Histologie humaine et embryologie',
      'Physiologie rénale et digestive'
    ],
    'Chimie & Biochimie': [
      'Biochimie structurale des macromolécules',
      'Chimie analytique qualitative',
      'Botanique systématique médicale',
      'Chimie organique approfondie',
      'Chimie physique et thermodynamique'
    ],
    'Pratiques & Outils': [
      'Initiation à la recherche scientifique et méthodologie',
      'Soins infirmiers et premiers secours d\'urgence',
      'Anglais technique de communication pharmaceutique',
      'Biostatistique et probabilités médicales',
      'Outils informatiques appliqués à l\'officine'
    ],

    // BAC 3
    'Sciences biologiques': [
      'Biologie moléculaire et génétique',
      'Immunologie générale et cellulaire',
      'Parasitologie et mycologie médicale',
      'Biochimie métabolique et métabolismes secondaires',
      'Microbiologie générale et virologie'
    ],
    'Chimie pharmaceutique': [
      'Chimie pharmaceutique inorganique et minérale',
      'Chimie pharmaceutique organique et synthétique',
      'Chimie analytique quantitative et dosage',
      'Formulation et relations structure-activité (SAR)',
      'Spectroscopie analytique (RMN, UV-Vis, IR)'
    ],
    'Pharmacologie & Galénique': [
      'Pharmacognosie phytochimique',
      'Pharmacologie générale et pharmacométrie',
      'Technologie galénique des formes liquides et pâteuses',
      'Phytothérapie scientifique et pharmacovigilance végétale',
      'Pharmacocinétique de base et biodisponibilité'
    ],
    'Pratiques & Mémoire': [
      'Information pharmaceutique et sources de données basées sur les preuves',
      'Pharmacopées traditionnelles comparées',
      'Anglais technique de la pharmacie d\'officine',
      'Introduction à l\'exercice d\'officine pratique',
      'Soutenance de Travail de Fin de Cycle et initiation au mémoire'
    ],

    // P 1
    'Pharmacie clinique': [
      'Assurance qualité des soins et dispensation',
      'Pharmacovigilance et gestion des risques de santé',
      'Pharmacie clinique appliquée aux pathologies courantes',
      'Pharmacoépidémiologie d\'évaluation',
      'Suivi thérapeutique pharmacologique (STP)'
    ],
    'Biologie médicale & Toxicologie': [
      'Hématologie clinique et immuno-hématologie',
      'Sémiologie médicale et physiopathologique',
      'Biochimie médicale et diagnostic d\'urgence',
      'Toxicologie analytique, légale et clinique',
      'Microbiologie médicale hospitalière'
    ],
    'Galénique & Phyto-pharmacie': [
      'Biotechnologies pharmaceutiques et vaccins',
      'Phyto-pharmacie curative et préventive',
      'Technologie galénique avancée des formes solides',
      'Chimie pharmaceutique organique approfondie',
      'Pharmacologie spéciale et ciblée'
    ],
    'Projets & Stages': [
      'Anglais technique de la recherche clinique',
      'Élaboration, évaluation et audit de projets de santé',
      'Stage d\'officine active de vacances',
      'Séminaires d\'innovation et nouvelles technologies d\'officine',
      'Méthodologie de communication scientifique'
    ],

    // P 2
    'Législation & Déontologie': [
      'Éthique et déontologie pharmaceutique d\'officine',
      'Législation et réglementation nationale du médicament',
      'Droit d\'auteur, brevets et propriété intellectuelle',
      'Réglementation internationale des dispositifs médicaux',
      'Économie réglementée de la santé publique'
    ],
    'Sciences médicales & Thérapeutique': [
      'Anthropologie pharmaceutique des soins',
      'Pharmacogénomique et médecine personnalisée',
      'Psychologie médicale et suivi de pathologies chroniques',
      'Nutrition clinique et diététique',
      'Pharmacocinétique clinique pratique',
      'Pathologie médicale 2 et thérapeutiques complexes',
      'Technologie Galénique 3 et biopharmacie'
    ],
    'Gestion & Management': [
      'Entrepreneuriat, leadership et création d\'officine',
      'Pharmacoéconomie et évaluation d\'efficience',
      'Gestion financière et management d\'officine',
      'Marketing d\'officine et merchandising éthique',
      'Comptabilité et gestion de stock d\'officine'
    ],
    'Pratiques & Stages': [
      'Anglais professionnel d\'industrie et d\'affaires',
      'Méthodologie et éthique de la recherche biomédicale',
      'Pratique officinale et délivrance complexe',
      'Mémoire de recherche de fin d\'études',
      'Stage de fin d\'études en officine de référence'
    ]
  };

  const TOPIC_IMAGES: Record<string, string> = {
    'Sciences fondamentales': 'https://images.unsplash.com/photo-1532187643603-ba119ca4109e?auto=format&fit=crop&q=80&w=2070',
    'Sciences humaines & de la santé': 'https://images.unsplash.com/photo-1576091160550-217359f4ecf8?auto=format&fit=crop&q=80&w=2070',
    'Langues & Outils': 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&q=80&w=2070',
    'Anatomie & Physiologie': 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&q=80&w=2070',
    'Chimie & Biochimie': 'https://images.unsplash.com/photo-1603126857599-f6e157fa2fe6?auto=format&fit=crop&q=80&w=2070',
    'Pratiques & Outils': 'https://images.unsplash.com/photo-1581093588401-fbb62a02f120?auto=format&fit=crop&q=80&w=2070',
    'Sciences biologiques': 'https://images.unsplash.com/photo-1583912267550-d44d4a8bc89a?auto=format&fit=crop&q=80&w=2070',
    'Chimie pharmaceutique': 'https://images.unsplash.com/photo-1579152276508-8cc4406ff379?auto=format&fit=crop&q=80&w=2070',
    'Pharmacologie & Galénique': 'https://images.unsplash.com/photo-1585435421671-0c16764dca61?auto=format&fit=crop&q=80&w=2070',
    'Pratiques & Mémoire': 'https://images.unsplash.com/photo-1505751172676-0e90582c8b99?auto=format&fit=crop&q=80&w=2070',
    'Pharmacie clinique': 'https://images.unsplash.com/photo-1516062423079-7ca13cdc7f5a?auto=format&fit=crop&q=80&w=2070',
    'Biologie médicale & Toxicologie': 'https://images.unsplash.com/photo-1559757175-5700dde675bc?auto=format&fit=crop&q=80&w=2070',
    'Galénique & Phyto-pharmacie': 'https://images.unsplash.com/photo-1512411475713-68f4410a51fc?auto=format&fit=crop&q=80&w=2070',
    'Projets & Stages': 'https://images.unsplash.com/photo-1542744094-24638eff58bb?auto=format&fit=crop&q=80&w=2070',
    'Législation & Déontologie': 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&q=80&w=2070',
    'Sciences médicales & Thérapeutique': 'https://images.unsplash.com/photo-1505751172676-0e90582c8b99?auto=format&fit=crop&q=80&w=2070',
    'Gestion & Management': 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&q=80&w=2070',
    'Pratiques & Stages': 'https://images.unsplash.com/photo-1505751172676-0e90582c8b99?auto=format&fit=crop&q=80&w=2070'
  };

  const SPECIFIC_IMAGES: Record<string, string> = {
    'Anatomie humaine': 'https://images.unsplash.com/photo-1559757175-5700dde675bc?auto=format&fit=crop&q=80&w=2071',
    'Physiologie humaine': 'https://images.unsplash.com/photo-1530026405186-ed1f139313f8?auto=format&fit=crop&q=80&w=2000',
    'Chimie inorganique': 'https://images.unsplash.com/photo-1532187643603-ba119ca4109e?auto=format&fit=crop&q=80&w=2070',
    'Chimie organique': 'https://images.unsplash.com/photo-1532187643603-ba119ca4109e?auto=format&fit=crop&q=80&w=2070',
    'Pharmacovigilance': 'https://images.unsplash.com/photo-1505751172676-0e90582c8b99?auto=format&fit=crop&q=80&w=2070',
    'Sémiologie médicale': 'https://images.unsplash.com/photo-1576091160550-217359f4ecf8?auto=format&fit=crop&q=80&w=2070',
    'Biotechnologie pharmaceutique': 'https://images.unsplash.com/photo-1576086213369-97a306d36557?auto=format&fit=crop&q=80&w=2070',
    'Toxicologie analytique et clinique': 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=2070',
    // Anatomie
    'Neuromanatomie fonctionnelle': 'https://images.unsplash.com/photo-1559757175-5700dde675bc?auto=format&fit=crop&q=80&w=2071',
    'Anatomie du système cardiorespiratoire': 'https://images.unsplash.com/photo-1530026405186-ed1f139313f8?auto=format&fit=crop&q=80&w=2000',
    'Physiologie rénale et équilibre hydrique': 'https://images.unsplash.com/photo-1530210124550-912dc1381cb8?auto=format&fit=crop&q=80&w=2070',
    
    // Pharmacologie
    'Antibiotiques de dernière génération': 'https://images.unsplash.com/photo-1585435421671-0c16764dca61?auto=format&fit=crop&q=80&w=2070',
    'Immunothérapies et anticorps monoclonaux': 'https://images.unsplash.com/photo-1576086213369-97a306dca665?auto=format&fit=crop&q=80&w=2070',
    'Nanotechnologies et vectorisation': 'https://images.unsplash.com/photo-1562240020-ce31ccb0fa7d?auto=format&fit=crop&q=80&w=2070',
    'Thérapies ciblées en oncologie': 'https://images.unsplash.com/photo-1579152276508-8cc4406ff379?auto=format&fit=crop&q=80&w=2070',
    
    // Biochimie / Biologie Moléculaire
    'Métabolisme intermédiaire et énergétique': 'https://images.unsplash.com/photo-1532187643603-ba119ca4109e?auto=format&fit=crop&q=80&w=2070',
    'Biosynthèse et régulation protéique': 'https://images.unsplash.com/photo-1532187643603-ba119ca4109e?auto=format&fit=crop&q=80&w=2070',
    'Hémostase et coagulation complexe': 'https://images.unsplash.com/photo-1579152276508-8cc4406ff379?auto=format&fit=crop&q=80&w=2070',
    'Enzymologie clinique et biomarqueurs': 'https://images.unsplash.com/photo-1576086213369-97a306dca665?auto=format&fit=crop&q=80&w=2070',
    'Cycle de Krebs et phosphorylation oxydative': 'https://images.unsplash.com/photo-1512069772995-ec65ed45afd6?auto=format&fit=crop&q=80&w=2070',
    'Biochimie du stress oxydatif': 'https://images.unsplash.com/photo-1576091160550-217359f4ecf8?auto=format&fit=crop&q=80&w=2070',
    
    // Physiologie
    'Hémodynamique cardiaque': 'https://images.unsplash.com/photo-1530026405186-ed1f139313f8?auto=format&fit=crop&q=80&w=2000',
    'Neurotransmission et synapses': 'https://images.unsplash.com/photo-1559757175-5700dde675bc?auto=format&fit=crop&q=80&w=2071',
    'Physiologie respiratoire avancée': 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&q=80&w=2070',
    'Métabolisme osseux et calcique': 'https://images.unsplash.com/photo-1532187875691-383794a370b4?auto=format&fit=crop&q=80&w=2070',

    // Galénique
    'Formes orales à libération modifiée': 'https://images.unsplash.com/photo-1585435421671-0c16764dca61?auto=format&fit=crop&q=80&w=2070',
    'Systèmes de délivrance transdermiques': 'https://images.unsplash.com/photo-1579152276508-8cc4406ff379?auto=format&fit=crop&q=80&w=2070',
    'Génie des procédés pharmaceutiques': 'https://images.unsplash.com/photo-1581093588401-fbb62a02f120?auto=format&fit=crop&q=80&w=2070',
    
    // Législation
    'Droit de la propriété intellectuelle pharmaceutique': 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&q=80&w=2070',
    'Réglementation européenne des dispositifs médicaux': 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&q=80&w=2070',
    'Déontologie et éthique du pharmacien manager': 'https://images.unsplash.com/photo-1542744094-24638eff58bb?auto=format&fit=crop&q=80&w=2070',
    
    // Pharmacognosie (Nature)
    'Plantes médicinales et principes actifs': 'https://images.unsplash.com/photo-1512411475713-68f4410a51fc?auto=format&fit=crop&q=80&w=2070',

    // Innovation
    'Conception assistée par ordinateur (Drug Design)': 'https://images.unsplash.com/photo-1581093588401-fbb62a02f120?auto=format&fit=crop&q=80&w=2070',
    'Détection de signaux par intelligence artificielle': 'https://images.unsplash.com/photo-1507146153580-69a1fe6d8aa1?auto=format&fit=crop&q=80&w=2070',
    
    // Thérapeutique
    'Hypertension Artérielle (HTA)': 'https://images.unsplash.com/photo-1530026405186-ed1f139313f8?auto=format&fit=crop&q=80&w=2000',
    'Diabétologie et Métabolisme glucidique': 'https://images.unsplash.com/photo-1512411475713-68f4410a51fc?auto=format&fit=crop&q=80&w=2070',
    'Circuit du médicament et Pharmacovigilance': 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&q=80&w=2070'
  };

  // State to hold local custom topics
  const [customTopics, setCustomTopics] = useState<{ title: string; category: string; subcategory: string; createdAt: number }[]>([]);

  React.useEffect(() => {
    const fetchCustomTopics = async () => {
      if (user) {
        try {
          const userDoc = await getDocument<{ customTopics: any[] }>('users', user.uid);
          if (userDoc && userDoc.customTopics) {
            setCustomTopics(userDoc.customTopics);
          }
        } catch (e) {
          console.error("Error fetching user topics", e);
        }
      }
    };
    fetchCustomTopics();
  }, []);

  // Generate a list of topics
  const allTopics = useMemo(() => {
    const rawTopics: { title: string; category: string; subcategory: string; createdAt: number }[] = [...customTopics];
    
    CATEGORIES.forEach((cat, catIdx) => {
      cat.subcategories.forEach((sub, subIdx) => {
        // Add realistic topics first
        if (REALISTIC_TOPICS[sub]) {
          REALISTIC_TOPICS[sub].forEach((title, titleIdx) => {
            if (!rawTopics.find(t => t.title === title)) {
              rawTopics.push({ 
                title, 
                category: cat.name, 
                subcategory: sub,
                // Sequential for realistic topics too
                createdAt: titleIdx
              });
            }
          });
        }
        
        // Real content is cleanly mapped without the need for artificial filler placeholders
      });
    });

    // Group by subcategory and assign numbers
    const sortedRaw = [...rawTopics].sort((a, b) => {
      const catA = CATEGORIES.findIndex(c => c.name === a.category);
      const catB = CATEGORIES.findIndex(c => c.name === b.category);
      if (catA !== catB) return catA - catB;

      const subA = CATEGORIES[catA].subcategories.indexOf(a.subcategory);
      const subB = CATEGORIES[catB].subcategories.indexOf(b.subcategory);
      if (subA !== subB) return subA - subB;
      
      // For topics in the same subcategory, prefer realistic ones first, then by title/original order
      const isRealisticA = REALISTIC_TOPICS[a.subcategory]?.includes(a.title) ? 0 : 1;
      const isRealisticB = REALISTIC_TOPICS[b.subcategory]?.includes(b.title) ? 0 : 1;
      
      if (isRealisticA !== isRealisticB) return isRealisticA - isRealisticB;

      // If both are modules or both are realistic, sort by createdAt ascending (Module 1, 2, 3...)
      return a.createdAt - b.createdAt;
    });

    const subcategoryCounters: Record<string, number> = {};
    
    return sortedRaw.map(topic => {
      if (!subcategoryCounters[topic.subcategory]) {
        subcategoryCounters[topic.subcategory] = 1;
      }
      const num = subcategoryCounters[topic.subcategory]++;
      
      const cleanTitle = topic.title.replace(/^\d+[\.\-\s]+/, '').replace(/^.* - Module \d+$/, (match) => {
        return match.split(' - ')[1];
      });
      
      const displayTitle = topic.title.includes(' - Module ') 
        ? `Module ${num}`
        : cleanTitle;

      return {
        ...topic,
        title: `${num}. ${displayTitle}`,
        courseNumber: num,
        cleanDisplayTitle: displayTitle,
        queryTitle: cleanTitle, // Pass clean title for AI prompting
        imageUrl: SPECIFIC_IMAGES[cleanTitle] || TOPIC_IMAGES[topic.subcategory] || 'https://images.unsplash.com/photo-1576091160550-217359f4ecf8?auto=format&fit=crop&q=80&w=2070',
        // Add a primary sort key to keep them "sans mélanger"
        hierarchyOrder: (CATEGORIES.findIndex(c => c.name === topic.category) * 1000) + 
                        (CATEGORIES.find(c => c.name === topic.category)!.subcategories.indexOf(topic.subcategory) * 100) + 
                        num
      };
    });
  }, [customTopics]);

  const handleAddCourse = async () => {
    if (!newCourseTitle) return;
    const newTopic = { title: newCourseTitle, category: newCourseCat, subcategory: newCourseSub, createdAt: Date.now() };
    const updatedTopics = [newTopic, ...customTopics];
    setCustomTopics(updatedTopics);
    
    if (user) {
      try {
        await writeDocument('users', user.uid, { customTopics: updatedTopics });
      } catch (e) {
        console.error("Error saving user topics", e);
      }
    }

    setIsAddingCourse(false);
    setNewCourseTitle('');
  };

  const filteredTopics = useMemo(() => {
    let result = (allTopics as any[]).filter(topic => {
      const matchesSearch = topic.title.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === '' || topic.category === selectedCategory;
      const matchesSubcategory = selectedSubcategory === '' || topic.subcategory === selectedSubcategory;
      return matchesSearch && matchesCategory && matchesSubcategory;
    });

    // Sort
    result.sort((a, b) => {
      if (sortBy === 'title') {
        // Force hierarchy sort even when searching/filtering if sorting by title
        return a.hierarchyOrder - b.hierarchyOrder;
      } else if (sortBy === 'newest') {
        return b.createdAt - a.createdAt;
      } else if (sortBy === 'oldest') {
        return a.createdAt - b.createdAt;
      }
      return 0;
    });

    return result;
  }, [searchTerm, selectedCategory, selectedSubcategory, sortBy, allTopics]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="relative mb-12 rounded-3xl overflow-hidden h-60 shadow-xl group">
        <img 
          src="https://images.unsplash.com/photo-1576089193241-22328af15d46?auto=format&fit=crop&q=80&w=2070" 
          alt="Apprentissage" 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-900/90 via-emerald-900/40 to-transparent flex flex-col justify-center px-6 sm:px-12">
          <BookOpen className="w-10 h-10 sm:w-12 h-12 text-emerald-400 mb-4" />
          <h1 className="text-2xl sm:text-4xl font-black text-white mb-2 leading-tight break-words">Centre de Formation <br/>Pharmaceutique 2026</h1>
          <p className="text-emerald-100 max-w-md font-medium text-sm sm:text-base">Développez vos compétences avec nos modules structurés et accrédités.</p>
        </div>
      </div>

      <div className="flex flex-col xl:flex-row xl:items-end justify-between mb-12 gap-6">
        <div className="flex-1">
          <h1 className="text-4xl font-black text-gray-900 mb-2 tracking-tight">Bibliothèque de Cours</h1>
          <p className="text-gray-500 text-lg">Explorez nos modules d'apprentissage spécialisés pour pharmaciens.</p>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 w-full xl:w-auto">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Rechercher..."
              className="pl-10 pr-4 py-2 bg-white border border-gray-100 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none w-full text-sm font-medium shadow-sm transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="relative">
            <select
              className="pl-4 pr-10 py-2 bg-white border border-gray-100 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none appearance-none w-full text-sm font-medium shadow-sm cursor-pointer hover:bg-gray-50 transition-all"
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setSelectedSubcategory(''); // Reset subcategory on category change
              }}
            >
              <option value="">Toutes les catégories</option>
              {CATEGORIES.map(cat => (
                <option key={cat.name} value={cat.name}>{cat.name}</option>
              ))}
            </select>
            <Filter className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none" />
          </div>

          <div className={`relative transition-all ${!selectedCategory ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
            <select
              className="pl-4 pr-10 py-2 bg-white border border-gray-100 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none appearance-none w-full text-sm font-medium shadow-sm cursor-pointer hover:bg-gray-50 transition-all"
              value={selectedSubcategory}
              onChange={(e) => setSelectedSubcategory(e.target.value)}
              disabled={!selectedCategory}
            >
              <option value="">Toutes les sous-catégories</option>
              {subcategories.map(sub => (
                <option key={sub} value={sub}>{sub}</option>
              ))}
            </select>
            <ChevronRight className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4 rotate-90 pointer-events-none" />
          </div>

          <div className="relative">
            <select
              className="pl-4 pr-10 py-2 bg-white border border-gray-100 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none appearance-none w-full text-sm font-medium shadow-sm cursor-pointer hover:bg-gray-50 transition-all"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
            >
              <option value="title">Trier par: Titre (A-Z)</option>
              <option value="newest">Trier par: Plus récent</option>
              <option value="oldest">Trier par: Plus ancien</option>
            </select>
            <Filter className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none" />
          </div>

          {isUser && (
            <button 
              onClick={() => setIsAddingCourse(true)}
              className="flex items-center justify-center space-x-2 px-4 py-2 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100 text-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Nouveau Cours</span>
            </button>
          )}
        </div>
      </div>

      {/* Add Course Modal */}
      <AnimatePresence>
        {isAddingCourse && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Ajouter un cours</h2>
                <button onClick={() => setIsAddingCourse(false)} className="text-gray-400 hover:text-gray-600">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Titre du cours</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="Ex: Pharmacocinétique des antibiotiques"
                    value={newCourseTitle}
                    onChange={e => setNewCourseTitle(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Catégorie</label>
                  <select 
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                    value={newCourseCat}
                    onChange={e => {
                      const cat = e.target.value as any;
                      setNewCourseCat(cat);
                      setNewCourseSub(CATEGORIES.find(c => c.name === cat)?.subcategories[0] || '');
                    }}
                  >
                    {CATEGORIES.map(cat => <option key={cat.name} value={cat.name}>{cat.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Sous-catégorie</label>
                  <select 
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                    value={newCourseSub}
                    onChange={e => setNewCourseSub(e.target.value)}
                  >
                    {CATEGORIES.find(c => c.name === newCourseCat)?.subcategories.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <button 
                  onClick={handleAddCourse}
                  className="w-full py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-colors mt-4"
                >
                  Ajouter à la bibliothèque
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="space-y-28">
        {Object.entries(
          filteredTopics.reduce((acc, topic) => {
            const cat = (topic as any).category;
            if (!acc[cat]) acc[cat] = {};
            const sub = (topic as any).subcategory;
            if (!acc[cat][sub]) acc[cat][sub] = [];
            acc[cat][sub].push(topic);
            return acc;
          }, {} as Record<string, Record<string, any[]>>)
        ).map(([category, subcategoriesMap]) => (
          <div key={category} className="space-y-16">
            <div className="relative">
              <div className="flex items-center space-x-6 mb-2">
                <h2 className="text-5xl font-display font-black text-gray-950 tracking-tighter uppercase italic">
                  {category}
                </h2>
                <div className="h-1.5 bg-emerald-600 flex-1 rounded-full shadow-sm shadow-emerald-100"></div>
                <div className="flex items-center space-x-2 bg-gray-950 text-white px-6 py-2 rounded-2xl transform -rotate-1 shadow-xl">
                  <span className="text-lg font-black font-mono">
                    {Object.values(subcategoriesMap).reduce((total, list) => total + list.length, 0)}
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-400">Modules</span>
                </div>
              </div>
              <p className="text-gray-400 font-bold text-xs uppercase tracking-[0.3em] ml-1">
                Programme de spécialisation académique 2026
              </p>
            </div>
            
            {/* Subcategories Inside Category */}
            <div className="space-y-16 pl-0 md:pl-4">
              {Object.entries(subcategoriesMap).map(([subcategory, subTopics]) => (
                <div key={subcategory} className="space-y-6">
                  {/* Beautiful Heading Frame for Subcategory */}
                  <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                    <div className="flex items-center space-x-3.5">
                      <div className="w-2.5 h-6 bg-emerald-600 rounded-full shadow-sm" />
                      <h3 className="text-xl font-bold text-gray-900 tracking-tight">
                        {subcategory}
                      </h3>
                    </div>
                    <span className="px-3 py-1 bg-emerald-50 text-emerald-800 text-[11px] font-black rounded-lg border border-emerald-100 uppercase tracking-wider">
                      {subTopics.length} MODULES
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                    {subTopics.map((topic, idx) => {
                      const requiresPro = topic.category === 'P 1' || topic.category === 'P 2';
                      const isLocked = requiresPro && !hasAccess('student_pro');

                      const cardInner = (
                        <>
                          <div className="h-52 overflow-hidden relative">
                            <img 
                              src={(topic as any).imageUrl} 
                              alt={topic.title} 
                              className={`w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 ${isLocked ? 'opacity-80' : ''}`}
                              referrerPolicy="no-referrer"
                            />
                            {/* Glassmorphism mini-pill on card photo */}
                            <div className="absolute top-5 left-5 right-5 flex items-center justify-between gap-2">
                              <span className="px-3 py-1.5 bg-gray-950/80 backdrop-blur-md text-[9px] font-extrabold uppercase tracking-widest text-emerald-300 rounded-lg shadow-lg border border-white/5">
                                {topic.subcategory}
                              </span>
                              {requiresPro && (
                                <span className="px-2.5 py-1 bg-amber-500 text-slate-950 text-[10px] font-bold rounded-lg inline-flex items-center gap-1 shadow">
                                  <Crown className="w-3 h-3" />
                                  <span>Pro</span>
                                </span>
                              )}
                            </div>
                          </div>
                          
                          <div className="p-7">
                            {/* Premium graphical visual numbering card shape */}
                            <div className="flex items-center justify-between mb-4">
                              <div className="flex items-center space-x-2">
                                <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-emerald-950 text-emerald-400 font-mono font-black text-xs shadow-md border border-emerald-800">
                                  {String((topic as any).courseNumber || idx + 1).padStart(2, '0')}
                                </span>
                                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
                                  MODULE {(topic as any).courseNumber || idx + 1}
                                </span>
                              </div>
                              <span className="text-[9px] text-gray-400 font-mono font-bold uppercase tracking-wider">Edition 2026</span>
                            </div>
                            
                            {/* Title (Uses clear title without ugly raw prepended "1.") */}
                            <h3 className="text-xl font-bold text-gray-950 mb-3 group-hover:text-emerald-600 transition-colors leading-snug">
                              {(topic as any).cleanDisplayTitle || topic.title}
                            </h3>
                            
                            <p className="text-gray-500 text-xs leading-relaxed mb-6 line-clamp-2 font-medium">
                              Approfondissez vos compétences en {(topic as any).subcategory.toLowerCase()} avec des cas réels et des questionnaires formateurs.
                            </p>
                            
                            <div className="flex items-center justify-between pt-5 border-t border-gray-50">
                              <span className="text-emerald-600 font-black text-[10px] uppercase tracking-widest group-hover:text-emerald-700 transition-colors">
                                {isLocked ? 'Débloquer (Version Pro)' : 'Commencer le cours'}
                              </span>
                              <div className="w-8 h-8 bg-gray-50 rounded-full flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-all transform group-hover:translate-x-1">
                                {isLocked ? <Lock className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                              </div>
                            </div>
                          </div>
                        </>
                      );

                      return (
                        <div key={idx}>
                          {isLocked ? (
                            <button
                              type="button"
                              onClick={() =>
                                openUpgradeModal(
                                  'student_pro',
                                  `Le module « ${(topic as any).cleanDisplayTitle || topic.title} » (${topic.category}) est inclus dans la version Étudiant Pro. Contactez le ${WHATSAPP_NUMBER_DISPLAY} sur WhatsApp pour activer votre accès.`
                                )
                              }
                              className="group block w-full text-left bg-white rounded-[2.2rem] border border-gray-100/80 hover:border-amber-400 hover:shadow-2xl hover:shadow-amber-100/50 transition-all duration-300 h-full overflow-hidden"
                            >
                              {cardInner}
                            </button>
                          ) : (
                            <Link
                              to={`/cours/${topic.title.toLowerCase().replace(/\s+/g, '-')}`}
                              state={{ topic }}
                              className="group block bg-white rounded-[2.2rem] border border-gray-100/80 hover:border-emerald-500 hover:shadow-2xl hover:shadow-emerald-200/40 transition-all duration-300 h-full overflow-hidden"
                            >
                              {cardInner}
                            </Link>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>



      {filteredTopics.length === 0 && (
        <div className="text-center py-20">
          <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Search className="text-gray-300 w-10 h-10" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">Aucun cours trouvé</h3>
          <p className="text-gray-500">Essayez de modifier vos critères de recherche ou de catégorie.</p>
        </div>
      )}
    </div>
  );
};

export default Courses;
