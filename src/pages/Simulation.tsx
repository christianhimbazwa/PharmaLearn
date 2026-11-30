import React, { useState, useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from 'recharts';
import { 
  Activity, 
  FlaskConical, 
  Thermometer, 
  MessageSquare, 
  Eye, 
  Settings, 
  FlaskRound,
  ArrowRight,
  Maximize2,
  Terminal,
  Zap,
  ShieldCheck,
  ChevronUp,
  User,
  Bot,
  Loader2,
  AlertTriangle,
  Beaker,
  Database,
  Cpu,
  Crown
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { solveChemistryProblem, ChemistryProblemResult } from '../services/geminiService';
import Mermaid from '../components/Mermaid';
import { useGame } from '../context/GameContext';
import { useSubscription } from '../context/SubscriptionContext';
import { WHATSAPP_NUMBER_DISPLAY } from '../constants/plans';

// --- Particle Simulation Component ---
const MolecularParticleSimulation: React.FC<{ temperature: number; concentration: number }> = ({ temperature, concentration }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    const particles: any[] = [];
    const particleCount = Math.floor(20 + concentration * 100);
    
    // Speed depends on temperature (simplified Maxwell-Boltzmann)
    const speedScale = (temperature - 200) / 100 + 0.5;

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * speedScale * 4,
        vy: (Math.random() - 0.5) * speedScale * 4,
        radius: 3 + Math.random() * 3,
        color: Math.random() > 0.5 ? '#10b981' : '#3b82f6'
      });
    }

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      particles.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = 0.6;
        ctx.fill();
        
        // Draw connections
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dist = Math.sqrt((p.x - p2.x) ** 2 + (p.y - p2.y) ** 2);
          if (dist < 60) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = '#10b981';
            ctx.globalAlpha = (1 - dist / 60) * 0.2;
            ctx.stroke();
          }
        }
      });

      animationFrameId = window.requestAnimationFrame(render);
    };

    render();
    return () => window.cancelAnimationFrame(animationFrameId);
  }, [temperature, concentration]);

  return <canvas ref={canvasRef} width={800} height={500} className="w-full h-full" />;
};

