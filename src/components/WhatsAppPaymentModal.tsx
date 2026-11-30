import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, MessageCircle, Check, Copy, ShieldCheck, ArrowUpRight, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSubscription } from '../context/SubscriptionContext';
import {
  BILLING_CYCLE_LABELS,
  SUBSCRIPTION_PLANS,
  WHATSAPP_NUMBER_DISPLAY,
  buildWhatsAppMessage,
  buildWhatsAppUrl,
} from '../constants/plans';
import { BillingCycle, PlanId } from '../types';
import { createSubscriptionRequest } from '../services/firestoreService';

const PAID_PLANS = SUBSCRIPTION_PLANS.filter(
  (p): p is typeof p & { id: Exclude<PlanId, 'free'> } => p.id !== 'free'
);

const WhatsAppPaymentModal: React.FC = () => {
  const { user } = useAuth();
  const { modalState, closeUpgradeModal } = useSubscription();

  const [selectedPlanId, setSelectedPlanId] = useState<Exclude<PlanId, 'free'>>(modalState.planId);
  const [billingCycle, setBillingCycle] = useState<BillingCycle>(modalState.billingCycle);
  const [customNote, setCustomNote] = useState('');
  const [copied, setCopied] = useState(false);
  const [requestSaved, setRequestSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (modalState.isOpen) {
      setSelectedPlanId(modalState.planId);
      setBillingCycle(modalState.billingCycle);
      setCopied(false);
      setRequestSaved(false);
    }
  }, [modalState.isOpen, modalState.planId, modalState.billingCycle]);

  if (!modalState.isOpen) return null;

  const selectedPlan = PAID_PLANS.find((p) => p.id === selectedPlanId) || PAID_PLANS[0];
  const priceInfo = selectedPlan.pricing[billingCycle];
  const priceLabel = `${priceInfo.label} ${priceInfo.periodLabel}`;

  const message = buildWhatsAppMessage({
    planName: selectedPlan.name,
    billingCycle,
    priceLabel,
    userEmail: user?.email,
    userName: user?.displayName,
    customNote,
  });

  const whatsappUrl = buildWhatsAppUrl(message);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(
        `WhatsApp : ${WHATSAPP_NUMBER_DISPLAY}\n\n${message}`
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const logRequest = async () => {
    if (!user || saving || requestSaved) return;
    setSaving(true);
    try {
      await createSubscriptionRequest({
        userId: user.uid,
        userEmail: user.email || 'inconnu',
        userName: user.displayName || user.email?.split('@')[0] || 'Étudiant',
        planId: selectedPlan.id,
        planName: selectedPlan.name,
        billingCycle,
        priceLabel,
        whatsappPhone: WHATSAPP_NUMBER_DISPLAY,
        note: customNote.trim(),
      });
      setRequestSaved(true);
    } catch (err) {
      console.error('Failed to save subscription request:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="whatsapp-modal-title"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.18 }}
          className="bg-white border border-slate-200 rounded-3xl max-w-xl w-full shadow-2xl overflow-hidden my-auto"
        >
          {/* Header */}
          <div className="px-6 py-5 border-b border-slate-100 flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-emerald-700 mb-1">
                Versions Payantes PharmaLearn · Activation directe
              </p>
              <h2
                id="whatsapp-modal-title"
                className="text-xl font-display font-bold text-slate-900 tracking-tight"
              >
                Demander les informations de paiement
              </h2>
            </div>
            <button
              onClick={closeUpgradeModal}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              aria-label="Fermer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 space-y-5">
            {modalState.reason && (
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 font-medium leading-relaxed">
                {modalState.reason}
              </div>
            )}

            {/* Plan Switcher */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-2">
                1. Version souhaitée
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {PAID_PLANS.map((plan) => {
                  const active = plan.id === selectedPlanId;
                  return (
                    <button
                      key={plan.id}
                      type="button"
                      onClick={() => setSelectedPlanId(plan.id)}
                      className={`px-3 py-2.5 rounded-xl border text-left transition-all ${
                        active
                          ? 'bg-medical-950 text-white border-medical-950'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="text-xs font-bold truncate">{plan.name}</div>
                      <div
                        className={`text-[11px] font-mono tabular-nums mt-0.5 ${
                          active ? 'text-emerald-300' : 'text-slate-500'
                        }`}
                      >
                        {plan.pricing[billingCycle].label}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Billing Cycle Switcher */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-2">
                2. Durée d&apos;abonnement
              </label>
              <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-xl">
                {(['quarterly', 'annual', 'monthly'] as BillingCycle[]).map((cycle) => (
                  <button
                    key={cycle}
                    type="button"
                    onClick={() => setBillingCycle(cycle)}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                      billingCycle === cycle
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {BILLING_CYCLE_LABELS[cycle]}
                    {cycle === 'annual' && ' (-20%)'}
                  </button>
                ))}
              </div>
            </div>

            {/* WhatsApp Info Box */}
            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center space-x-2 text-emerald-900 font-bold text-sm">
                  <MessageCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>WhatsApp officiel : {WHATSAPP_NUMBER_DISPLAY}</span>
                </div>
                <span className="text-xs font-mono font-bold text-emerald-800 tabular-nums">
                  {priceInfo.label}
                </span>
              </div>
              <p className="text-xs text-emerald-900/80 leading-relaxed">
                Pour effectuer votre paiement (Mobile Money : M-Pesa, Airtel Money, Orange Money ou autre moyen) et activer votre version <strong className="font-semibold">{selectedPlan.name}</strong>, contactez directement ce numéro sur WhatsApp.
              </p>
            </div>

            {/* Optional Note */}
            <div>
              <label htmlFor="whatsapp-note" className="block text-xs font-semibold text-slate-600 mb-1.5">
                Précision facultative (mode de paiement préféré, université, nombre de comptes...)
              </label>
              <input
                id="whatsapp-note"
                type="text"
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                maxLength={250}
                placeholder="Ex: Paiement par Airtel Money / Étudiant P1"
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600"
              />
            </div>

            {/* Message Preview */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-semibold text-slate-500">
                  Aperçu du message préparé
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center space-x-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 whitespace-nowrap"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copié' : 'Copier'}</span>
                </button>
              </div>
              <pre className="text-xs text-slate-700 whitespace-pre-wrap font-sans leading-relaxed">
                {message}
              </pre>
            </div>

            {requestSaved && (
              <div className="flex items-center space-x-2 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 rounded-xl">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>
                  Votre demande a bien été enregistrée pour {user?.email}. Poursuivez sur WhatsApp au {WHATSAPP_NUMBER_DISPLAY}.
                </span>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleCopy}
              className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-bold hover:bg-slate-100 transition-colors flex items-center justify-center space-x-2 whitespace-nowrap"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Numéro & message copiés' : 'Copier le message'}</span>
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                void logRequest();
              }}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors flex items-center justify-center space-x-2 shadow-sm whitespace-nowrap"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <MessageCircle className="w-4 h-4" />
              )}
              <span>Contacter sur WhatsApp</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default WhatsAppPaymentModal;
