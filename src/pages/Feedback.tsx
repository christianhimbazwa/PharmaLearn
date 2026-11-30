import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { auth, signInWithGoogle } from '../lib/firebase';
import { submitFeedback, getFeedbacks, deleteFeedback } from '../services/firestoreService';
import { 
  Star, 
  MessageSquare, 
  Send, 
  CheckCircle, 
  AlertCircle, 
  Trash2, 
  Loader2, 
  User, 
  Mail, 
  Megaphone, 
  ThumbsUp, 
  Bug, 
  HelpCircle, 
  RefreshCw,
  Sparkles,
  Calendar,
  Lock,
  ArrowLeft
} from 'lucide-react';
import { Link } from 'react-router-dom';

interface FeedbackItem {
  id?: string;
  userId: string;
  userEmail: string;
  userName: string;
  userPhotoUrl: string;
  rating: number;
  category: 'bug' | 'suggestion' | 'compliment' | 'other';
  comment: string;
  submittedAt: string;
}

const CATEGORY_META = {
  bug: { label: 'Bug / Erreur', icon: Bug, color: 'text-red-600 bg-red-50 border-red-200' },
  suggestion: { label: 'Suggestion', icon: Megaphone, color: 'text-blue-600 bg-blue-50 border-blue-200' },
  compliment: { label: 'Félicitations', icon: ThumbsUp, color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
  other: { label: 'Autre', icon: HelpCircle, color: 'text-amber-600 bg-amber-50 border-amber-200' }
};

const Feedback = () => {
  const { user } = useAuth();
  const isAdmin = user && user.email === 'christianhimbazwa@gmail.com';

  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Form State
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [category, setCategory] = useState<'bug' | 'suggestion' | 'compliment' | 'other'>('suggestion');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchFeedbacks = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await getFeedbacks();
      if (data) {
        // If administrator, show all feedbacks, else show only user's feedbacks
        if (isAdmin) {
          setFeedbacks(data as FeedbackItem[]);
        } else {
          setFeedbacks((data as FeedbackItem[]).filter(f => f.userId === user.uid));
        }
      }
    } catch (err) {
      console.error('Error fetching feedbacks:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedbacks();
  }, [user]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const data = await getFeedbacks();
      if (data) {
        if (isAdmin) {
          setFeedbacks(data as FeedbackItem[]);
        } else {
          setFeedbacks((data as FeedbackItem[]).filter(f => f.userId === user?.uid));
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setRefreshing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setError('Vous devez être connecté pour soumettre un retour.');
      return;
    }
    if (!comment.trim()) {
      setError('Veuillez rédiger un commentaire ou une description.');
      return;
    }
    if (comment.length > 2000) {
      setError('Votre message ne doit pas dépasser 2000 caractères.');
      return;
    }

    setSubmitting(true);
    setError(null);
    setSuccess(null);

    const feedbackPayload = {
      userId: user.uid,
      userEmail: user.email || '',
      userName: user.displayName || user.email?.split('@')[0] || 'Étudiant anonyme',
      userPhotoUrl: user.photoURL || '',
      rating,
      category,
      comment: comment.trim()
    };

    try {
      await submitFeedback(feedbackPayload);
      setSuccess('Merci infiniment ! Votre précieux feedback a été enregistré avec succès.');
      setComment('');
      setRating(5);
      setCategory('suggestion');
      await fetchFeedbacks();
    } catch (err: any) {
      setError('Une erreur est survenue lors de l’envoi. Veuillez réessayer.');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Voulez-vous vraiment supprimer ce retour d’expérience ?')) return;

    try {
      await deleteFeedback(id);
      setFeedbacks(prev => prev.filter(f => f.id !== id));
    } catch (err) {
      console.error('Failed to delete feedback:', err);
      alert('Erreur lors de la suppression.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 min-h-screen">
      
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-medical-950 via-slate-900 to-medical-950 text-white p-8 sm:p-12 mb-10 shadow-xl border border-slate-800">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <MessageSquare className="w-64 h-64 -mr-12 -mt-12 text-medical-200" />
        </div>
        <div className="relative z-10 max-w-3xl">
          <span className="text-[10px] sm:text-xs font-black uppercase tracking-[0.25em] text-medical-400 bg-medical-950/50 border border-medical-500/30 px-3.5 py-1.5 rounded-full inline-flex items-center space-x-1.5">
            <Sparkles className="w-3.5 h-3.5 text-medical-400 shrink-0" />
            <span>Co-construction PharmaLearn</span>
          </span>
          <h1 className="text-3xl sm:text-5xl font-display font-black tracking-tight mt-5">
            Votre avis nous intéresse <span className="text-medical-400 font-serif">&</span> nous fait grandir
          </h1>
          <p className="mt-4 text-slate-300 text-sm sm:text-base leading-relaxed">
            PharmaLearn se veut l'outil idéal d'acquisition de connaissances pour les praticiens en officine. Que vous ayez rencontré un problème, ayez une idée d'amélioration ou souhaitiez nous faire un compliment, laissez votre empreinte !
          </p>
        </div>
      </div>

      {!user ? (
        /* Login requirement card */
        <div className="bg-white p-8 sm:p-12 rounded-3xl border border-gray-100 shadow-sm text-center max-w-xl mx-auto my-10">
          <div className="w-16 h-16 bg-medical-50 text-medical-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Lock className="w-8 h-8" />
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">Connexion requise</h2>
          <p className="text-gray-500 text-sm mt-3 leading-relaxed">
            Pour assurer l'authenticité des retours et associer votre progression clinique à votre compte, vous devez vous connecter avec votre compte universitaire ou professionnel Google.
          </p>
          <button
            onClick={signInWithGoogle}
            className="mt-6 w-full py-4 bg-medical-950 text-white hover:bg-medical-900 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-md shadow-medical-950/10 flex items-center justify-center space-x-2"
          >
            <span>Se connecter avec Google</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Form Block (Left / 5 cols) */}
          <div className="lg:col-span-5 bg-white rounded-3xl border border-gray-100 shadow-sm p-6 sm:p-8 h-fit">
            <div className="flex items-center space-x-2.5 mb-6">
              <div className="w-10 h-10 rounded-xl bg-medical-50 text-medical-600 flex items-center justify-center shrink-0">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-black text-gray-900 tracking-tight">Rédiger un commentaire</h2>
                <p className="text-[10px] text-gray-400 font-medium">Vos idées façonnent l'officine de demain</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              
              {/* Error Alert */}
              {error && (
                <div className="p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl text-xs font-semibold flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                  <span>{error}</span>
                </div>
              )}

              {/* Success Alert */}
              {success && (
                <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-2xl text-xs font-semibold flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 shrink-0 text-emerald-500" />
                  <span>{success}</span>
                </div>
              )}

              {/* Rating Star Selector */}
              <div>
                <label className="block text-[10px] font-black uppercase text-gray-400 mb-2">Note globale</label>
                <div className="flex items-center space-x-1.5 bg-gray-50 p-3 rounded-2xl border border-gray-100 w-fit">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(null)}
                      className="p-1 transition-transform active:scale-95 focus:outline-none"
                    >
                      <Star
                        className={`w-7 h-7 transition-colors duration-150 ${
                          star <= (hoverRating ?? rating)
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-gray-200'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-xs font-bold text-gray-500 ml-2 font-mono">
                    {rating}/5
                  </span>
                </div>
              </div>

              {/* Category selector */}
              <div>
                <label className="block text-[10px] font-black uppercase text-gray-400 mb-2">Nature du retour</label>
                <div className="grid grid-cols-2 gap-2">
                  {(Object.keys(CATEGORY_META) as Array<keyof typeof CATEGORY_META>).map((cat) => {
                    const meta = CATEGORY_META[cat];
                    const Icon = meta.icon;
                    const isSelected = category === cat;

                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategory(cat)}
                        className={`p-3 rounded-2xl border text-left transition-all flex items-center space-x-2.5 ${
                          isSelected
                            ? 'bg-medical-950 text-white border-medical-950 shadow-sm'
                            : 'bg-white text-gray-500 border-gray-150 hover:bg-gray-50 hover:text-gray-900'
                        }`}
                      >
                        <Icon className={`w-4 h-4 shrink-0 ${isSelected ? 'text-white' : 'text-gray-400'}`} />
                        <span className="text-xs font-bold leading-tight">{meta.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Comment text area */}
              <div>
                <div className="flex justify-between items-baseline mb-2">
                  <label className="block text-[10px] font-black uppercase text-gray-400">Votre message</label>
                  <span className="text-[9px] text-gray-400 font-mono font-bold">
                    {comment.length}/2000 car.
                  </span>
                </div>
                <textarea
                  required
                  rows={6}
                  maxLength={2000}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Expliquez-nous en détail ce que vous pensez de l'application, ce qui manque, ou ce que vous aimez..."
                  className="w-full p-4 border border-gray-200 rounded-2xl text-xs focus:outline-none focus:border-medical-600 focus:ring-1 focus:ring-medical-600 font-medium placeholder-gray-400 bg-gray-50/50 resize-none leading-relaxed"
                />
              </div>

              {/* User metadata verification */}
              <div className="bg-gray-50 rounded-2xl border border-gray-100 p-3.5 flex items-center space-x-3 text-[10px]">
                {user.photoURL ? (
                  <img src={user.photoURL} alt={user.displayName || ''} className="w-8 h-8 rounded-full border border-gray-200 shrink-0" referrerPolicy="no-referrer" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-medical-100 text-medical-800 flex items-center justify-center font-bold shrink-0">
                    <User className="w-4 h-4" />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="font-extrabold text-gray-900 truncate">{user.displayName || user.email?.split('@')[0]}</p>
                  <p className="text-gray-400 truncate">{user.email}</p>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 bg-medical-950 hover:bg-medical-900 text-white rounded-2xl text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center space-x-2 shadow-md shadow-medical-950/10 disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Envoi en cours...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Soumettre mon feedback</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Feedback list (Right / 7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white p-2 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between gap-4">
              <span className="text-xs font-black text-gray-900 pl-3">
                {isAdmin ? 'Tous les retours reçus' : 'Vos contributions passées'}
              </span>

              <button
                onClick={handleRefresh}
                disabled={refreshing}
                title="Actualiser les retours"
                className="p-2 border border-gray-100 rounded-xl hover:bg-gray-50 text-gray-500 hover:text-gray-900 transition-colors shrink-0 flex items-center justify-center"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              </button>
            </div>

            <div className="space-y-4">
              {loading ? (
                <div className="bg-white rounded-3xl border border-gray-100 p-16 text-center shadow-xs">
                  <Loader2 className="w-8 h-8 text-medical-600 animate-spin mx-auto mb-4" />
                  <p className="text-xs text-gray-500 font-medium">Chargement des contributions cliniques...</p>
                </div>
              ) : feedbacks.length > 0 ? (
                <AnimatePresence mode="popLayout">
                  {feedbacks.map((item, index) => {
                    const catMeta = CATEGORY_META[item.category] || CATEGORY_META.other;
                    const CatIcon = catMeta.icon;
                    const formattedDate = new Date(item.submittedAt).toLocaleDateString('fr-FR', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    });

                    return (
                      <motion.div
                        key={item.id || index}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.25, delay: index * 0.03 }}
                        className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs hover:shadow-sm transition-shadow relative"
                      >
                        {/* Header card info */}
                        <div className="flex items-start justify-between gap-4 mb-4">
                          <div className="flex items-center space-x-3 min-w-0">
                            {item.userPhotoUrl ? (
                              <img src={item.userPhotoUrl} alt="" className="w-8 h-8 rounded-full border border-gray-100 shrink-0" referrerPolicy="no-referrer" />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-medical-50 text-medical-700 flex items-center justify-center font-bold shrink-0">
                                <User className="w-4 h-4" />
                              </div>
                            )}
                            <div className="min-w-0">
                              <h4 className="text-xs font-black text-gray-900 truncate">{item.userName}</h4>
                              <p className="text-[10px] text-gray-400 truncate">{item.userEmail}</p>
                            </div>
                          </div>

                          <div className="flex items-center space-x-1 font-mono text-[10px] text-gray-400 shrink-0">
                            <Calendar className="w-3.5 h-3.5" />
                            <span>{formattedDate}</span>
                          </div>
                        </div>

                        {/* Rating and category tags */}
                        <div className="flex flex-wrap items-center gap-2 mb-3.5">
                          {/* Stars */}
                          <div className="flex items-center space-x-0.5 bg-amber-50/50 px-2 py-1 rounded-lg border border-amber-100/50">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`w-3 h-3 ${
                                  star <= item.rating
                                    ? 'text-amber-400 fill-amber-400'
                                    : 'text-gray-200'
                                }`}
                              />
                            ))}
                          </div>

                          {/* Category Badge */}
                          <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md border flex items-center space-x-1 ${catMeta.color}`}>
                            <CatIcon className="w-3 h-3" />
                            <span>{catMeta.label}</span>
                          </span>
                        </div>

                        {/* Comment Body */}
                        <p className="text-gray-600 text-xs leading-relaxed whitespace-pre-line bg-gray-50/40 p-3.5 rounded-2xl border border-gray-50">
                          {item.comment}
                        </p>

                        {/* Admin Delete Action */}
                        {isAdmin && (
                          <div className="mt-4 pt-3.5 border-t border-gray-50 flex justify-end">
                            <button
                              onClick={() => handleDelete(item.id!)}
                              className="px-3 py-1.5 text-[10px] font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200/50 rounded-xl transition-all flex items-center space-x-1"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Retirer de la liste</span>
                            </button>
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              ) : (
                <div className="bg-white p-12 rounded-3xl border border-gray-100 text-center text-gray-400 italic text-xs shadow-xs">
                  {isAdmin 
                    ? "Aucun feedback n'a encore été enregistré." 
                    : "Vous n'avez pas encore soumis de retour d'expérience."}
                </div>
              )}
            </div>
          </div>

        </div>
      )}

    </div>
  );
};

export default Feedback;
