import React, { useEffect, useState } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { generateCourseContent } from '../services/geminiService';
import { Course } from '../types';
import { Loader2, ChevronLeft, CheckCircle2, XCircle, Info, BookOpen, HelpCircle, ListChecks, Users } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useGame } from '../context/GameContext';
import { useAuth } from '../context/AuthContext';
import { logCourseVisit, getCourseVisits, submitQuizScore } from '../services/firestoreService';

const CourseDetail = () => {
  const { id } = useParams();
  const location = useLocation();
  const { addXP, completeLesson } = useGame();
  const { user } = useAuth();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [visitors, setVisitors] = useState<any[]>([]);
  
  const [quizStarted, setQuizStarted] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60); // 1 minute per question
  const [userAnswers, setUserAnswers] = useState<{questionIdx: number, answerIdx: number | null, isCorrect: boolean}[]>([]);

  // Award XP on Quiz finish
  useEffect(() => {
    if (showResult && course) {
      completeLesson(course.id || course.title);
      const totalQuestions = course.quiz?.length || 0;
      if (score === totalQuestions && totalQuestions > 0) {
        addXP(30, "Sans-faute spectaculaire ! (+30 XP) 🏆");
      } else if (score >= totalQuestions / 2) {
        addXP(15, "Score de passage atteint ! (+15 XP) ⭐");
      }

      // Persist quiz score in Firestore for rankings
      if (user) {
        const targetCourseId = course.id || id || 'course-unknown';
        submitQuizScore(
          user.uid,
          user.email || '',
          user.displayName || '',
          user.photoURL || '',
          targetCourseId,
          course.title,
          score,
          totalQuestions
        );
      }
    }
  }, [showResult, course, score, user, id]);

  // Timer logic
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (quizStarted && !showResult && selectedAnswer === null && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && selectedAnswer === null) {
      handleAnswer(-1); // Mark as incorrect if time runs out
    }
    return () => clearInterval(timer);
  }, [quizStarted, showResult, selectedAnswer, timeLeft]);

  useEffect(() => {
    const fetchContent = async () => {
      setLoading(true);
      try {
        const topic = location.state?.topic;
        if (topic) {
          const content = await generateCourseContent(topic.queryTitle || topic.title, topic.category, topic.subcategory);
          setCourse(content);
        } else {
          // Fallback if no state (e.g. direct link)
          const title = id?.replace(/-/g, ' ') || 'Cours';
          const content = await generateCourseContent(title, 'BAC 1', 'Général');
          setCourse(content);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Impossible de charger le contenu du cours. Veuillez réessayer.");
      } finally {
        setLoading(false);
      }
    };

    fetchContent();
  }, [id, location.state]);

  useEffect(() => {
    const handleLoggingAndFetching = async () => {
      if (!course) return;
      const targetCourseId = course.id || id || 'course-unknown';
      
      if (user) {
        await logCourseVisit(
          user.uid,
          user.email || '',
          user.displayName || '',
          user.photoURL || '',
          targetCourseId,
          course.title
        );
      }
      
      const data = await getCourseVisits(targetCourseId);
      if (data) {
        setVisitors(data);
      }
    };
    
    handleLoggingAndFetching();
  }, [course, user, id]);

  const handleAnswer = (idx: number) => {
    if (selectedAnswer !== null) return;
    setSelectedAnswer(idx);
    const isCorrect = idx === course?.quiz[currentQuestion].correctAnswer;
    if (isCorrect) {
      setScore(prev => prev + 1);
    }
    setUserAnswers(prev => [...prev, {
      questionIdx: currentQuestion,
      answerIdx: idx === -1 ? null : idx,
      isCorrect
    }]);
  };

  const nextQuestion = () => {
    if (currentQuestion + 1 < (course?.quiz.length || 0)) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer(null);
      setTimeLeft(60); // Reset timer to 60s
    } else {
      setShowResult(true);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <Loader2 className="w-12 h-12 text-emerald-600 animate-spin mb-4" />
        <p className="text-gray-500 font-medium">Génération du cours par l'IA...</p>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <XCircle className="w-16 h-16 text-red-500 mx-auto mb-6" />
        <h2 className="text-2xl font-bold text-gray-900 mb-4">{error}</h2>
        <Link to="/cours" className="text-emerald-600 font-semibold hover:underline">Retourner aux cours</Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Link to="/cours" className="inline-flex items-center text-gray-500 hover:text-emerald-600 mb-8 transition-colors">
        <ChevronLeft className="w-5 h-5 mr-1" />
        Retour aux cours
      </Link>

      <div className="space-y-12">
        {/* Header */}
        <header>
          <div className="flex items-center space-x-2 text-emerald-600 font-semibold text-sm mb-4">
            <span>{course.category}</span>
            <span>•</span>
            <span>{course.subcategory}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-gray-900 tracking-tight mb-6 break-words">{course.title}</h1>
          
          <div className="mb-10 text-lg sm:text-xl text-gray-600 leading-relaxed italic border-l-4 border-emerald-500 pl-4 sm:pl-6 bg-emerald-50/20 py-4 rounded-r-2xl">
            {course.preamble}
          </div>

          <div className="p-6 bg-emerald-50 rounded-2xl border border-emerald-100">
            <h3 className="text-emerald-800 font-bold mb-2 flex items-center">
              <Info className="w-5 h-5 mr-2" />
              Définition
            </h3>
            <p className="text-emerald-900 leading-relaxed">
              {typeof course.definition === 'string' ? course.definition : JSON.stringify(course.definition)}
            </p>
          </div>

          {/* Visitors Panel (Only visible to the principal Administrator) */}
          {user && user.email === 'christianhimbazwa@gmail.com' && (
            <div className="mt-8 bg-gray-50/80 p-6 rounded-2xl border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-gray-900 font-bold text-sm tracking-tight uppercase flex items-center space-x-2">
                  <Users className="w-4 h-4 text-emerald-600" />
                  <span>Étudiants ayant exploré ce module</span>
                </h3>
                <span className="text-[10px] uppercase tracking-wider font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-md">
                  {visitors.length} {visitors.length > 1 ? 'visiteurs' : 'visiteur'}
                </span>
              </div>
              
              {visitors.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {visitors.map((v, i) => (
                    <div key={i} className="flex items-center space-x-2.5 p-2 bg-white rounded-xl border border-gray-100/60 shadow-xs hover:border-emerald-100 hover:bg-emerald-50/10 transition-all duration-250">
                      {v.userPhotoUrl ? (
                        <img src={v.userPhotoUrl} alt={v.userName} referrerPolicy="no-referrer" className="w-7 h-7 rounded-lg border border-gray-100" />
                      ) : (
                        <div className="w-7 h-7 rounded-lg bg-emerald-50/80 text-emerald-800 text-[10px] font-black flex items-center justify-center border border-emerald-100/50">
                          {v.userName ? v.userName.slice(0, 2).toUpperCase() : '?'}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-gray-800 truncate" title={v.userName}>{v.userName}</p>
                        <p className="text-[9px] text-gray-400 font-mono">
                          {new Date(v.visitedAt).toLocaleDateString('fr-FR', {
                            day: 'numeric',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4 bg-white rounded-xl border border-gray-100/50 text-gray-400 text-xs italic">
                  Aucun étudiant enregistré.
                </div>
              )}
            </div>
          )}
        </header>

        {/* Content */}
        <section className="prose prose-emerald max-w-none">
          <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
            <BookOpen className="w-6 h-6 mr-3 text-emerald-600" />
            Explication détaillée
          </h2>
          <div className="text-gray-700 leading-relaxed space-y-4 whitespace-pre-wrap">
            {typeof course.explanation === 'string' ? course.explanation : JSON.stringify(course.explanation)}
          </div>
        </section>

        {/* Examples */}
        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
            <ListChecks className="w-6 h-6 mr-3 text-emerald-600" />
            Exemples pratiques
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {course.examples?.map((ex, idx) => (
              <div key={idx} className="p-4 bg-gray-50 rounded-xl border border-gray-100 text-gray-700">
                {typeof ex === 'string' ? ex : (ex as any).title || (ex as any).description || JSON.stringify(ex)}
              </div>
            ))}
          </div>
        </section>

        {/* Summary */}
        <section className="p-8 bg-gray-900 text-white rounded-3xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <CheckCircle2 className="w-24 h-24" />
          </div>
          <h2 className="text-xl font-bold mb-4">Résumé pour révision rapide</h2>
          <p className="text-gray-300 leading-relaxed">
            {typeof course.summary === 'string' ? course.summary : JSON.stringify(course.summary)}
          </p>
        </section>

        {/* Quiz Section */}
        <section className="border-t border-gray-100 pt-12">
          {!quizStarted ? (
            <div className="text-center p-12 bg-emerald-50 rounded-3xl border border-emerald-100">
              <HelpCircle className="w-12 h-12 text-emerald-600 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Prêt pour le quiz ?</h2>
              <p className="text-gray-600 mb-8">Testez vos connaissances sur ce module. Chaque question doit être répondue en moins d'une minute.</p>
              <button
                onClick={() => setQuizStarted(true)}
                className="px-8 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-colors"
              >
                Commencer le quiz
              </button>
            </div>
          ) : showResult ? (
            <div className="space-y-8">
              <div className="text-center p-12 bg-white rounded-3xl border border-gray-200 shadow-xl">
                <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle2 className="text-emerald-600 w-10 h-10" />
                </div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Quiz terminé !</h2>
                <p className="text-gray-500 mb-6 font-medium text-lg">Votre score final : <span className="text-emerald-600 font-bold text-2xl">{score} / {course.quiz?.length || 0}</span></p>
                <div className="flex justify-center space-x-4">
                  <button
                    onClick={() => {
                      setQuizStarted(false);
                      setShowResult(false);
                      setScore(0);
                      setCurrentQuestion(0);
                      setSelectedAnswer(null);
                      setTimeLeft(60);
                      setUserAnswers([]);
                    }}
                    className="px-6 py-2 border border-gray-200 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
                  >
                    Recommencer
                  </button>
                  <Link to="/cours" className="px-6 py-2 bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-700 transition-colors">
                    Explorer d'autres cours
                  </Link>
                </div>
              </div>

              {/* Corrections Section */}
              <div className="space-y-6">
                <h3 className="text-2xl font-bold text-gray-900 flex items-center">
                  <ListChecks className="w-6 h-6 mr-3 text-emerald-600" />
                  Correction détaillée
                </h3>
                {course.quiz?.map((q, idx) => {
                  const userAnswer = userAnswers.find(ua => ua.questionIdx === idx);
                  return (
                    <div key={idx} className={`p-6 rounded-2xl border ${userAnswer?.isCorrect ? 'border-emerald-100 bg-emerald-50/30' : 'border-red-100 bg-red-50/30'}`}>
                      <div className="flex items-start justify-between mb-4">
                        <h4 className="font-bold text-gray-900 flex-1 pr-4">{idx + 1}. {q.question}</h4>
                        {userAnswer?.isCorrect ? (
                          <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                        ) : (
                          <XCircle className="w-6 h-6 text-red-500 shrink-0" />
                        )}
                      </div>
                      <div className="space-y-2 mb-4">
                        {q.options?.map((opt, optIdx) => (
                          <div 
                            key={optIdx} 
                            className={`text-sm p-2 rounded-lg ${
                              optIdx === q.correctAnswer 
                                ? 'bg-emerald-100 text-emerald-800 font-medium' 
                                : optIdx === userAnswer?.answerIdx 
                                ? 'bg-red-100 text-red-800' 
                                : 'text-gray-500'
                            }`}
                          >
                            {opt}
                            {optIdx === q.correctAnswer && " (Bonne réponse)"}
                            {optIdx === userAnswer?.answerIdx && optIdx !== q.correctAnswer && " (Votre réponse)"}
                          </div>
                        ))}
                      </div>
                      <div className="p-4 bg-white/60 rounded-xl text-sm italic text-gray-600 border border-gray-100">
                        <strong>Explication :</strong> {typeof q.explanation === 'string' ? q.explanation : JSON.stringify(q.explanation)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Quiz interactif</h2>
                  <p className="text-sm text-gray-500">Question {currentQuestion + 1} sur {course.quiz?.length || 0}</p>
                </div>
                <div className={`px-4 py-2 rounded-full font-mono font-bold flex items-center space-x-2 border-2 ${
                  timeLeft <= 10 ? 'border-red-500 text-red-600 animate-pulse' : 'border-emerald-100 text-emerald-600'
                }`}>
                  <span className="text-xs uppercase tracking-wider">Temps :</span>
                  <span>{timeLeft}s</span>
                </div>
              </div>
              
              <div className="bg-white p-8 rounded-3xl border border-gray-200 shadow-sm relative overflow-hidden">
                {/* Progress bar timer */}
                <div className="absolute top-0 left-0 h-1 bg-emerald-500 transition-all duration-1000 ease-linear" style={{ width: `${(timeLeft / 60) * 100}%` }} />
                
                <h3 className="text-xl font-bold text-gray-900 mb-8">{course.quiz?.[currentQuestion]?.question}</h3>
                <div className="space-y-4">
                  {course.quiz?.[currentQuestion]?.options?.map((option, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleAnswer(idx)}
                      disabled={selectedAnswer !== null}
                      className={`w-full p-4 rounded-xl border text-left transition-all flex items-center justify-between ${
                        selectedAnswer === null
                          ? 'border-gray-200 hover:border-emerald-500 hover:bg-emerald-50'
                          : idx === course.quiz[currentQuestion].correctAnswer
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                          : selectedAnswer === idx
                          ? 'border-red-500 bg-red-50 text-red-700'
                          : 'border-gray-100 text-gray-400'
                      }`}
                    >
                      <span>{option}</span>
                      {selectedAnswer !== null && idx === course.quiz[currentQuestion].correctAnswer && <CheckCircle2 className="w-5 h-5" />}
                      {selectedAnswer === idx && idx !== course.quiz[currentQuestion].correctAnswer && <XCircle className="w-5 h-5" />}
                    </button>
                  ))}
                </div>

                <AnimatePresence>
                  {selectedAnswer !== null && (
                    <div className="mt-8 p-4 bg-blue-50 rounded-xl border border-blue-100 text-blue-800 text-sm">
                      <p className="font-bold mb-1 flex items-center">
                        <Info className="w-4 h-4 mr-2" />
                        Explication
                      </p>
                      {typeof course.quiz[currentQuestion].explanation === 'string' ? course.quiz[currentQuestion].explanation : JSON.stringify(course.quiz[currentQuestion].explanation)}
                    </div>
                  )}
                </AnimatePresence>

                {selectedAnswer !== null && (
                  <button
                    onClick={nextQuestion}
                    className="mt-8 w-full py-4 bg-gray-900 text-white rounded-xl font-bold hover:bg-gray-800 transition-colors"
                  >
                    {currentQuestion + 1 === course.quiz.length ? 'Voir les résultats' : 'Question suivante'}
                  </button>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default CourseDetail;
