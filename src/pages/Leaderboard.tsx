import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getQuizScores } from '../services/firestoreService';
import { Trophy, Award, Target, Star, Search, Loader2, Sparkles, Medal, BookOpen, Clock, RefreshCw, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface QuizScore {
  id?: string;
  userId: string;
  userEmail: string;
  userName: string;
  userPhotoUrl: string;
  courseId: string;
  courseTitle: string;
  score: number;
  total: number;
  percentage: number;
  submittedAt: string;
}

interface StudentRank {
  userId: string;
  userName: string;
  userEmail: string;
  userPhotoUrl: string;
  totalScore: number;       // Sum of all correct answers
  totalPossibleScore: number; // Sum of all questions
  averagePercentage: number;  // Average accuracy
  quizzesSolvedCount: number; // Count of quizzes done
  lastSubmittedAt: string;
  achievements: string[];
}

const Leaderboard = () => {
  const { user } = useAuth();
  const [scores, setScores] = useState<QuizScore[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'points' | 'accuracy' | 'count'>('points');

  const fetchScores = async () => {
    setLoading(true);
    try {
      const data = await getQuizScores();
      if (data) {
        setScores(data as QuizScore[]);
      }
    } catch (err) {
      console.error('Error fetching leaderboard scores:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScores();
  }, []);

  // Compute aggregated student stats group by userId
  const studentRanks: StudentRank[] = React.useMemo(() => {
    const studentGroups: Record<string, QuizScore[]> = {};
    
    // Group
    scores.forEach(s => {
      if (!studentGroups[s.userId]) {
        studentGroups[s.userId] = [];
      }
      studentGroups[s.userId].push(s);
    });

    // Aggregate
    return Object.entries(studentGroups).map(([userId, userScores]) => {
      const totalScore = userScores.reduce((sum, curr) => sum + curr.score, 0);
      const totalPossibleScore = userScores.reduce((sum, curr) => sum + curr.total, 0);
      const quizzesSolvedCount = userScores.length;
      
      // Compute average percentage of accuracy
      const averagePercentage = totalPossibleScore > 0 
        ? Math.round((totalScore / totalPossibleScore) * 100) 
        : 0;

      // Find newest submission date
      const lastSubmittedAt = userScores.reduce((latest, curr) => {
        return new Date(curr.submittedAt).getTime() > new Date(latest).getTime() 
          ? curr.submittedAt 
          : latest;
      }, userScores[0]?.submittedAt || '');

      // Allocate achievements
      const achievements: string[] = [];
      if (averagePercentage >= 90 && quizzesSolvedCount >= 3) {
        achievements.push('Parfait Clinicien 🎯');
      }
      if (quizzesSolvedCount >= 5) {
        achievements.push('Major d’Officine 🎓');
      }
      if (userScores.some(s => s.score === s.total)) {
        achievements.push('Sans-faute spectaculaire ⭐');
      }

      // Metadata from first score item
      const meta = userScores[0];

      return {
        userId,
        userName: meta.userName || 'Étudiant Anonyme',
        userEmail: meta.userEmail || '',
        userPhotoUrl: meta.userPhotoUrl || '',
        totalScore,
        totalPossibleScore,
        averagePercentage,
        quizzesSolvedCount,
        lastSubmittedAt,
        achievements
      };
    });
  }, [scores]);

  // Filter and Sort ranks
  const sortedRanks = React.useMemo(() => {
    return studentRanks
      .filter(rank => {
        const query = searchQuery.toLowerCase();
        return (
          rank.userName.toLowerCase().includes(query) ||
          rank.userEmail.toLowerCase().includes(query)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'accuracy') {
          // Primary: Accuracy rate, Secondary: Total points
          if (b.averagePercentage !== a.averagePercentage) {
            return b.averagePercentage - a.averagePercentage;
          }
          return b.totalScore - a.totalScore;
        }
        if (sortBy === 'count') {
          // Primary: Finished count, Secondary: Total points
          if (b.quizzesSolvedCount !== a.quizzesSolvedCount) {
            return b.quizzesSolvedCount - a.quizzesSolvedCount;
          }
          return b.totalScore - a.totalScore;
        }
        // Default: Sort by Points (correct answers)
        if (b.totalScore !== a.totalScore) {
          return b.totalScore - a.totalScore;
        }
        return b.averagePercentage - a.averagePercentage;
      });
  }, [studentRanks, searchQuery, sortBy]);

  // Overall statistics
  const totalQuizzesPassedCount = scores.length;
  const uniqueStudentCompetitors = studentRanks.length;
  
  const averageAccuracyRate = scores.length > 0
    ? Math.round(scores.reduce((acc, curr) => acc + curr.percentage, 0) / scores.length)
    : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Hero Welcome Unit */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-medical-950 to-slate-900 text-white p-8 sm:p-12 mb-10 shadow-xl shadow-medical-950/10 border border-slate-800">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <Trophy className="w-64 h-64 -mr-16 -mt-16 text-amber-500 animate-pulse" />
        </div>
        <div className="relative z-10 max-w-2xl">
          <span className="text-[10px] sm:text-xs font-black uppercase tracking-[0.22em] text-amber-400 bg-amber-950/50 border border-amber-500/30 px-3.5 py-1.5 rounded-full inline-flex items-center space-x-1.5">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>Palmarès Académique PharmaLearn</span>
          </span>
          <h1 className="text-3xl sm:text-5xl font-display font-black tracking-tight mt-5">
            Classement Général<span className="text-amber-500">.</span>
          </h1>
          <p className="mt-4 text-slate-300 text-sm sm:text-base leading-relaxed">
            Consultez les résultats officiels des évaluations de l'officine. Résolvez les quiz interactifs liés à chaque module du catalogue pour obtenir des points, améliorer votre taux de précision clinique et grimper sur le podium de PharmaLearn !
          </p>
        </div>
      </div>

      {/* Stats Quick Cards Trio */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center text-amber-500">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase text-gray-400">Total Évaluations</p>
            <p className="text-2xl font-black text-gray-900">{totalQuizzesPassedCount}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase text-gray-400">Précision Moyenne</p>
            <p className="text-2xl font-black text-gray-900">{averageAccuracyRate}%</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-500">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase text-gray-400">Médecins Inscrits</p>
            <p className="text-2xl font-black text-gray-900">{uniqueStudentCompetitors}</p>
          </div>
        </div>
      </div>

      {/* Podium Top 3 Unit */}
      {sortedRanks.length > 0 && searchQuery === '' && (
        <div className="bg-gradient-to-b from-gray-50 to-white pt-8 pb-10 px-4 rounded-3xl border border-gray-100 shadow-xs mb-10 flex flex-col items-center">
          <h2 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-8 flex items-center space-x-2">
            <Award className="w-4 h-4 text-amber-500" />
            <span>Meneurs du Tableau d'Honneur</span>
          </h2>

          <div className="flex flex-col sm:flex-row items-end justify-center gap-6 sm:gap-12 w-full max-w-3xl">
            {/* 2nd Place */}
            {sortedRanks[1] && (
              <div className="flex flex-col items-center order-2 sm:order-1 scale-95 origin-bottom">
                <div className="relative">
                  {sortedRanks[1].userPhotoUrl ? (
                    <img 
                      src={sortedRanks[1].userPhotoUrl} 
                      alt={sortedRanks[1].userName} 
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 rounded-2xl border-4 border-slate-200 shadow-md" 
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-700 font-extrabold flex items-center justify-center border-4 border-slate-200 text-lg shadow-md">
                      {sortedRanks[1].userName.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <span className="absolute -top-3 -right-3 w-7 h-7 bg-slate-400 text-white rounded-full flex items-center justify-center text-xs font-black shadow-md border-2 border-white">
                    2
                  </span>
                </div>
                <div className="text-center mt-3">
                  <p className="font-extrabold text-sm text-gray-900 max-w-[120px] truncate" title={sortedRanks[1].userName}>
                    {sortedRanks[1].userName}
                  </p>
                  <p className="text-xs font-black text-slate-500 mt-0.5">{sortedRanks[1].totalScore} pts</p>
                  <p className="text-[10px] text-gray-400 font-mono mt-0.5">Précision : {sortedRanks[1].averagePercentage}%</p>
                </div>
              </div>
            )}

            {/* 1st Place */}
            {sortedRanks[0] && (
              <div className="flex flex-col items-center order-1 sm:order-2 scale-105 mb-4 sm:mb-0">
                <div className="relative">
                  <div className="absolute -top-7 left-1/2 -translate-x-1/2 text-amber-400 animate-bounce">
                    <Trophy className="w-6 h-6 fill-amber-400" />
                  </div>
                  {sortedRanks[0].userPhotoUrl ? (
                    <img 
                      src={sortedRanks[0].userPhotoUrl} 
                      alt={sortedRanks[0].userName} 
                      referrerPolicy="no-referrer"
                      className="w-20 h-20 rounded-2xl border-4 border-amber-400 shadow-lg" 
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-2xl bg-amber-50 text-amber-800 font-extrabold flex items-center justify-center border-4 border-amber-400 text-xl shadow-lg">
                      {sortedRanks[0].userName.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <span className="absolute -top-3 -right-3 w-8 h-8 bg-amber-400 text-white rounded-full flex items-center justify-center text-xs font-black shadow-md border-2 border-white">
                    1
                  </span>
                </div>
                <div className="text-center mt-3">
                  <p className="font-black text-base text-gray-950 max-w-[140px] truncate" title={sortedRanks[0].userName}>
                    {sortedRanks[0].userName}
                  </p>
                  <p className="text-xs font-black text-amber-600 mt-0.5 flex items-center justify-center space-x-1">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                    <span>{sortedRanks[0].totalScore} pts</span>
                  </p>
                  <p className="text-[10px] text-emerald-600 font-bold bg-emerald-50 border border-emerald-100 rounded-full px-2 py-0.5 mt-1.5 inline-block">
                    Précision : {sortedRanks[0].averagePercentage}%
                  </p>
                </div>
              </div>
            )}

            {/* 3rd Place */}
            {sortedRanks[2] && (
              <div className="flex flex-col items-center order-3 order-last scale-90 origin-bottom">
                <div className="relative">
                  {sortedRanks[2].userPhotoUrl ? (
                    <img 
                      src={sortedRanks[2].userPhotoUrl} 
                      alt={sortedRanks[2].userName} 
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 rounded-2xl border-4 border-amber-700/30 shadow-md" 
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-2xl bg-amber-700/5 text-amber-900 font-extrabold flex items-center justify-center border-4 border-amber-700/30 shadow-md">
                      {sortedRanks[2].userName.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <span className="absolute -top-3 -right-3 w-7 h-7 bg-amber-700/75 text-white rounded-full flex items-center justify-center text-xs font-black shadow-md border-2 border-white">
                    3
                  </span>
                </div>
                <div className="text-center mt-3">
                  <p className="font-extrabold text-sm text-gray-900 max-w-[110px] truncate" title={sortedRanks[2].userName}>
                    {sortedRanks[2].userName}
                  </p>
                  <p className="text-xs font-black text-amber-800 mt-0.5">{sortedRanks[2].totalScore} pts</p>
                  <p className="text-[10px] text-gray-400 font-mono mt-0.5">Précision : {sortedRanks[2].averagePercentage}%</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Filter and Control Unit */}
      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Rechercher un médecin/étudiant..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 bg-gray-50/50 font-medium"
          />
        </div>

        {/* Sort categories */}
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-[10px] font-black uppercase text-gray-400 mr-2">Trier par :</span>
          {[
            { id: 'points', label: 'Points accumulés', icon: Trophy },
            { id: 'accuracy', label: 'Taux de réussite', icon: Target },
            { id: 'count', label: 'Quiz validés', icon: BookOpen },
          ].map(opt => (
            <button
              key={opt.id}
              onClick={() => setSortBy(opt.id as any)}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all flex items-center space-x-1.5 border ${
                sortBy === opt.id 
                  ? 'bg-amber-500 text-white border-amber-500 shadow-sm shadow-amber-500/10' 
                  : 'bg-white text-gray-500 border-gray-200 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <opt.icon className="w-3.5 h-3.5" />
              <span>{opt.label}</span>
            </button>
          ))}

          <button
            onClick={fetchScores}
            title="Rafraîchir"
            className="p-2 border border-gray-200 rounded-xl hover:bg-gray-50 text-gray-500 hover:text-gray-900 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Ranking Table Card */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden mb-12">
        {loading ? (
          <div className="p-16 text-center">
            <Loader2 className="w-10 h-10 text-amber-500 animate-spin mx-auto mb-4" />
            <p className="text-sm text-gray-500 font-medium">Récupération du registre des notes d'étude...</p>
          </div>
        ) : sortedRanks.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/80">
                  <th className="p-4 pl-6 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center w-20">Rang</th>
                  <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Compte Étudiant / Médecin</th>
                  <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Quiz Complétés</th>
                  <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Précision Moyenne</th>
                  <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Total Points</th>
                  <th className="p-4 pr-6 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Succès / Distinctions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {sortedRanks.map((rank, i) => {
                  const place = i + 1;
                  const isSucceedLevel = rank.averagePercentage >= 50;

                  return (
                    <tr key={rank.userId} className={`hover:bg-gray-50/40 transition-colors ${user && user.uid === rank.userId ? 'bg-amber-500/5' : ''}`}>
                      {/* Rank Indicator */}
                      <td className="p-4 pl-6 text-center">
                        <div className="flex justify-center">
                          {place === 1 ? (
                            <Medal className="w-5 h-5 text-amber-500 fill-amber-100 shrink-0" />
                          ) : place === 2 ? (
                            <Medal className="w-5 h-5 text-slate-400 fill-slate-100 shrink-0" />
                          ) : place === 3 ? (
                            <Medal className="w-5 h-5 text-amber-700 shrink-0" />
                          ) : (
                            <span className="font-mono text-sm font-bold text-gray-400">
                              #{place}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Doctor Profile Account */}
                      <td className="p-4">
                        <div className="flex items-center space-x-3">
                          {rank.userPhotoUrl ? (
                            <img 
                              src={rank.userPhotoUrl} 
                              alt={rank.userName} 
                              referrerPolicy="no-referrer"
                              className="w-10 h-10 rounded-xl border border-gray-100 shrink-0" 
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200/50 text-slate-800 font-extrabold flex items-center justify-center shrink-0">
                              {rank.userName.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="flex items-center space-x-1.5">
                              <p className="text-sm font-bold text-gray-950 truncate max-w-[150px] sm:max-w-[200px]" title={rank.userName}>
                                {rank.userName}
                              </p>
                              {user && user.uid === rank.userId && (
                                <span className="bg-amber-100 text-amber-800 text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-md shrink-0">
                                  Moi
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-gray-400 font-medium truncate max-w-[180px] sm:max-w-[240px]">{rank.userEmail}</p>
                          </div>
                        </div>
                      </td>

                      {/* Completed Quizzes */}
                      <td className="p-4 text-center font-bold text-sm text-gray-800">
                        {rank.quizzesSolvedCount}
                      </td>

                      {/* Average Accuracy Code */}
                      <td className="p-4 text-center">
                        <div className="inline-flex flex-col items-center">
                          <span className={`text-sm font-black ${
                            rank.averagePercentage >= 85 
                              ? 'text-emerald-600' 
                              : rank.averagePercentage >= 65 
                              ? 'text-blue-600' 
                              : 'text-gray-700'
                          }`}>
                            {rank.averagePercentage}%
                          </span>
                          {/* Mini Progress Accurancy Line */}
                          <div className="w-12 h-1 bg-gray-100 rounded-full overflow-hidden mt-1 mx-auto">
                            <div 
                              className={`h-full ${
                                rank.averagePercentage >= 85 
                                  ? 'bg-emerald-500' 
                                  : rank.averagePercentage >= 65 
                                  ? 'bg-blue-500' 
                                  : 'bg-amber-500'
                              }`} 
                              style={{ width: `${rank.averagePercentage}%` }} 
                            />
                          </div>
                        </div>
                      </td>

                      {/* Total Points */}
                      <td className="p-4 text-center">
                        <div className="flex flex-col items-center">
                          <span className="text-sm font-black text-gray-900">
                            {rank.totalScore} <span className="text-xs font-normal text-gray-400">/ {rank.totalPossibleScore}</span>
                          </span>
                          <span className="text-[9px] font-mono text-gray-400 uppercase mt-0.5">points</span>
                        </div>
                      </td>

                      {/* Distinctions badges */}
                      <td className="p-4 pr-6 text-right">
                        <div className="flex flex-wrap gap-1 justify-end">
                          {rank.achievements.map((ach, idx) => (
                            <span 
                              key={idx} 
                              className="text-[9px] font-extrabold px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200/50"
                            >
                              {ach}
                            </span>
                          ))}
                          {rank.achievements.length === 0 && (
                            <span className="text-[10px] text-gray-400 italic font-medium">
                              En formation 📖
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-16 text-center text-gray-400 italic text-sm">
            Aucune note d'évaluation enregistrée pour l'instant. Soyez le premier à valider un quiz pour figurer au palmarès !
          </div>
        )}
      </div>

      {/* Guest Call to Action */}
      {!user && (
        <div className="text-center p-8 bg-amber-50/60 rounded-3xl border border-amber-100/30 max-w-xl mx-auto">
          <Star className="w-8 h-8 text-amber-500 mx-auto mb-3 animate-pulse" />
          <h3 className="text-sm font-black text-amber-900">Rejoignez la compétition académique</h3>
          <p className="mt-1.5 text-xs text-amber-800/80 leading-relaxed">
            Connectez-vous à l'aide de votre compte avec Google pour enregistrer vos points académiques et apparaître dans le classement PharmaLearn officiel.
          </p>
        </div>
      )}
    </div>
  );
};

export default Leaderboard;
