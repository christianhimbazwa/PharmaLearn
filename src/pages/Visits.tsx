import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCourseVisits } from '../services/firestoreService';
import { Users, BookOpen, Clock, Search, Sparkles, TrendingUp, Loader2, Award, ExternalLink } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface CourseVisit {
  id?: string;
  userId: string;
  userEmail: string;
  userName: string;
  userPhotoUrl: string;
  courseId: string;
  courseTitle: string;
  visitedAt: string;
}

const Visits = () => {
  const { user, loading: authLoading } = useAuth();
  const [visits, setVisits] = useState<CourseVisit[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'mine'>('all');

  useEffect(() => {
    if (authLoading) return;
    if (!user || user.email !== 'christianhimbazwa@gmail.com') {
      setLoading(false);
      return;
    }

    const fetchAllVisits = async () => {
      setLoading(true);
      try {
        const data = await getCourseVisits();
        if (data) {
          setVisits(data as CourseVisit[]);
        }
      } catch (err) {
        console.error("Error fetching global visits:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAllVisits();
  }, [user, authLoading]);

  if (authLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <Loader2 className="w-10 h-10 text-emerald-600 animate-spin mx-auto mb-4" />
        <p className="text-sm text-gray-500 font-medium">Vérification des accès d'études...</p>
      </div>
    );
  }

  const isAuthorized = user && user.email === 'christianhimbazwa@gmail.com';

  if (!isAuthorized) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="w-16 h-16 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-red-100/50 shadow-sm">
          <Users className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-black text-gray-900 tracking-tight">Espace Réservé</h2>
        <p className="mt-2 text-gray-500 max-w-sm mx-auto text-xs leading-relaxed">
          Cette rubrique de suivi des visites est à accès réglementé et confidentiel. Seul l'administrateur principal de PharmaLearn est habilité à consulter cet historique.
        </p>
        <div className="mt-8">
          <Link
            to="/cours"
            className="inline-flex items-center space-x-2 bg-medical-950 hover:bg-medical-900 text-white font-black text-xs px-6 py-3 rounded-xl transition-all shadow-md shadow-medical-950/15"
          >
            <span>Retourner au Catalogue des Cours</span>
          </Link>
        </div>
      </div>
    );
  }

  const filteredVisits = visits.filter(v => {
    const matchesSearch = 
      v.userName.toLowerCase().includes(searchQuery.toLowerCase()) || 
      v.courseTitle.toLowerCase().includes(searchQuery.toLowerCase()) || 
      v.userEmail.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (filterType === 'mine') {
      return matchesSearch && user && v.userId === user.uid;
    }
    return matchesSearch;
  });

  // Calculate high-quality learning stats
  const totalVisits = visits.length;
  
  const uniqueStudents = Array.from(new Set(visits.map(v => v.userId))).length;
  
  const uniqueCourses = Array.from(new Set(visits.map(v => v.courseId))).length;

  const getMostVisitedCourse = () => {
    if (visits.length === 0) return "Aucun";
    const counts: Record<string, { title: string, count: number }> = {};
    visits.forEach(v => {
      if (!counts[v.courseId]) {
        counts[v.courseId] = { title: v.courseTitle, count: 0 };
      }
      counts[v.courseId].count += 1;
    });
    const sorted = Object.values(counts).sort((a, b) => b.count - a.count);
    return sorted[0]?.title || "Aucun";
  };

  const getMostActiveStudent = () => {
    if (visits.length === 0) return "Aucun";
    const counts: Record<string, { name: string, count: number }> = {};
    visits.forEach(v => {
      if (!counts[v.userId]) {
        counts[v.userId] = { name: v.userName, count: 0 };
      }
      counts[v.userId].count += 1;
    });
    const sorted = Object.values(counts).sort((a, b) => b.count - a.count);
    return sorted[0]?.name || "Aucun";
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-medical-950 to-emerald-900 text-white p-8 sm:p-12 mb-10 shadow-xl shadow-medical-950/10">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <Users className="w-56 h-56 -mr-16 -mt-16" />
        </div>
        <div className="relative z-10 max-w-2xl">
          <span className="text-[10px] sm:text-xs font-black uppercase tracking-[0.2em] text-emerald-300 bg-emerald-950/50 border border-emerald-500/30 px-3 py-1 rounded-full">
            Suivi des apprentissages en temps réel
          </span>
          <h1 className="text-3xl sm:text-5xl font-display font-black tracking-tight mt-4">
            Tableau des Visiteurs<span className="text-emerald-400">.</span>
          </h1>
          <p className="mt-4 text-emerald-100/85 text-sm sm:text-base leading-relaxed">
            Découvrez qui d'autre explore le curriculum académique de PharmaLearn. Suivez les modules les plus populaires et connectez votre compte pour enregistrer votre propre progression en direct.
          </p>
        </div>
      </div>

      {/* Analysis Metrics Bento Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 bg-medical-50 rounded-xl flex items-center justify-center text-medical-600">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase text-gray-400">Étudiants Actifs</p>
            <p className="text-2xl font-black text-gray-900">{uniqueStudents}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase text-gray-400">Modules Explorés</p>
            <p className="text-2xl font-black text-gray-900">{uniqueCourses}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center text-orange-600">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-black uppercase text-gray-400">Cours le Plus Visité</p>
            <p className="text-sm font-black text-gray-950 truncate" title={getMostVisitedCourse()}>
              {getMostVisitedCourse()}
            </p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center text-amber-500">
            <Award className="w-6 h-6" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-black uppercase text-gray-400">Étudiant Leader</p>
            <p className="text-sm font-black text-gray-950 truncate" title={getMostActiveStudent()}>
              {getMostActiveStudent()}
            </p>
          </div>
        </div>
      </div>

      {/* Control Filters */}
      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Rechercher par étudiant ou nom de cours..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-medical-500 bg-gray-50/50"
          />
        </div>

        {/* Category filtering toggle if logged-in */}
        {user && (
          <div className="flex bg-gray-100 p-1 rounded-xl self-start sm:self-auto">
            <button
              onClick={() => setFilterType('all')}
              className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${
                filterType === 'all' 
                  ? 'bg-white text-gray-900 shadow-xs' 
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              Tous les visiteurs
            </button>
            <button
              onClick={() => setFilterType('mine')}
              className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${
                filterType === 'mine' 
                  ? 'bg-white text-gray-900 shadow-xs' 
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              Mes visites
            </button>
          </div>
        )}
      </div>

      {/* Visitors Database Table */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden mb-12">
        {loading ? (
          <div className="p-16 text-center">
            <Loader2 className="w-10 h-10 text-emerald-600 animate-spin mx-auto mb-4" />
            <p className="text-sm text-gray-500 font-medium">Récupération des données d'études en cours...</p>
          </div>
        ) : filteredVisits.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/80">
                  <th className="p-4 pl-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Compte Utilisateur</th>
                  <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Contenu Académique Visité</th>
                  <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Dernier Passage</th>
                  <th className="p-4 pr-6 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredVisits.map((v, i) => (
                  <tr key={v.id || i} className="hover:bg-gray-50/40 transition-colors">
                    {/* User */}
                    <td className="p-4 pl-6">
                      <div className="flex items-center space-x-3">
                        {v.userPhotoUrl ? (
                          <img 
                            src={v.userPhotoUrl} 
                            alt={v.userName} 
                            referrerPolicy="no-referrer" 
                            className="w-10 h-10 rounded-xl border border-gray-100" 
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-xl bg-medical-50 border border-medical-100/50 text-medical-800 font-black flex items-center justify-center">
                            {v.userName.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-gray-950">{v.userName}</p>
                          <p className="text-xs text-gray-400 truncate max-w-[200px]">{v.userEmail}</p>
                        </div>
                      </div>
                    </td>

                    {/* Visited Course */}
                    <td className="p-4">
                      <div className="flex items-start space-x-2">
                        <BookOpen className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                        <div className="min-w-0">
                          <span className="text-xs font-bold text-gray-800 break-words line-clamp-2 block" title={v.courseTitle}>
                            {v.courseTitle}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Timestamp */}
                    <td className="p-4 text-gray-600">
                      <div className="flex items-center space-x-1.5 text-xs font-medium">
                        <Clock className="w-3.5 h-3.5 text-gray-400" />
                        <span>
                          {new Date(v.visitedAt).toLocaleDateString('fr-FR', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          })}
                        </span>
                        <span className="text-gray-300">•</span>
                        <span className="font-mono text-gray-400">
                          {new Date(v.visitedAt).toLocaleTimeString('fr-FR', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                    </td>

                    {/* Action to Visit */}
                    <td className="p-4 pr-6 text-right">
                      <Link
                        to={`/cours/${v.courseId}`}
                        state={{ topic: { title: v.courseTitle, queryTitle: v.courseTitle, category: 'BAC 1', subcategory: 'Général' } }}
                        className="inline-flex items-center space-x-1 text-xs font-bold text-emerald-600 hover:text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg px-2.5 py-1.5 transition-all"
                      >
                        <span>Étudier</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-16 text-center text-gray-400 italic text-sm">
            Aucun historique de visite correspondant.
          </div>
        )}
      </div>
    </div>
  );
};

export default Visits;
