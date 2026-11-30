export type Category = 'BAC 1' | 'BAC 2' | 'BAC 3' | 'P 1' | 'P 2';

export interface Course {
  id: string;
  title: string;
  category: Category;
  subcategory: string;
  preamble: string;
  definition: string;
  explanation: string;
  examples: string[];
  summary: string;
  quiz: QuizQuestion[];
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface Drug {
  id: string;
  name: string;
  class: string;
  mechanism: string;
  indications: string;
  dosage: string;
  sideEffects: string;
  contraindications: string;
  interactions: string;
  form: string;
  imageUrl?: string;
}

export interface ClinicalCase {
  id: string;
  title: string;
  specialty: string;
  patientHistory: string;
  symptoms: string;
  questions: string[];
  solution: string;
}

export interface RevisionCard {
  id: string;
  title: string;
  content: string;
  mnemonics?: string;
}

export interface CourseVisit {
  id?: string;
  userId: string;
  userEmail: string;
  userName: string;
  userPhotoUrl: string;
  courseId: string;
  courseTitle: string;
  visitedAt: string;
}

export type NotificationType = 'revision_reminder' | 'new_course' | 'new_quiz' | 'administrative';

export interface AcademicNotification {
  id?: string;
  type: NotificationType;
  title: string;
  content: string;
  courseId?: string;
  courseTitle?: string;
  createdBy: string;
  createdAt: string;
  sendEmail: boolean;
}

export type PlanId = 'free' | 'student_pro' | 'excellence' | 'institution';
export type BillingCycle = 'monthly' | 'quarterly' | 'annual';

export interface SubscriptionPlan {
  id: PlanId;
  name: string;
  tagline: string;
  audience: string;
  recommended?: boolean;
  isFree?: boolean;
  pricing: {
    monthly: { amount: number | null; label: string; periodLabel: string };
    quarterly: { amount: number | null; label: string; periodLabel: string; savings?: string };
    annual: { amount: number | null; label: string; periodLabel: string; savings?: string };
  };
  features: string[];
  ctaLabel: string;
}

export interface UserSubscription {
  id?: string;
  userId: string;
  userEmail: string;
  userName: string;
  plan: PlanId;
  billingCycle: BillingCycle;
  status: 'active' | 'expired';
  activatedBy: string;
  updatedAt: string;
}

export interface SubscriptionRequest {
  id?: string;
  userId: string;
  userEmail: string;
  userName: string;
  planId: Exclude<PlanId, 'free'>;
  planName: string;
  billingCycle: BillingCycle;
  priceLabel: string;
  whatsappPhone: string;
  note: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

