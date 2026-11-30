import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { 
  getAcademicNotifications, 
  createAcademicNotification, 
  deleteAcademicNotification 
} from '../services/firestoreService';
import { 
  Bell, 
  BookOpen, 
  HelpCircle, 
  Award, 
  Trash2, 
  Plus, 
  CheckCircle2, 
  Clock, 
  Sparkles, 
  Calendar, 
  Send, 
  AlertCircle, 
  ChevronRight, 
  Megaphone,
  BookMarked,
  ShieldCheck,
  Mail,
  RefreshCw,
  Loader2
} from 'lucide-react';

interface AcademicNotification {
  id?: string;
  type: 'revision_reminder' | 'new_course' | 'new_quiz' | 'administrative';
  title: string;
  content: string;
  courseId?: string;
  courseTitle?: string;
  createdBy: string;
  createdAt: string;
  sendEmail: boolean;
}

const NOTIFICATION_TYPES = [
  { id: 'all', label: 'Tous', icon: Bell, color: 'text-gray-500 bg-gray-50 border-gray-200' },
  { id: 'revision_reminder', label: 'Révisions', icon: Clock, color: 'text-amber-600 bg-amber-50 border-amber-200/60' },
  { id: 'new_course', label: 'Nouveaux Cours', icon: BookOpen, color: 'text-blue-600 bg-blue-50 border-blue-200/60' },
  { id: 'new_quiz', label: 'Nouveaux Quiz', icon: HelpCircle, color: 'text-emerald-700 bg-emerald-50 border-emerald-200/60' },
  { id: 'administrative', label: 'Administration', icon: Megaphone, color: 'text-red-600 bg-red-50 border-red-200/60' }
];

