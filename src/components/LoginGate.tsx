import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Pill, 
  ShieldCheck, 
  Sparkles, 
  BookOpen, 
  Trophy, 
  GraduationCap, 
  ArrowRight, 
  Mail, 
  Lock, 
  User as UserIcon, 
  AlertCircle, 
  CheckCircle,
  Loader2,
  Users
} from 'lucide-react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  updateProfile 
} from 'firebase/auth';
import { auth, signInWithGoogle } from '../lib/firebase';
import { BowlOfHygieia, GoogleIcon } from './Icons';

const LoginGate = () => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const translateError = (errorInput: any) => {
    const message = typeof errorInput === 'string' ? errorInput : (errorInput?.code || errorInput?.message || '');
    const lowerMessage = message.toLowerCase();
    
    if (
      lowerMessage.includes('email-already-in-use') || 
      lowerMessage.includes('already-in-use') || 
      lowerMessage.includes('already in use') || 
      lowerMessage.includes('already exists') ||
      lowerMessage.includes('adresse email est déjà associée')
    ) {
      return "Cette adresse email est déjà associée à un compte.";
    }
    if (lowerMessage.includes('user-not-found') || lowerMessage.includes('user not found')) {
      return "Aucun utilisateur trouvé avec cette adresse email.";
    }
    if (lowerMessage.includes('wrong-password') || lowerMessage.includes('wrong password')) {
      return "Mot de passe incorrect. Veuillez réessayer.";
    }
    if (
      lowerMessage.includes('invalid-credential') || 
      lowerMessage.includes('invalid credential') || 
      lowerMessage.includes('invalid-password') || 
      lowerMessage.includes('wrong credential')
    ) {
      return "Adresse email ou mot de passe incorrect.";
    }
    if (lowerMessage.includes('weak-password') || lowerMessage.includes('weak password')) {
      return "Le mot de passe doit contenir au moins 6 caractères.";
    }
    if (lowerMessage.includes('invalid-email') || lowerMessage.includes('invalid email')) {
      return "Format de l'adresse email invalide.";
    }
    
    return "Une erreur est survenue lors de l'authentification. Veuillez réessayer.";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!email || !password) {
      setError("Veuillez remplir tous les champs obligatoires.");
      return;
    }

    if (mode === 'register' && !name.trim()) {
      setError("Veuillez saisir votre nom et prénom.");
      return;
    }

    setSubmitting(true);

    try {
      if (mode === 'login') {
        await signInWithEmailAndPassword(auth, email, password);
        setSuccess("Connexion réussie ! Redirection...");
      } else {
        try {
          const userCredential = await createUserWithEmailAndPassword(auth, email, password);
          // Set display name in profile
          await updateProfile(userCredential.user, {
            displayName: name.trim()
          });
          setSuccess("Votre compte universitaire a été créé avec succès ! Bienvenue.");
        } catch (regErr: any) {
          const errorMessage = regErr?.code || regErr?.message || '';
          const lowerMessage = errorMessage.toLowerCase();
          const isAlreadyInUse = lowerMessage.includes('email-already-in-use') || 
                                 lowerMessage.includes('already-in-use') || 
                                 lowerMessage.includes('already in use') || 
                                 lowerMessage.includes('already exists') ||
                                 lowerMessage.includes('adresse email est déjà associée');
          
          if (isAlreadyInUse) {
            // Try auto-login
            try {
              await signInWithEmailAndPassword(auth, email, password);
              setSuccess("Cette adresse e-mail est déjà associée à un compte. Connexion automatique réussie !");
            } catch (loginErr: any) {
              setMode('login');
              throw new Error("Cette adresse email est déjà associée à un compte. Veuillez vous connecter avec votre mot de passe.");
            }
          } else {
            throw regErr;
          }
        }
      }
    } catch (err: any) {
      console.error("Auth error:", err);
      setError(translateError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col justify-between relative overflow-hidden font-sans selection:bg-emerald-500/10 selection:text-emerald-900">
      
      {/* Background modern grid overlay */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#10b981_1.5px,transparent_1.5px)] [background-size:24px_24px]" />
      
      {/* Ambient gradient glows */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-[500px] h-[500px] bg-teal-500/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Header Bar */}
      <header className="relative z-10 px-6 py-6 sm:px-12 flex items-center justify-between border-b border-slate-200/60 backdrop-blur-md bg-white/40">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <BowlOfHygieia className="text-white w-6 h-6" />
          </div>
          <span className="font-display font-black text-lg tracking-wider text-slate-900">
            Pharma<span className="text-emerald-600">Learn</span>
          </span>
        </div>
        <div className="hidden sm:flex items-center space-x-2 text-[10px] font-black uppercase tracking-widest text-slate-500 border border-slate-200 bg-white px-3.5 py-1.5 rounded-full shadow-xs">
          <BowlOfHygieia className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span>Symbole de la Pharmacie &bull; Coupe d'Hygie</span>
        </div>
      </header>

      {/* Main Login Body */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-grow flex flex-col justify-center items-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center w-full">
          
          {/* Left Column: Visual pitch and branding */}
          <div className="lg:col-span-6 space-y-8 text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-4"
            >
              <div className="inline-flex items-center space-x-2 bg-emerald-50 border border-emerald-200/60 px-3 py-1.5 rounded-full text-emerald-700 text-xs font-black uppercase tracking-wider mb-2">
                <Sparkles className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
                <span>Excellence Officinale 2026</span>
              </div>
              
              <h1 className="text-4xl sm:text-6xl md:text-7xl font-display font-black tracking-tight leading-[1.05] text-slate-900">
                Débloquez votre <br />
                <span className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 bg-clip-text text-transparent italic font-serif font-normal lowercase tracking-tight">
                  expertise clinique.
                </span>
              </h1>
              
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto lg:mx-0 font-medium">
                Rejoignez le réseau d’apprentissage de pointe pour pharmaciens et étudiants. Validez vos compétences par des simulations d’ordonnances réelles et des quiz interactifs certifiés.
              </p>
            </motion.div>

            {/* Pharmacists discussing image */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="mt-6 p-5 bg-white border border-slate-200/60 rounded-3xl shadow-xs max-w-3xl mx-auto lg:mx-0 relative overflow-hidden group"
            >
              <div className="relative h-48 sm:h-56 rounded-2xl overflow-hidden mb-4">
                <img 
                  src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80" 
                  alt="Pharmaciens en discussion clinique" 
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent" />
                <span className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-xs px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider text-slate-800">
                  Discussion Officinale
                </span>
              </div>
              <div className="flex items-start space-x-3">
                <div className="p-1.5 bg-emerald-50 rounded-xl text-emerald-600 shrink-0">
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-wide">
                    Analyse Collaborative des Prescriptions
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-1 leading-relaxed font-medium">
                    Échangez, confrontez et apprenez en équipe. PharmaLearn simule les discussions d'équipe officinale pour valider des cas complexes de dispensation et développer un esprit d'analyse collégial.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right Column: Dynamic Login / Register card with tabs */}
          <div className="lg:col-span-6 flex justify-center w-full">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="w-full max-w-md bg-white border border-slate-200/80 rounded-[2.5rem] p-6 sm:p-8 shadow-xl relative overflow-hidden"
            >
              {/* Card visual elements */}
              <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none">
                <BowlOfHygieia className="w-48 h-48 text-emerald-600" />
              </div>

              <div className="text-center space-y-3 mb-6 relative z-10">
                <div className="w-16 h-16 bg-emerald-50 border border-emerald-200/60 rounded-2xl flex items-center justify-center mx-auto shadow-sm">
                  <BowlOfHygieia className="text-emerald-600 w-10 h-10" />
                </div>
                <h2 className="text-xl font-black tracking-tight text-slate-900">Portail PharmaLearn</h2>
                <p className="text-[11px] text-slate-500 leading-relaxed max-w-xs mx-auto font-semibold">
                  La Coupe d'Hygie et le Serpent &mdash; Portail National de Formation Officinale Continue.
                </p>
              </div>

              {/* Login/Register Tabs Selector */}
              <div className="grid grid-cols-2 bg-slate-100 p-1 rounded-xl border border-slate-200/60 mb-6 relative z-10">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError(null);
                    setSuccess(null);
                  }}
                  className={`py-2 text-[11px] font-black uppercase tracking-wider rounded-lg transition-all ${
                    mode === 'login'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  Connexion
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setError(null);
                    setSuccess(null);
                  }}
                  className={`py-2 text-[11px] font-black uppercase tracking-wider rounded-lg transition-all ${
                    mode === 'register'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  Créer un compte
                </button>
              </div>

              {/* Feedback Notifications */}
              {error && (
                <div className="p-3.5 bg-red-50 border border-red-200 text-red-900 rounded-xl text-xs font-semibold flex flex-col space-y-2 mb-4">
                  <div className="flex items-center space-x-2.5">
                    <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                    <span>{error}</span>
                  </div>
                  {error.includes("déjà associée") && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode('login');
                        setError(null);
                        setSuccess(null);
                      }}
                      className="text-left text-[11px] text-emerald-700 hover:text-emerald-800 font-bold underline pl-6.5 mt-1"
                    >
                      Cliquez ici pour vous connecter directement &rarr;
                    </button>
                  )}
                </div>
              )}

              {success && (
                <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl text-xs font-semibold flex items-center space-x-2.5 mb-4">
                  <CheckCircle className="w-4 h-4 shrink-0 text-emerald-600" />
                  <span>{success}</span>
                </div>
              )}

              {/* Interactive Form */}
              <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
                <AnimatePresence mode="wait">
                  {mode === 'register' && (
                    <motion.div
                      key="register-name"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-1"
                    >
                      <label className="block text-[10px] font-black uppercase text-slate-500">Nom & Prénom</label>
                      <div className="relative">
                        <input
                          required={mode === 'register'}
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Dr. Jean Dupont"
                          className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 font-semibold text-slate-800"
                        />
                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                          <UserIcon className="w-4 h-4" />
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="space-y-1">
                  <label className="block text-[10px] font-black uppercase text-slate-500">Adresse Email</label>
                  <div className="relative">
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="votre.email@universite.fr"
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 font-semibold text-slate-800"
                    />
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                      <Mail className="w-4 h-4" />
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-black uppercase text-slate-500">Mot de passe</label>
                  <div className="relative">
                    <input
                      required
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 font-semibold text-slate-800"
                    />
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                      <Lock className="w-4 h-4" />
                    </div>
                  </div>
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-md shadow-emerald-950/10 flex items-center justify-center space-x-2 relative group overflow-hidden mt-2"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                      <span>Traitement...</span>
                    </>
                  ) : (
                    <>
                      <span>{mode === 'login' ? "Se connecter" : "S'inscrire"}</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </form>

              {/* Separator */}
              <div className="relative flex py-4 items-center justify-center text-[10px] uppercase font-black tracking-widest text-slate-400 z-10">
                <div className="flex-grow border-t border-slate-100"></div>
                <span className="mx-4 shrink-0 font-bold text-slate-400">Ou continuer avec</span>
                <div className="flex-grow border-t border-slate-100"></div>
              </div>

              {/* Google Button */}
              <div className="space-y-4 relative z-10">
                <button
                  onClick={signInWithGoogle}
                  className="w-full py-3.5 bg-slate-50 text-slate-800 hover:bg-slate-100 border border-slate-200 active:scale-[0.99] rounded-xl font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center space-x-3 shadow-xs group"
                >
                  <GoogleIcon className="w-4.5 h-4.5 shrink-0" />
                  <span>S'identifier avec Google</span>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>

              <div className="mt-6 pt-5 border-t border-slate-100 text-center text-[9px] text-slate-400 leading-relaxed font-semibold">
                En vous connectant, vous acceptez les règles d'utilisation académiques de PharmaLearn. <br />
                © 2026 PharmaLearn. Tous droits réservés.
              </div>
            </motion.div>
          </div>

        </div>
      </main>

      {/* Footer minimal info */}
      <footer className="relative z-10 border-t border-slate-200/60 py-6 text-center text-[11px] text-slate-500 px-6 bg-white/40">
        Géré scientifiquement pour l'excellence officinale &bull; Validations cliniques continues
      </footer>

    </div>
  );
};

export default LoginGate;

