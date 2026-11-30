import { BillingCycle, PlanId, SubscriptionPlan } from '../types';

export const WHATSAPP_NUMBER_RAW = '243995435780';
export const WHATSAPP_NUMBER_DISPLAY = '+243 995 435 780';
export const ADMIN_EMAIL = 'christianhimbazwa@gmail.com';

export const SOCIAL_LINKS = {
  facebook: 'https://facebook.com/christianhimbazwa',
  twitter: 'https://twitter.com/christianhimb',
  linkedin: 'https://linkedin.com/in/christianhimbazwa',
  github: 'https://github.com/christianhimbazwa',
};

export const PLAN_RANK: Record<PlanId, number> = {
  free: 0,
  student_pro: 1,
  excellence: 2,
  institution: 3,
};

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'free',
    name: 'Découverte',
    tagline: 'Pour explorer la plateforme et réviser les bases.',
    audience: 'Accès initial gratuit',
    isFree: true,
    pricing: {
      monthly: { amount: 0, label: '0 $', periodLabel: 'par mois' },
      quarterly: { amount: 0, label: '0 $', periodLabel: 'par trimestre' },
      annual: { amount: 0, label: '0 $', periodLabel: 'par an' },
    },
    features: [
      'Cours fondamentaux (BAC 1, BAC 2 et BAC 3)',
      'Dictionnaire complet des médicaments essentiels',
      'Console d\'interactions médicamenteuses',
      'Cas cliniques de démonstration & suivi XP',
    ],
    ctaLabel: 'Version actuelle',
  },
  {
    id: 'student_pro',
    name: 'Étudiant Pro',
    tagline: 'Tout le programme universitaire jusqu\'en P1 & P2.',
    audience: 'Étudiants en Pharmacie',
    recommended: true,
    pricing: {
      quarterly: { amount: 2.5, label: '2,5 $', periodLabel: 'par trimestre' },
      monthly: { amount: 1, label: '1 $', periodLabel: 'par mois' },
      annual: { amount: 8, label: '8 $', periodLabel: 'par an', savings: '-20%' },
    },
    features: [
      'Tous les cours complets (BAC 1 à P2 inclus)',
      'Fiches de révision IA & mnémotechniques illimitées',
      'Quiz d\'entraînement complets & classement officiel',
      'Générateur de cas cliniques sur mesure par IA',
      'Accès hors-ligne complet (Mode PWA)',
    ],
    ctaLabel: 'Payer via WhatsApp',
  },
  {
    id: 'excellence',
    name: 'Excellence Officine',
    tagline: 'Maîtrise clinique avancée & laboratoire IA illimité.',
    audience: 'Internes & Pharmaciens',
    pricing: {
      quarterly: { amount: 5, label: '5 $', periodLabel: 'par trimestre' },
      monthly: { amount: 2, label: '2 $', periodLabel: 'par mois' },
      annual: { amount: 16, label: '16 $', periodLabel: 'par an', savings: '-20%' },
    },
    features: [
      'Tout le forfait Étudiant Pro inclus',
      'Laboratoire de simulation moléculaire & IA illimité',
      'Cas cliniques complexes & urgences officinales',
      'Badge Membre Excellence & suivi personnalisé',
      'Support prioritaire direct avec l\'équipe',
    ],
    ctaLabel: 'Payer via WhatsApp',
  },
  {
    id: 'institution',
    name: 'Faculté & Officine',
    tagline: 'Licences multi-comptes pour universités et équipes.',
    audience: 'Établissements & Groupes (B2B2C)',
    pricing: {
      quarterly: { amount: 15, label: '15 $', periodLabel: 'par trimestre' },
      monthly: { amount: 6, label: '6 $', periodLabel: 'par mois' },
      annual: { amount: 48, label: '48 $', periodLabel: 'par an', savings: '-20%' },
    },
    features: [
      '10 à 100+ comptes étudiants ou préparateurs',
      'Tableau de bord de suivi des visites et scores',
      'Diffusion d\'annonces académiques dédiées',
      'Facturation institutionnelle & accompagnement',
    ],
    ctaLabel: 'Demander sur WhatsApp',
  },
];

export const BILLING_CYCLE_LABELS: Record<BillingCycle, string> = {
  monthly: 'Mensuel',
  quarterly: 'Trimestriel',
  annual: 'Annuel',
};

export function buildWhatsAppMessage({
  planName,
  billingCycle,
  priceLabel,
  userEmail,
  userName,
  customNote,
}: {
  planName: string;
  billingCycle: BillingCycle;
  priceLabel: string;
  userEmail?: string | null;
  userName?: string | null;
  customNote?: string;
}): string {
  const lines = [
    `Bonjour, je souhaite payer et obtenir des informations pour la version payante PharmaLearn :`,
    `• Offre choisie : ${planName} (${BILLING_CYCLE_LABELS[billingCycle]} - ${priceLabel})`,
    userName ? `• Nom : ${userName}` : null,
    userEmail ? `• Email du compte : ${userEmail}` : null,
    customNote?.trim() ? `• Précision : ${customNote.trim()}` : null,
    `Merci de m'indiquer les modalités de paiement pour activer mon accès.`,
  ].filter(Boolean);

  return lines.join('\n');
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER_RAW}?text=${encodeURIComponent(message)}`;
}