const Notifications = () => {
  const { user } = useAuth();
  const isAdmin = user && user.email === 'christianhimbazwa@gmail.com';

  const [notifications, setNotifications] = useState<AcademicNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<string>('all');
  const [refreshing, setRefreshing] = useState(false);

  // Form State
  const [formType, setFormType] = useState<'revision_reminder' | 'new_course' | 'new_quiz' | 'administrative'>('revision_reminder');
  const [formTitle, setFormTitle] = useState('');
  const [formContent, setFormContent] = useState('');
  const [formCourseTitle, setFormCourseTitle] = useState('');
  const [formCourseId, setFormCourseId] = useState('');
  const [formSendEmail, setFormSendEmail] = useState(true);
  
  const [formLoading, setFormLoading] = useState(false);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const data = await getAcademicNotifications();
      setNotifications(data as AcademicNotification[]);
    } catch (err) {
      console.error('Error fetching academic notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const data = await getAcademicNotifications();
      setNotifications(data as AcademicNotification[]);
    } catch (error) {
      console.error(error);
    } finally {
      setRefreshing(false);
    }
  };

  const handleCreateNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formContent.trim()) {
      setFormError('S’il vous plaît, fournissez un titre et un contenu explicatif.');
      return;
    }

    setFormLoading(true);
    setFormSuccess(null);
    setFormError(null);

    const notificationPayload = {
      type: formType,
      title: formTitle,
      content: formContent,
      courseTitle: formCourseTitle || undefined,
      courseId: formCourseId || undefined,
      createdBy: 'christianhimbazwa@gmail.com',
      sendEmail: formSendEmail
    };

    try {
      // 1. Create document in Firestore
      await createAcademicNotification(notificationPayload);

      // 2. Trigger the real email delivery with Node Mailer API
      if (formSendEmail) {
        try {
          await fetch('/api/send-academic-notification', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(notificationPayload)
          });
        } catch (mailErr) {
          console.error('SMTP proxy alert failed but firestore saved:', mailErr);
        }
      }

      setFormSuccess('Notification académique diffusée avec succès à tous les étudiants !');
      setFormTitle('');
      setFormContent('');
      setFormCourseTitle('');
      setFormCourseId('');
      
      // Auto refresh list
      await fetchNotifications();
    } catch (err: any) {
      setFormError(err.message || 'Une erreur est survenue lors de l’envoi de la notification.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteNotification = async (id: string) => {
    if (!window.confirm('Voulez-vous vraiment retirer cette annonce ?')) return;

    try {
      await deleteAcademicNotification(id);
      setNotifications(prev => prev.filter(n => n.id !== id));
    } catch (err) {
      console.error('Failed to delete notification:', err);
      alert('Erreur lors du retrait de l’annonce.');
    }
  };

  // Filtered Notifications based on selected tab
  const filteredNotifications = notifications.filter(notif => {
    if (activeTab === 'all') return true;
    return notif.type === activeTab;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Header Board UI */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-medical-950 via-slate-900 to-medical-950 text-white p-8 sm:p-12 mb-10 shadow-xl border border-slate-800">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <Bell className="w-64 h-64 -mr-12 -mt-12 text-medical-200 animate-swing" />
        </div>
        <div className="relative z-10 max-w-3xl">
          <span className="text-[10px] sm:text-xs font-black uppercase tracking-[0.25em] text-emerald-400 bg-emerald-950/50 border border-emerald-500/30 px-3.5 py-1.5 rounded-full inline-flex items-center space-x-1.5">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>Flux de communication PharmaLearn</span>
          </span>
          <h1 className="text-3xl sm:text-5xl font-display font-black tracking-tight mt-5">
            Centre de Messages<span className="text-emerald-500 font-serif"> &</span> Alertes
          </h1>
          <p className="mt-4 text-slate-300 text-sm sm:text-base leading-relaxed">
            Restez informé en temps réel des évolutions du catalogue pharmaceutique de l'officine. Retrouvez ici les relances intelligentes de révision clinique, les cours récemment programmés, les nouveaux quiz validés et les communiqués officiels de l'administration.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Feed Column (Left / 2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Tabs Filter Bar */}
          <div className="bg-white p-2 rounded-2xl border border-gray-100 shadow-sm flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1">
              {NOTIFICATION_TYPES.map(tab => {
                const IconComp = tab.icon;
                const isSelected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-3.5 py-2 text-xs font-bold rounded-xl transition-all flex items-center space-x-2 border ${
                      isSelected 
                        ? 'bg-medical-950 text-white border-medical-950 shadow-sm' 
                        : 'bg-white text-gray-500 border-gray-100 hover:text-gray-900 hover:bg-gray-50'
                    }`}
                  >
                    <IconComp className="w-3.5 h-3.5 shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <button
              onClick={handleRefresh}
              disabled={refreshing}
              title="Rafraîchir"
              className="p-2 border border-gray-100 rounded-xl hover:bg-gray-50 text-gray-500 hover:text-gray-900 transition-colors shrink-0 flex items-center justify-center"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {/* Notifications feed list */}
          <div className="space-y-4">
            {loading ? (
              <div className="bg-white rounded-3xl border border-gray-100 p-16 text-center shadow-xs">
                <Loader2 className="w-10 h-10 text-medical-600 animate-spin mx-auto mb-4" />
                <p className="text-sm text-gray-500 font-medium">Récupération des alertes et du bulletin d'informations...</p>
              </div>
            ) : filteredNotifications.length > 0 ? (
              <AnimatePresence mode="popLayout">
                {filteredNotifications.map((notif, index) => {
                  // Determine visuals based on type
                  const typeMeta = NOTIFICATION_TYPES.find(t => t.id === notif.type) || NOTIFICATION_TYPES[0];
                  const Icon = typeMeta.icon;
                  const formattedDate = new Date(notif.createdAt).toLocaleDateString('fr-FR', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  });

                  return (
                    <motion.div
                      key={notif.id || index}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      className={`relative bg-white p-6 sm:p-8 rounded-3xl border shadow-xs transition-shadow hover:shadow-md flex flex-col md:flex-row gap-5 ${
                        notif.type === 'administrative' 
                          ? 'border-red-100 bg-red-50/10' 
                          : 'border-gray-100'
                      }`}
                    >
                      {/* Left Block Badge */}
                      <div className="flex sm:block shrink-0">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border ${typeMeta.color} shadow-sm`}>
                          <Icon className="w-5 h-5" />
                        </div>
                      </div>

                      {/* Content block */}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md border ${
                            notif.type === 'revision_reminder' ? 'text-amber-800 bg-amber-50 border-amber-200' :
                            notif.type === 'new_course' ? 'text-blue-800 bg-blue-50 border-blue-200' :
                            notif.type === 'new_quiz' ? 'text-emerald-800 bg-emerald-50 border-emerald-200' :
                            'text-red-800 bg-red-50 border-red-200'
                          }`}>
                            {typeMeta.label}
                          </span>
                          <span className="text-[10px] text-gray-400 font-medium flex items-center space-x-1 font-mono">
                            <Calendar className="w-3 h-3 text-gray-400" />
                            <span>{formattedDate}</span>
                          </span>
                        </div>

                        <h3 className="text-base sm:text-lg font-black text-gray-900 tracking-tight leading-snug">
                          {notif.title}
                        </h3>

                        <p className="mt-3 text-gray-600 text-sm leading-relaxed whitespace-pre-line">
                          {notif.content}
                        </p>

                        {/* Associated course links */}
                        {notif.courseTitle && (
                          <div className="mt-4 p-3 bg-gray-50 border border-gray-100 rounded-xl flex items-center justify-between gap-3 text-xs">
                            <div className="flex items-center space-x-2 text-gray-600 min-w-0">
                              <BookMarked className="w-4 h-4 text-medical-600 shrink-0" />
                              <span className="font-bold truncate text-gray-800">Cible : {notif.courseTitle}</span>
                            </div>
                            <Link 
                              to={notif.courseId ? `/cours/${notif.courseId}` : `/cours`}
                              className="text-medical-600 font-extrabold hover:text-medical-900 shrink-0 flex items-center space-x-1"
                            >
                              <span>Y accéder</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </Link>
                          </div>
                        )}

                        {/* Actions customized based on type */}
                        <div className="mt-5 flex items-center md:justify-start gap-3">
                          {notif.type === 'revision_reminder' && (
                            <Link 
                              to={notif.courseId ? `/cours/${notif.courseId}` : '/fiches'}
                              className="px-4 py-2 text-xs font-bold text-amber-800 bg-amber-50 rounded-xl hover:bg-amber-100 border border-amber-200/50 transition-all flex items-center space-x-1.5"
                            >
                              <span>Réviser maintenant ⏰</span>
                            </Link>
                          )}
                          {notif.type === 'new_course' && (
                            <Link 
                              to={notif.courseId ? `/cours/${notif.courseId}` : '/cours'}
                              className="px-4 py-2 text-xs font-bold text-blue-800 bg-blue-50 rounded-xl hover:bg-blue-100 border border-blue-200/50 transition-all flex items-center space-x-1.5"
                            >
                              <span>Étudier le module 📘</span>
                            </Link>
                          )}
                          {notif.type === 'new_quiz' && (
                            <Link 
                              to={notif.courseId ? `/cours/${notif.courseId}` : '/quiz'}
                              className="px-4 py-2 text-xs font-bold text-emerald-800 bg-emerald-50 rounded-xl hover:bg-emerald-100 border border-emerald-200/50 transition-all flex items-center space-x-1.5"
                            >
                              <span>Résoudre le quiz ✍️</span>
                            </Link>
                          )}

                          {/* Delete capability for admin */}
                          {isAdmin && (
                            <button
                              onClick={() => handleDeleteNotification(notif.id!)}
                              title="Retirer cette notification de la base"
                              className="p-2 text-red-400 hover:text-red-700 hover:bg-red-50 rounded-xl transition-all ml-auto"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            ) : (
              <div className="bg-white p-12 rounded-3xl border border-gray-100 text-center text-gray-400 italic text-sm shadow-xs">
                Aucune notification de cette catégorie disponible pour le moment.
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Column (Right / 1 Col) */}
        <div className="space-y-6">
          
          {/* Admin composition board */}
          {isAdmin ? (
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                <ShieldCheck className="w-32 h-32 text-medical-950" />
              </div>
              
              <div className="flex items-center space-x-2.5 mb-5">
                <div className="w-8 h-8 rounded-lg bg-medical-50 text-medical-700 flex items-center justify-center">
                  <Plus className="w-4 h-4 font-black" />
                </div>
                <div>
                  <h2 className="text-sm font-black text-gray-900">Console d'Diffusion</h2>
                  <p className="text-[10px] text-gray-400 font-medium">Réservé à christianhimbazwa@gmail.com</p>
                </div>
              </div>

              {/* Composition Form */}
              <form onSubmit={handleCreateNotification} className="space-y-4">
                
                {/* Error/Success Feedbacks */}
                {formError && (
                  <div className="p-3 bg-red-50 border border-red-100 text-red-600 rounded-xl text-xs font-semibold flex items-center space-x-2">
                    <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                    <span>{formError}</span>
                  </div>
                )}
                
                {formSuccess && (
                  <div className="p-3 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-xl text-xs font-semibold flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
                    <span>{formSuccess}</span>
                  </div>
                )}

                {/* Notification Type */}
                <div>
                  <label className="block text-[10px] font-black uppercase text-gray-400 mb-1.5">Type de diffusion</label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as any)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-medical-600 font-bold bg-gray-50"
                  >
                    <option value="revision_reminder">⏰ Rappel de révision</option>
                    <option value="new_course">📘 Nouveau cours disponible</option>
                    <option value="new_quiz">✍️ Nouveau quiz interactif</option>
                    <option value="administrative">📢 Message administratif (Important)</option>
                  </select>
                </div>

                {/* Announcement Title */}
                <div>
                  <label className="block text-[10px] font-black uppercase text-gray-400 mb-1.5">Titre de l'alerte</label>
                  <input
                    type="text"
                    required
                    placeholder="ex: Rappel d'Officine : Interactions Cardiaques"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-medical-600 font-medium placeholder-gray-400"
                  />
                </div>

                {/* Announcement description */}
                <div>
                  <label className="block text-[10px] font-black uppercase text-gray-400 mb-1.5 font-display">Contenu explicatif</label>
                  <textarea
                    required
                    rows={5}
                    placeholder="Écrivez le message de révision ou l'annonce académique..."
                    value={formContent}
                    onChange={(e) => setFormContent(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-medical-600 font-medium placeholder-gray-400 resize-none leading-relaxed"
                  />
                </div>

                {/* Related Course metadata */}
                <div className="pt-2 border-t border-gray-50 space-y-3">
                  <p className="text-[10px] font-black uppercase text-gray-400 leading-none mb-1">Ciblage (Optionnel)</p>
                  
                  <div>
                    <input
                      type="text"
                      placeholder="Identifiant du cours (ex: amiodarone)"
                      value={formCourseId}
                      onChange={(e) => setFormCourseId(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-medical-600 font-medium placeholder-gray-400"
                    />
                  </div>

                  <div>
                    <input
                      type="text"
                      placeholder="Libellé affiché (ex: Module Amiodarone)"
                      value={formCourseTitle}
                      onChange={(e) => setFormCourseTitle(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-medical-600 font-medium placeholder-gray-400"
                    />
                  </div>
                </div>

                {/* Send SMTP Email Copy */}
                <div className="pt-2 border-t border-gray-50">
                  <label className="flex items-center space-x-2.5 cursor-pointer py-1 select-none">
                    <input
                      type="checkbox"
                      checked={formSendEmail}
                      onChange={(e) => setFormSendEmail(e.target.checked)}
                      className="rounded border-gray-300 text-medical-800 focus:ring-medical-600 w-4 h-4 cursor-pointer"
                    />
                    <div>
                      <span className="text-xs font-bold text-gray-800 flex items-center space-x-1">
                        <Mail className="w-3.5 h-3.5 text-medical-600" />
                        <span>Notifier christianhimbazwa@gmail.com</span>
                      </span>
                      <p className="text-[9px] text-gray-400 leading-tight mt-0.5">Envoie une copie HTML formatée par SMTP en direct.</p>
                    </div>
                  </label>
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={formLoading}
                  className="w-full py-3 bg-medical-950 text-white rounded-xl text-xs font-black transition-all hover:bg-medical-900 active:scale-[0.98] flex items-center justify-center space-x-2 shadow-md shadow-medical-950/10 disabled:opacity-50"
                >
                  {formLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Traitement et envoi...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Diffuser l'Annonce Académique</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          ) : (
            <div className="bg-gradient-to-br from-gray-50 to-white rounded-3xl border border-gray-100 shadow-sm p-6">
              <h2 className="text-xs font-black uppercase text-gray-400 tracking-wider mb-4 flex items-center space-x-1.5">
                <Award className="w-4 h-4 text-emerald-500" />
                <span>Mentions académiques</span>
              </h2>
              <p className="text-xs text-gray-600 leading-relaxed">
                Les <strong className="text-gray-950">rappels de révision</strong> et <strong className="text-gray-950">messages administratifs</strong> sont configurés directement par l'équipe pédagogique PharmaLearn pour encadrer au mieux l'acquisition de compétences de l'étudiant clinicien en officine.
              </p>
              
              <div className="mt-4 p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100/50 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-extrabold text-emerald-950">Engagement Actif</h4>
                  <p className="text-[10px] text-emerald-800/90 leading-relaxed mt-0.5">
                    L'ouverture régulière des leçons et des quiz déclenche des jalons de notation qui favorisent votre score total dans la section Classement général.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Quick Stats overview of notifications */}
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 text-xs text-gray-600 space-y-3.5">
            <h3 className="font-black text-gray-900 leading-none">Répartition Clinique</h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span>⏰ Rappels de révision :</span>
                <span className="font-mono font-bold text-gray-900">
                  {notifications.filter(n => n.type === 'revision_reminder').length}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>📘 Nouveaux cours :</span>
                <span className="font-mono font-bold text-gray-900">
                  {notifications.filter(n => n.type === 'new_course').length}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>✍️ Nouveaux quiz formulés :</span>
                <span className="font-mono font-bold text-gray-900">
                  {notifications.filter(n => n.type === 'new_quiz').length}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>📢 Directives administratives :</span>
                <span className="font-mono font-bold text-gray-900">
                  {notifications.filter(n => n.type === 'administrative').length}
                </span>
              </div>
            </div>
          </div>
          
        </div>

      </div>

    </div>
  );
};

export default Notifications;