// --- Reaction Kinetics Chart Component ---
const ReactionKineticsChart: React.FC<{ temperature: number; concentration: number }> = ({ temperature, concentration }) => {
  const data = useMemo(() => {
    const points = [];
    const k = 0.1 * Math.exp((temperature - 298) / 50); // Arrhenius-like
    let reagent = concentration;
    let product = 0;
    
    for (let t = 0; t <= 50; t += 2) {
      points.push({
        time: t,
        reagent: parseFloat(reagent.toFixed(3)),
        product: parseFloat(product.toFixed(3))
      });
      const change = reagent * k * 0.5;
      reagent -= change;
      product += change;
    }
    return points;
  }, [temperature, concentration]);

  return (
    <div className="w-full h-[300px] mt-8 bg-black/40 backdrop-blur-md rounded-2xl p-6 border border-white/5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2 text-emerald-400">
          <Activity className="w-3 h-3" />
          <span className="text-[10px] font-black uppercase tracking-[0.2em]">Cinétique de Réaction</span>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-[9px] text-gray-400">Réactif [A]</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 rounded-full bg-blue-500" />
            <span className="text-[9px] text-gray-400">Produit [B]</span>
          </div>
        </div>
      </div>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
          <XAxis 
            dataKey="time" 
            stroke="#ffffff20" 
            fontSize={10} 
            tickLine={false} 
            axisLine={false}
            label={{ value: 'Temps (s)', position: 'insideBottom', offset: -5, fill: '#666', fontSize: 10 }}
          />
          <YAxis 
            stroke="#ffffff20" 
            fontSize={10} 
            tickLine={false} 
            axisLine={false}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#000', border: '1px solid #ffffff10', borderRadius: '12px', fontSize: '12px' }}
            itemStyle={{ color: '#10b981' }}
          />
          <Line 
            type="monotone" 
            dataKey="reagent" 
            stroke="#10b981" 
            strokeWidth={3} 
            dot={false}
            animationDuration={1000}
          />
          <Line 
            type="monotone" 
            dataKey="product" 
            stroke="#3b82f6" 
            strokeWidth={3} 
            dot={false}
            animationDuration={1000}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

interface Message {
  role: 'user' | 'assistant';
  content: string;
  type?: 'log' | 'result';
  result?: ChemistryProblemResult;
}

interface SimulationState {
  concentration: number;
  temperature: number;
  time: number;
  coefficients: number[];
}

const Simulation: React.FC = () => {
  const { addXP } = useGame();
  const { hasAccess, openUpgradeModal } = useSubscription();
  const canUseAiLab = hasAccess('excellence');
  const [view, setView] = useState<'preview' | 'chat'>('preview');
  const [showEngine, setShowEngine] = useState(false);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const [state, setState] = useState<SimulationState>({
    concentration: 0.5,
    temperature: 298,
    time: 60,
    coefficients: [1, 2, 1]
  });

  const [messages, setMessages] = useState<Message[]>([
    { 
      role: 'assistant', 
      content: "Système de Simulation Chimique initialisé. Je suis votre assistant expert. Posez-moi vos problèmes de synthèse, d'analyse ou de théorie chimique.",
      type: 'log'
    }
  ]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async () => {
    if (!canUseAiLab) {
      openUpgradeModal(
        'excellence',
        `L'assistant IA de simulation moléculaire et de synthèse chimique fait partie de la version Excellence Officine. Demandez les informations de paiement sur WhatsApp : ${WHATSAPP_NUMBER_DISPLAY}.`
      );
      return;
    }
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const result = await solveChemistryProblem(userMessage);
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: `Analyse terminée pour : "${userMessage}"`,
        type: 'result',
        result: result
      }]);
      
      // Award XP for solving scientific problem
      addXP(25, "Analyse moléculaire résolue ! (+25 XP) ⚗️");
      
      // Update simulation state based on AI findings
      if (result.simulationParams) {
        setState(prev => ({
          ...prev,
          temperature: result.simulationParams.temp,
          concentration: result.simulationParams.conc
        }));
      }
    } catch (error: any) {
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: `Erreur d'analyse : ${error.message || "Problème de connexion au moteur scientifique."}` 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSliderChange = (key: keyof SimulationState, val: number) => {
    setState(prev => ({ ...prev, [key]: val }));
  };

  return (
    <div className="bg-[#050505] min-h-screen text-gray-100 font-sans selection:bg-emerald-500/30 overflow-hidden flex flex-col relative text-[clamp(14px,1vw,18px)]">
      {/* Background Ambience */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-500 filter blur-[120px] rounded-full animate-pulse opacity-20" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-blue-600 filter blur-[150px] rounded-full animate-pulse opacity-10" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,#ffffff05_1px,transparent_1px)] [background-size:32px_32px]" />
      </div>

      {/* Top Header */}
      <header className="relative z-20 px-8 py-6 flex items-center justify-between border-b border-white/5 backdrop-blur-md bg-black/20">
        <div className="flex items-center space-x-4">
          <div className="w-10 h-10 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center">
            <FlaskConical className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h1 className="text-sm font-black uppercase tracking-[0.3em] text-white/80">Simulation & IA Chimique</h1>
            <p className="text-[10px] text-emerald-400/60 font-mono tracking-widest uppercase">Protocol_v.5.2.0</p>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          {!canUseAiLab && (
            <button
              type="button"
              onClick={() => openUpgradeModal('excellence')}
              className="px-3.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap"
            >
              <Crown className="w-3.5 h-3.5" />
              <span>Version Excellence · WhatsApp</span>
            </button>
          )}
          <Link
            to="/abonnements"
            className="text-xs font-semibold text-gray-300 hover:text-white transition-colors whitespace-nowrap"
          >
            Tarifs
          </Link>
          <div className="flex items-center space-x-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
            <ShieldCheck className="w-3 h-3 text-emerald-400" />
            <span className="text-[10px] font-black text-emerald-400 uppercase tracking-wider">État : Actif</span>
          </div>
          <button className="p-2 text-gray-500 hover:text-white transition-colors">
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow relative z-10 p-8 flex flex-col overflow-hidden mb-24">
        <AnimatePresence mode="wait">
          {view === 'preview' ? (
            <motion.div 
              key="preview"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex-grow flex flex-col"
            >
              <div className="max-w-4xl mx-auto w-full text-center mb-8">
                <h2 className="text-4xl md:text-6xl font-serif text-white mb-4 leading-tight tracking-tight">
                  Visualisation <span className="italic text-emerald-400">Moléculaire</span> <br /> & Cinétique en Temps Réel.
                </h2>
                <p className="text-sm md:text-base text-gray-400 font-medium leading-relaxed max-w-2xl mx-auto">
                  Ajustez les paramètres dans le moteur algorithmique pour observer l'influence de la température et de la concentration sur le comportement moléculaire.
                </p>
              </div>

              {/* Simulation Stage */}
              <div className="flex-grow w-full max-w-6xl mx-auto flex flex-col lg:flex-row gap-8">
                {/* Left: Particle Simulation */}
                <div className="flex-[1.5] rounded-[2.5rem] border border-white/10 bg-white/5 backdrop-blur-2xl overflow-hidden shadow-2xl relative group">
                  <div className="absolute top-6 left-6 flex items-center space-x-3 text-emerald-400 z-10">
                    <Database className="w-4 h-4" />
                    <span className="text-[10px] font-black uppercase tracking-[0.3em]">Collisionneur Moléculaire</span>
                  </div>
                  <div className="absolute inset-0">
                    <MolecularParticleSimulation 
                      temperature={state.temperature} 
                      concentration={state.concentration} 
                    />
                  </div>
                  
                  {/* Legend Overlay */}
                  <div className="absolute bottom-6 left-6 p-4 bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl flex space-x-6">
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-500" />
                      <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-400">Atome [X]</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 rounded-full bg-blue-500" />
                      <span className="text-[10px] uppercase font-bold tracking-widest text-blue-400">Solvent [Y]</span>
                    </div>
                  </div>
                </div>

                {/* Right: Data & Stats */}
                <div className="flex-1 space-y-6">
                  {/* Stats Cards */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-xl">
                      <p className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Énergie Interne</p>
                      <p className="text-lg font-mono font-bold text-white">{(state.temperature * 1.38).toFixed(2)} <span className="text-[10px] font-normal text-emerald-500 italic">kJ/mol</span></p>
                    </div>
                    <div className="p-4 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-xl">
                      <p className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Fréquence Collision</p>
                      <p className="text-lg font-mono font-bold text-white">{(state.concentration * 450).toFixed(0)} <span className="text-[10px] font-normal text-blue-500 italic">Hz</span></p>
                    </div>
                  </div>

                  {/* Kinetics Chart */}
                  <div className="h-full">
                    <ReactionKineticsChart 
                      temperature={state.temperature} 
                      concentration={state.concentration} 
                    />

                    <div className="mt-6 p-6 bg-emerald-500/5 border border-emerald-500/10 rounded-3xl">
                      <div className="flex items-start space-x-4">
                        <Cpu className="w-5 h-5 text-emerald-400 shrink-0 mt-1" />
                        <div>
                          <h4 className="text-xs font-black uppercase tracking-widest text-emerald-400 mb-2">Analyse du Moteur</h4>
                          <p className="text-xs text-gray-400 leading-relaxed">
                            L'augmentation de la température de <span className="text-emerald-400 font-bold">{state.temperature}K</span> accélère les vecteurs de collision, réduisant ainsi l'énergie d'activation apparente du système.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="chat"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex-grow max-w-4xl mx-auto w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2.5rem] flex flex-col overflow-hidden"
            >
              <div className="p-6 border-b border-white/5 flex items-center justify-between bg-black/20">
                <div className="flex items-center space-x-3 text-emerald-400">
                  <Terminal className="w-4 h-4" />
                  <span className="text-xs font-mono uppercase tracking-widest">Calculateur Chimique v.II</span>
                </div>
                <div className="flex space-x-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500/50" />
                  <div className="w-2 h-2 rounded-full bg-blue-500/50 animate-pulse" />
                </div>
              </div>
              
              <div 
                ref={scrollRef}
                className="flex-grow p-8 overflow-y-auto space-y-6"
              >
                {messages.map((msg, i) => (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    key={i} 
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[85%] flex space-x-4 ${msg.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        msg.role === 'user' ? 'bg-white/10' : 'bg-emerald-500/20'
                      }`}>
                        {msg.role === 'user' ? <User className="w-4 h-4 text-gray-400" /> : <Bot className="w-4 h-4 text-emerald-400" />}
                      </div>
                      
                      <div className={`p-4 rounded-2xl ${
                        msg.role === 'user' 
                          ? 'bg-white/10 text-white border border-white/10' 
                          : 'bg-black/20 text-gray-300 border border-white/5'
                      }`}>
                        {msg.type === 'result' && msg.result ? (
                          <div className="space-y-6 text-sm leading-relaxed">
                            <div className="flex items-center space-x-2 text-emerald-400 font-black uppercase tracking-widest text-[10px]">
                              <Zap className="w-3 h-3" />
                              <span>Résolution Théorique</span>
                            </div>
                            <div className="markdown-body prose prose-invert prose-emerald max-w-none prose-sm">
                              <ReactMarkdown>{msg.result.theory}</ReactMarkdown>
                            </div>

                            {/* Scientific Visual Schemas */}
                            <div className="space-y-6">
                              {msg.result.mermaidSetup && (
                                <div className="space-y-3">
                                  <div className="flex items-center space-x-2 text-[9px] font-black uppercase tracking-widest text-white/30">
                                    <Database className="w-3 h-3" />
                                    <span>Montage Expérimental (Schéma)</span>
                                  </div>
                                  <Mermaid id={`setup-${i}`} chart={msg.result.mermaidSetup} />
                                </div>
                              )}

                              {msg.result.mermaidReaction && (
                                <div className="space-y-3">
                                  <div className="flex items-center space-x-2 text-[9px] font-black uppercase tracking-widest text-white/30">
                                    <Zap className="w-3 h-3" />
                                    <span>Séquence de Transformation Moléculaire</span>
                                  </div>
                                  <Mermaid id={`reaction-${i}`} chart={msg.result.mermaidReaction} />
                                </div>
                              )}
                            </div>
                            
                            <div className="pt-4 border-t border-white/10">
                              <div className="flex items-center space-x-2 text-blue-400 font-black uppercase tracking-widest text-[10px] mb-3">
                                <FlaskConical className="w-3 h-3" />
                                <span>Guide Pratique</span>
                              </div>
                              <div className="p-4 bg-blue-500/5 border border-blue-500/20 rounded-xl text-blue-100/80 mb-6">
                                <ReactMarkdown>{msg.result.practice}</ReactMarkdown>
                                <p className="text-xs text-blue-400 font-bold mt-2">Détails techniques : {msg.result.visualSteps?.length || 0} phases identifiées.</p>
                              </div>

                              {/* Visual Steps Rendering */}
                              {msg.result.visualSteps && (
                                <div className="space-y-4 mb-6">
                                  <div className="flex items-center space-x-2 text-white/40 font-black uppercase tracking-widest text-[9px] mb-4">
                                    <Activity className="w-3 h-3" />
                                    <span>Séquence de Synthèse Visuelle</span>
                                  </div>
                                  <div className="grid grid-cols-1 gap-4">
                                    {msg.result.visualSteps.map((step, idx) => (
                                      <motion.div 
                                        key={idx}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: idx * 0.1 }}
                                        className="relative flex items-start space-x-4 p-4 bg-white/5 border border-white/10 rounded-2xl group hover:bg-emerald-500/5 transition-colors"
                                      >
                                        <div className="flex flex-col items-center">
                                          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-mono text-xs font-bold ${
                                            step.icon === 'reagent' ? 'bg-amber-500/20 text-amber-400' :
                                            step.icon === 'reaction' ? 'bg-red-500/20 text-red-400' :
                                            step.icon === 'purification' ? 'bg-blue-500/20 text-blue-400' :
                                            'bg-emerald-500/20 text-emerald-400'
                                          }`}>
                                            {step.step}
                                          </div>
                                          {idx < msg.result!.visualSteps!.length - 1 && (
                                            <div className="w-0.5 h-full bg-white/10 my-1" />
                                          )}
                                        </div>
                                        <div className="flex-1">
                                          <h4 className="text-xs font-black text-white/90 uppercase tracking-wider mb-1">{step.title}</h4>
                                          <p className="text-xs text-gray-400 mb-2">{step.description}</p>
                                          <div className="flex items-center space-x-2">
                                            <span className="text-[9px] font-mono text-white/40 uppercase">Équipement :</span>
                                            <span className="text-[9px] font-mono text-emerald-400/80">{step.equipment}</span>
                                          </div>
                                        </div>
                                      </motion.div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>

                            <div className="flex items-center space-x-4">
                              <div className="flex-1 p-3 bg-red-500/5 border border-red-500/20 rounded-xl flex items-start space-x-3">
                                <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                                <div>
                                  <span className="text-[9px] font-black uppercase text-red-400 block mb-1">Sécurité</span>
                                  <p className="text-xs text-red-200/70">{msg.result.safety}</p>
                                </div>
                              </div>
                              <div className="flex-1 p-3 bg-emerald-500/5 border border-emerald-500/20 rounded-xl flex items-start space-x-3">
                                <Beaker className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                                <div>
                                  <span className="text-[9px] font-black uppercase text-emerald-400 block mb-1">Conclusion</span>
                                  <p className="text-xs text-emerald-200/70">{msg.result.conclusion}</p>
                                </div>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <p className="text-sm">{msg.content}</p>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
                
                {isLoading && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                    <div className="flex space-x-4">
                      <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                        <Loader2 className="w-4 h-4 text-emerald-400 animate-spin" />
                      </div>
                      <div className="p-4 bg-black/20 border border-white/5 rounded-2xl">
                        <div className="flex space-x-2">
                          <div className="w-1.5 h-1.5 bg-emerald-500/50 rounded-full animate-bounce" />
                          <div className="w-1.5 h-1.5 bg-emerald-500/50 rounded-full animate-bounce [animation-delay:0.2s]" />
                          <div className="w-1.5 h-1.5 bg-emerald-500/50 rounded-full animate-bounce [animation-delay:0.4s]" />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>

              <div className="p-6 bg-black/40 border-t border-white/5">
                {!canUseAiLab && (
                  <div className="mb-4 p-3.5 rounded-xl bg-amber-500/10 border border-amber-400/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <p className="text-xs text-amber-200">
                      Assistant IA Chimique réservé à la version <strong className="text-white">Excellence Officine</strong>. Paiement &amp; infos sur WhatsApp : {WHATSAPP_NUMBER_DISPLAY}.
                    </p>
                    <button
                      type="button"
                      onClick={() => openUpgradeModal('excellence')}
                      className="px-3.5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold whitespace-nowrap shrink-0"
                    >
                      Débloquer via WhatsApp
                    </button>
                  </div>
                )}
                <div className="relative group">
                  <input 
                    type="text" 
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder={canUseAiLab ? "Posez votre problème chimique..." : "Version Excellence requise pour l'analyse IA — Cliquez pour activer"} 
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-5 text-sm focus:outline-none focus:border-emerald-500/50 transition-all font-mono placeholder:text-gray-600"
                  />
                  <button 
                    onClick={handleSendMessage}
                    disabled={isLoading || (canUseAiLab && !input.trim())}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-3 bg-emerald-500 text-black rounded-xl hover:bg-emerald-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
                <div className="mt-3 flex justify-center space-x-6">
                  <span className="text-[10px] text-emerald-400/40 uppercase tracking-widest flex items-center">
                    <Zap className="w-3 h-3 mr-2" /> Analyse par Gemini-3
                  </span>
                  <span className="text-[10px] text-emerald-400/40 uppercase tracking-widest flex items-center">
                    <ShieldCheck className="w-3 h-3 mr-2" /> Protocoles Certifiés
                  </span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Buttons: Explorer & Scientific Engine */}
        <div className="mt-8 flex justify-between items-center max-w-5xl mx-auto w-full">
          <button className="px-8 py-5 bg-white text-black rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-emerald-400 transition-all flex items-center space-x-3 shadow-xl">
            <FlaskRound className="w-4 h-4" />
            <span>Banque de Simulations</span>
          </button>

          <button 
            onClick={() => setShowEngine(!showEngine)}
            className={`px-8 py-5 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all flex items-center space-x-3 shadow-xl ${
              showEngine ? 'bg-emerald-500 text-black' : 'bg-white/10 text-white border border-white/10 hover:bg-white/20'
            }`}
          >
            <Settings className={`w-4 h-4 ${showEngine ? 'animate-spin' : ''}`} />
            <span>Moteur Algorithmique</span>
          </button>
        </div>
      </main>

      {/* Floating Scientific Engine Controls Overlay */}
      <AnimatePresence>
        {showEngine && (
          <motion.div 
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            className="fixed bottom-32 left-1/2 -translate-x-1/2 w-full max-w-xl z-50 px-4"
          >
            <div className="bg-[#0a0a0a] border border-white/10 rounded-[2rem] p-8 shadow-2xl backdrop-blur-3xl">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center space-x-3 text-emerald-400">
                  <Zap className="w-5 h-5" />
                  <span className="font-black text-xs uppercase tracking-widest">Paramètres de Calcul</span>
                </div>
                <button onClick={() => setShowEngine(false)} className="p-1 text-gray-500 hover:text-white">
                  <ChevronUp className="w-5 h-5 rotate-180" />
                </button>
              </div>

              <div className="space-y-8">
                <div>
                  <div className="flex justify-between mb-4">
                    <label className="text-[10px] text-gray-500 font-black uppercase tracking-widest">Concentration [M]</label>
                    <span className="text-xs font-mono text-emerald-400">{state.concentration.toFixed(2)}</span>
                  </div>
                  <input 
                    type="range" min="0" max="1" step="0.01" 
                    value={state.concentration}
                    onChange={(e) => handleSliderChange('concentration', parseFloat(e.target.value))}
                    className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-4">
                    <label className="text-[10px] text-gray-500 font-black uppercase tracking-widest">Température [K]</label>
                    <span className="text-xs font-mono text-emerald-400">{state.temperature}</span>
                  </div>
                  <input 
                    type="range" min="200" max="500" step="1" 
                    value={state.temperature}
                    onChange={(e) => handleSliderChange('temperature', parseInt(e.target.value))}
                    className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-4">
                    <label className="text-[10px] text-gray-500 font-black uppercase tracking-widest">Précision Quantique</label>
                    <span className="text-xs font-mono text-emerald-400">High Resolution</span>
                  </div>
                  <div className="flex bg-white/5 rounded-xl p-1">
                    <button className="flex-1 py-2 text-[9px] uppercase font-bold tracking-widest text-emerald-400 bg-emerald-500/10 rounded-lg">Monte-Carlo</button>
                    <button className="flex-1 py-2 text-[9px] uppercase font-bold tracking-widest text-gray-500">DFI</button>
                    <button className="flex-1 py-2 text-[9px] uppercase font-bold tracking-widest text-gray-500">Hybrid</button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 px-8 py-6 bg-black/40 backdrop-blur-2xl border-t border-white/5">
        <div className="max-w-md mx-auto bg-white/5 border border-white/10 rounded-3xl p-1.5 flex relative">
          <motion.div 
            initial={false}
            animate={{ x: view === 'preview' ? 4 : 'calc(100% - 4px - 100%)' }}
            className="absolute top-1 bottom-1 w-[calc(50%-4px)] bg-white rounded-2xl shadow-xl z-0"
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          />
          
          <button 
            onClick={() => setView('preview')}
            className={`relative z-10 flex-1 flex items-center justify-center space-x-3 py-3 px-6 transition-colors duration-300 ${
              view === 'preview' ? 'text-black font-black' : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            <Eye className="w-4 h-4" />
            <span className="text-[10px] uppercase tracking-widest">Aperçu</span>
          </button>

          <button 
            onClick={() => setView('chat')}
            className={`relative z-10 flex-1 flex items-center justify-center space-x-3 py-3 px-6 transition-colors duration-300 ${
              view === 'chat' ? 'text-black font-black' : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span className="text-[10px] uppercase tracking-widest">Assistant Chimique AI</span>
          </button>
        </div>
      </nav>
    </div>
  );
};

export default Simulation;
