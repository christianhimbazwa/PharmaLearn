import React, { createContext, useContext, useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from './AuthContext';
import { ADMIN_EMAIL, PLAN_RANK } from '../constants/plans';
import { BillingCycle, PlanId, UserSubscription } from '../types';

interface UpgradeModalState {
  isOpen: boolean;
  planId: Exclude<PlanId, 'free'>;
  billingCycle: BillingCycle;
  reason?: string;
}

interface SubscriptionContextType {
  currentPlan: PlanId;
  subscription: UserSubscription | null;
  loadingPlan: boolean;
  isAdmin: boolean;
  hasAccess: (requiredPlan: PlanId) => boolean;
  modalState: UpgradeModalState;
  openUpgradeModal: (
    planId?: Exclude<PlanId, 'free'>,
    reason?: string,
    billingCycle?: BillingCycle
  ) => void;
  closeUpgradeModal: () => void;
}

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined);

export const SubscriptionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState<UserSubscription | null>(null);
  const [loadingPlan, setLoadingPlan] = useState<boolean>(true);
  const [modalState, setModalState] = useState<UpgradeModalState>({
    isOpen: false,
    planId: 'student_pro',
    billingCycle: 'quarterly',
  });

  const isAdmin = Boolean(user?.email && user.email === ADMIN_EMAIL);

  useEffect(() => {
    if (!user) {
      setSubscription(null);
      setLoadingPlan(false);
      return;
    }

    setLoadingPlan(true);
    const subRef = doc(db, 'user_subscriptions', user.uid);
    const unsubscribe = onSnapshot(
      subRef,
      (snapshot) => {
        if (snapshot.exists()) {
          setSubscription({ id: snapshot.id, ...(snapshot.data() as UserSubscription) });
        } else {
          setSubscription(null);
        }
        setLoadingPlan(false);
      },
      (error) => {
        console.warn('Subscription listener info:', error.message);
        setSubscription(null);
        setLoadingPlan(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  const currentPlan: PlanId = isAdmin
    ? 'excellence'
    : subscription && subscription.status === 'active'
    ? subscription.plan
    : 'free';

  const hasAccess = (requiredPlan: PlanId): boolean => {
    if (isAdmin) return true;
    return PLAN_RANK[currentPlan] >= PLAN_RANK[requiredPlan];
  };

  const openUpgradeModal = (
    planId: Exclude<PlanId, 'free'> = 'student_pro',
    reason?: string,
    billingCycle: BillingCycle = 'quarterly'
  ) => {
    setModalState({
      isOpen: true,
      planId,
      billingCycle,
      reason,
    });
  };

  const closeUpgradeModal = () => {
    setModalState((prev) => ({ ...prev, isOpen: false }));
  };

  return (
    <SubscriptionContext.Provider
      value={{
        currentPlan,
        subscription,
        loadingPlan,
        isAdmin,
        hasAccess,
        modalState,
        openUpgradeModal,
        closeUpgradeModal,
      }}
    >
      {children}
    </SubscriptionContext.Provider>
  );
};

export const useSubscription = () => {
  const context = useContext(SubscriptionContext);
  if (!context) {
    throw new Error('useSubscription must be used within a SubscriptionProvider');
  }
  return context;
};
