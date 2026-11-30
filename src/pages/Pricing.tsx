import React, { useEffect, useState } from 'react';
import {
  Check,
  MessageCircle,
  ArrowUpRight,
  ShieldCheck,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
  Crown,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSubscription } from '../context/SubscriptionContext';
import {
  BILLING_CYCLE_LABELS,
  SUBSCRIPTION_PLANS,
  WHATSAPP_NUMBER_DISPLAY,
  buildWhatsAppMessage,
  buildWhatsAppUrl,
} from '../constants/plans';
import { BillingCycle, PlanId, SubscriptionRequest, UserSubscription } from '../types';
import {
  activateUserSubscription,
  getAllSubscriptionRequests,
  getAllUserSubscriptions,
  getUserSubscriptionRequests,
  rejectSubscriptionRequest,
} from '../services/firestoreService';

const Pricing: React.FC = () => {
  const { user } = useAuth();
  const { currentPlan, isAdmin, openUpgradeModal } = useSubscription();
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');

  const [myRequests, setMyRequests] = useState<SubscriptionRequest[]>([]);
  const [allRequests, setAllRequests] = useState<SubscriptionRequest[]>([]);
  const [allSubscriptions, setAllSubscriptions] = useState<UserSubscription[]>([]);
  const [loadingRequests, setLoadingRequests] = useState<boolean>(false);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [adminBanner, setAdminBanner] = useState<string | null>(null);

  const loadSubscriptionData = async () => {
    if (!user) return;
    setLoadingRequests(true);
    try {
      const mine = await getUserSubscriptionRequests(user.uid);
      setMyRequests(mine as SubscriptionRequest[]);

      if (isAdmin) {
        const [reqs, subs] = await Promise.all([
          getAllSubscriptionRequests(),
          getAllUserSubscriptions(),
        ]);
        setAllRequests(reqs as SubscriptionRequest[]);
        setAllSubscriptions(subs as UserSubscription[]);
      }
    } catch (err) {
      console.error('Error loading subscription data:', err);
    } finally {
      setLoadingRequests(false);
    }
  };

  useEffect(() => {
    void loadSubscriptionData();
  }, [user, isAdmin]);

  const handleApproveRequest = async (req: SubscriptionRequest) => {
    if (!user?.email || !req.id) return;
    setProcessingId(req.id);
    setAdminBanner(null);
    try {
      await activateUserSubscription({
        targetUserId: req.userId,
        userEmail: req.userEmail,
        userName: req.userName,
        plan: req.planId,
        billingCycle: req.billingCycle,
        activatedBy: user.email,
        requestId: req.id,
        requestData: req,
      });
      setAdminBanner(`Forfait ${req.planName} activé pour ${req.userEmail}.`);
      await loadSubscriptionData();
    } catch (err) {
      console.error('Error approving request:', err);
    } finally {
      setProcessingId(null);
    }
  };

  const handleRejectRequest = async (req: SubscriptionRequest) => {
    if (!req.id) return;
    setProcessingId(req.id);
    setAdminBanner(null);
    try {
      await rejectSubscriptionRequest(req.id);
      setAdminBanner(`Demande de ${req.userEmail} marquée comme refusée.`);
      await loadSubscriptionData();
    } catch (err) {
      console.error('Error rejecting request:', err);
    } finally {
      setProcessingId(null);
    }
  };

  const handleChangePlanDirect = async (sub: UserSubscription, nextPlan: PlanId) => {
    if (!user?.email) return;
    setProcessingId(sub.userId);
    setAdminBanner(null);
    try {
      await activateUserSubscription({
        targetUserId: sub.userId,
        userEmail: sub.userEmail,
        userName: sub.userName,
        plan: nextPlan,
        billingCycle: sub.billingCycle,
        activatedBy: user.email,
      });
      setAdminBanner(`Accès mis à jour (${nextPlan}) pour ${sub.userEmail}.`);
      await loadSubscriptionData();
    } catch (err) {
      console.error('Error updating user plan:', err);
    } finally {
      setProcessingId(null);
    }
  };

  const activePlanObj = SUBSCRIPTION_PLANS.find((p) => p.id === currentPlan) || SUBSCRIPTION_PLANS[0];

  const generalWhatsAppUrl = buildWhatsAppUrl(
    buildWhatsAppMessage({
      planName: 'Renseignements généraux / Paiement',
      billingCycle,
      priceLabel: 'Selon formule choisie',
      userEmail: user?.email,
      userName: user?.displayName,
    })
  );

  return (
    <div className="bg-slate-50/50 min-h-screen py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Header */}
        <div className="max-w-3xl">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 mb-3">
            <span>Offres & Licences PharmaLearn</span>
            <span aria-hidden="true">·</span>
            <span>Activation directe via WhatsApp</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-display font-bold text-slate-900 tracking-tight text-balance mb-4">
            Passez à la version supérieure selon votre parcours clinique
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Choisissez la formule adaptée à vos études ou à votre officine. Pour toute question tarifaire, paiement Mobile Money ou activation de licence, contactez directement le{' '}
            <a
              href={generalWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-emerald-700 underline underline-offset-4 hover:text-emerald-800"
            >
              WhatsApp {WHATSAPP_NUMBER_DISPLAY}
            </a>
            .
          </p>
        </div>

        {/* Current Plan Banner & Billing Switcher */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-medical-950 text-white flex items-center justify-center shrink-0">
              <Crown className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>Votre compte</span>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-slate-700">{user?.email || 'Non connecté'}</span>
              </div>
              <p className="text-base font-bold text-slate-900 mt-0.5">
                Version active : {activePlanObj.name}
                {isAdmin && ' (Accès Administrateur complet)'}
              </p>
            </div>
          </div>

          {/* Billing cycle segmented control */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl self-start lg:self-auto">
            {(['monthly', 'quarterly', 'annual'] as BillingCycle[]).map((cycle) => {
              const active = billingCycle === cycle;
              return (
                <button
                  key={cycle}
                  type="button"
                  onClick={() => setBillingCycle(cycle)}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {BILLING_CYCLE_LABELS[cycle]}
                  {cycle === 'quarterly' && ' · -20%'}
                  {cycle === 'annual' && ' · -33%'}
                </button>
              );
            })}
          </div>
        </div>

        {/* Plans Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {SUBSCRIPTION_PLANS.map((plan) => {
            const price = plan.pricing[billingCycle];
            const isCurrent = currentPlan === plan.id;
            const isRecommended = Boolean(plan.recommended);

            return (
              <div
                key={plan.id}
                className={`rounded-2xl p-6 flex flex-col justify-between transition-all ${
                  isRecommended
                    ? 'bg-medical-950 text-white border border-medical-900 shadow-lg'
                    : 'bg-white text-slate-900 border border-slate-200'
                }`}
              >
                <div>
                  <div
                    className={`flex items-center justify-between text-xs font-medium mb-3 ${
                      isRecommended ? 'text-emerald-300' : 'text-slate-500'
                    }`}
                  >
                    <span>{plan.audience}</span>
                    {isRecommended && <span>Recommandé</span>}
                  </div>

                  <h2
                    className={`text-xl font-display font-bold tracking-tight ${
                      isRecommended ? 'text-white' : 'text-slate-900'
                    }`}
                  >
                    {plan.name}
                  </h2>

                  <p
                    className={`text-xs leading-relaxed mt-2 min-h-[2.5rem] ${
                      isRecommended ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    {plan.tagline}
                  </p>

                  <div className="my-6 pb-6 border-b border-current/10">
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-display font-bold tabular-nums">
                        {price.label}
                      </span>
                      <span
                        className={`text-xs ${
                          isRecommended ? 'text-slate-300' : 'text-slate-500'
                        }`}
                      >
                        {price.periodLabel}
                      </span>
                    </div>
                  </div>

                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-xs leading-relaxed">
                        <Check
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            isRecommended ? 'text-emerald-400' : 'text-emerald-600'
                          }`}
                        />
                        <span className={isRecommended ? 'text-slate-200' : 'text-slate-700'}>
                          {feat}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {plan.id === 'free' ? (
                  <div
                    className={`w-full py-2.5 px-4 rounded-xl text-center text-xs font-semibold border whitespace-nowrap ${
                      isCurrent
                        ? 'bg-slate-100 border-slate-200 text-slate-700'
                        : 'bg-slate-50 border-slate-200 text-slate-500'
                    }`}
                  >
                    {isCurrent ? 'Version active' : 'Inclus par défaut'}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      openUpgradeModal(
                        plan.id as Exclude<PlanId, 'free'>,
                        undefined,
                        billingCycle
                      )
                    }
                    className={`w-full py-3 px-4 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-2 whitespace-nowrap ${
                      isRecommended
                        ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                        : 'bg-medical-950 hover:bg-medical-900 text-white'
                    }`}
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span>{isCurrent ? 'Renouveler via WhatsApp' : plan.ctaLabel}</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* 3-Step Payment & Activation Explanation */}
        <div className="bg-white border border-slate-200 rounded-2xl p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 pb-6 border-b border-slate-100">
            <div>
              <h2 className="text-xl font-display font-bold text-slate-900">
                Comment payer et activer votre version ?
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Toutes les demandes d&apos;informations et paiements se font directement sur WhatsApp au {WHATSAPP_NUMBER_DISPLAY}.
              </p>
            </div>
            <a
              href={generalWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 self-start"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Écrire sur WhatsApp ({WHATSAPP_NUMBER_DISPLAY})</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <p className="text-xs font-semibold text-emerald-700 mb-1.5">01. Choix de la version</p>
              <h3 className="text-sm font-bold text-slate-900 mb-1.5">
                Sélectionnez votre formule
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Cliquez sur le bouton WhatsApp de la version souhaitée (Étudiant Pro, Excellence Officine ou Faculté & Officine).
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold text-emerald-700 mb-1.5">02. Paiement & Infos WhatsApp</p>
              <h3 className="text-sm font-bold text-slate-900 mb-1.5">
                Échangez sur le {WHATSAPP_NUMBER_DISPLAY}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Votre message pré-rempli indique votre formule et votre e-mail. Recevez les coordonnées Mobile Money (M-Pesa, Airtel Money, Orange Money) ou autre moyen.
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold text-emerald-700 mb-1.5">03. Activation du compte</p>
              <h3 className="text-sm font-bold text-slate-900 mb-1.5">
                Déblocage immédiat
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Dès confirmation du paiement sur WhatsApp, l&apos;administrateur active votre compte et vos modules payants se débloquent automatiquement.
              </p>
            </div>
          </div>
        </div>

        {/* User's own subscription requests */}
        {myRequests.length > 0 && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6">
            <h2 className="text-lg font-display font-bold text-slate-900 mb-4">
              Vos demandes d&apos;activation
            </h2>
            <div className="divide-y divide-slate-100">
              {myRequests.map((req) => (
                <div
                  key={req.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {req.planName} · {BILLING_CYCLE_LABELS[req.billingCycle]} ({req.priceLabel})
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                      Demandé le {new Date(req.createdAt).toLocaleDateString('fr-FR')}
                      {req.note ? ` · ${req.note}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-semibold shrink-0">
                    {req.status === 'pending' && (
                      <span className="inline-flex items-center gap-1.5 text-amber-700">
                        <Clock className="w-4 h-4" />
                        <span>En attente via WhatsApp</span>
                      </span>
                    )}
                    {req.status === 'approved' && (
                      <span className="inline-flex items-center gap-1.5 text-emerald-700">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Activé</span>
                      </span>
                    )}
                    {req.status === 'rejected' && (
                      <span className="inline-flex items-center gap-1.5 text-rose-700">
                        <XCircle className="w-4 h-4" />
                        <span>Annulé / Refusé</span>
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Admin Activation Panel */}
        {isAdmin && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 mb-1">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Administration Abonnements</span>
                </div>
                <h2 className="text-xl font-display font-bold text-slate-900">
                  Gestion des demandes WhatsApp & activations
                </h2>
              </div>
              <button
                type="button"
                onClick={() => void loadSubscriptionData()}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 self-start"
              >
                Actualiser la liste
              </button>
            </div>

            {adminBanner && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
                {adminBanner}
              </div>
            )}

            {loadingRequests ? (
              <div className="py-8 flex items-center justify-center text-slate-500 text-xs gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Chargement des demandes...</span>
              </div>
            ) : allRequests.length === 0 ? (
              <p className="text-xs text-slate-500 py-4">
                Aucune demande d&apos;abonnement enregistrée pour le moment.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-3 pr-4 font-semibold">Utilisateur</th>
                      <th className="py-3 pr-4 font-semibold">Formule demandée</th>
                      <th className="py-3 pr-4 font-semibold">Précision</th>
                      <th className="py-3 pr-4 font-semibold">Statut</th>
                      <th className="py-3 text-right font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {allRequests.map((req) => (
                      <tr key={req.id}>
                        <td className="py-3.5 pr-4">
                          <div className="font-bold text-slate-900">{req.userName}</div>
                          <div className="text-slate-500">{req.userEmail}</div>
                        </td>
                        <td className="py-3.5 pr-4">
                          <div className="font-semibold text-slate-800">{req.planName}</div>
                          <div className="text-slate-500 tabular-nums">
                            {BILLING_CYCLE_LABELS[req.billingCycle]} · {req.priceLabel}
                          </div>
                        </td>
                        <td className="py-3.5 pr-4 text-slate-600 max-w-xs truncate">
                          {req.note || '—'}
                        </td>
                        <td className="py-3.5 pr-4 font-semibold">
                          {req.status === 'pending' && (
                            <span className="text-amber-700">En attente</span>
                          )}
                          {req.status === 'approved' && (
                            <span className="text-emerald-700">Activé</span>
                          )}
                          {req.status === 'rejected' && (
                            <span className="text-rose-700">Refusé</span>
                          )}
                        </td>
                        <td className="py-3.5 text-right">
                          <div className="inline-flex items-center gap-2">
                            {req.status !== 'approved' && (
                              <button
                                type="button"
                                disabled={processingId === req.id}
                                onClick={() => void handleApproveRequest(req)}
                                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold whitespace-nowrap disabled:opacity-50"
                              >
                                Activer
                              </button>
                            )}
                            {req.status === 'pending' && (
                              <button
                                type="button"
                                disabled={processingId === req.id}
                                onClick={() => void handleRejectRequest(req)}
                                className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 font-semibold whitespace-nowrap disabled:opacity-50"
                              >
                                Refuser
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {allSubscriptions.length > 0 && (
              <div className="pt-4 border-t border-slate-100">
                <h3 className="text-sm font-bold text-slate-900 mb-3">
                  Comptes avec abonnement configuré ({allSubscriptions.length})
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500">
                        <th className="py-2.5 pr-4 font-semibold">Utilisateur</th>
                        <th className="py-2.5 pr-4 font-semibold">Forfait actif</th>
                        <th className="py-2.5 pr-4 font-semibold">Mis à jour</th>
                        <th className="py-2.5 text-right font-semibold">Modifier</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {allSubscriptions.map((sub) => (
                        <tr key={sub.userId}>
                          <td className="py-3 pr-4">
                            <div className="font-bold text-slate-900">{sub.userName}</div>
                            <div className="text-slate-500">{sub.userEmail}</div>
                          </td>
                          <td className="py-3 pr-4 font-semibold text-emerald-700">
                            {SUBSCRIPTION_PLANS.find((p) => p.id === sub.plan)?.name || sub.plan}
                          </td>
                          <td className="py-3 pr-4 text-slate-500 tabular-nums">
                            {new Date(sub.updatedAt).toLocaleDateString('fr-FR')}
                          </td>
                          <td className="py-3 text-right">
                            <select
                              value={sub.plan}
                              disabled={processingId === sub.userId}
                              onChange={(e) =>
                                void handleChangePlanDirect(sub, e.target.value as PlanId)
                              }
                              className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-800 text-xs font-semibold"
                            >
                              {SUBSCRIPTION_PLANS.map((p) => (
                                <option key={p.id} value={p.id}>
                                  {p.name}
                                </option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Pricing;
