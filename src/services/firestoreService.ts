import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  addDoc,
  query, 
  where,
  onSnapshot 
} from 'firebase/firestore';
import { db, auth } from '../lib/firebase';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  const errorMessage = JSON.stringify(errInfo);
  console.error('Firestore Error: ', errorMessage);
  throw new Error(errorMessage);
}

export const getCollection = async <T>(path: string) => {
  try {
    const querySnapshot = await getDocs(collection(db, path));
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as (T & { id: string })[];
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
};

export const getDocument = async <T>(path: string, id: string) => {
  try {
    const docSnap = await getDoc(doc(db, path, id));
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as T & { id: string };
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `${path}/${id}`);
  }
};

export const writeDocument = async (path: string, id: string, data: any) => {
  try {
    await setDoc(doc(db, path, id), data);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${path}/${id}`);
  }
};

export const logCourseVisit = async (userId: string, userEmail: string, userName: string, userPhotoUrl: string, courseId: string, courseTitle: string) => {
  try {
    const sanitizeCourseId = courseId.replace(/[^\w\s-]/g, '').replace(/\s+/g, '-').toLowerCase();
    const docId = `${userId}_${sanitizeCourseId}`;
    const visitedAt = new Date().toISOString();
    
    await setDoc(doc(db, 'course_visits', docId), {
      userId,
      userEmail,
      userName: userName || userEmail.split('@')[0],
      userPhotoUrl,
      courseId,
      courseTitle,
      visitedAt
    });
  } catch (error) {
    console.error('Error logging course visit: ', error);
  }
};

export const getCourseVisits = async (courseId?: string) => {
  try {
    const querySnapshot = await getDocs(collection(db, 'course_visits'));
    const visits = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as any[];
    
    // Sort by visitedAt descending
    const sorted = visits.sort((a, b) => new Date(b.visitedAt).getTime() - new Date(a.visitedAt).getTime());
    
    if (courseId) {
      return sorted.filter(v => v.courseId === courseId);
    }
    return sorted;
  } catch (error) {
    console.error('Error getting course visits:', error);
    return [];
  }
};

export const submitQuizScore = async (
  userId: string,
  userEmail: string,
  userName: string,
  userPhotoUrl: string,
  courseId: string,
  courseTitle: string,
  score: number,
  total: number
) => {
  try {
    const sanitizeCourseId = courseId.replace(/[^\w\s-]/g, '').replace(/\s+/g, '-').toLowerCase();
    const docId = `${userId}_${sanitizeCourseId}`;
    const percentage = Math.round((score / total) * 100);
    const submittedAt = new Date().toISOString();
    
    await setDoc(doc(db, 'quiz_scores', docId), {
      userId,
      userEmail,
      userName: userName || userEmail.split('@')[0],
      userPhotoUrl,
      courseId,
      courseTitle,
      score,
      total,
      percentage,
      submittedAt
    });
  } catch (error) {
    console.error('Error submitting quiz score: ', error);
  }
};

export const getQuizScores = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, 'quiz_scores'));
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as any[];
  } catch (error) {
    console.error('Error getting quiz scores:', error);
    return [];
  }
};

export const createAcademicNotification = async (notificationData: any) => {
  try {
    const docRef = await addDoc(collection(db, 'academic_notifications'), {
      ...notificationData,
      createdAt: new Date().toISOString()
    });
    return docRef.id;
  } catch (error) {
    console.error('Error creating academic notification:', error);
    throw error;
  }
};

export const getAcademicNotifications = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, 'academic_notifications'));
    const notifications = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as any[];
    // Sort newly created first
    return notifications.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (error) {
    console.error('Error getting academic notifications:', error);
    return [];
  }
};

export const deleteAcademicNotification = async (id: string) => {
  try {
    await deleteDoc(doc(db, 'academic_notifications', id));
  } catch (error) {
    console.error('Error deleting academic notification:', error);
    throw error;
  }
};

export const submitFeedback = async (feedbackData: any) => {
  const path = 'feedbacks';
  try {
    const docRef = await addDoc(collection(db, path), {
      ...feedbackData,
      submittedAt: new Date().toISOString()
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
};

export const getFeedbacks = async () => {
  const path = 'feedbacks';
  try {
    const querySnapshot = await getDocs(collection(db, path));
    const feedbacks = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as any[];
    return feedbacks.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
};

export const deleteFeedback = async (id: string) => {
  const path = `feedbacks/${id}`;
  try {
    await deleteDoc(doc(db, 'feedbacks', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
};

export const createSubscriptionRequest = async (requestData: {
  userId: string;
  userEmail: string;
  userName: string;
  planId: 'student_pro' | 'excellence' | 'institution';
  planName: string;
  billingCycle: 'monthly' | 'quarterly' | 'annual';
  priceLabel: string;
  whatsappPhone: string;
  note: string;
}) => {
  const path = 'subscription_requests';
  try {
    const docRef = await addDoc(collection(db, path), {
      ...requestData,
      status: 'pending',
      createdAt: new Date().toISOString(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
};

export const getUserSubscriptionRequests = async (userId: string) => {
  const path = 'subscription_requests';
  try {
    const q = query(collection(db, path), where('userId', '==', userId));
    const snap = await getDocs(q);
    const items = snap.docs.map(d => ({ id: d.id, ...d.data() })) as any[];
    return items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (error) {
    console.error('Error getting user subscription requests:', error);
    return [];
  }
};

export const getAllSubscriptionRequests = async () => {
  const path = 'subscription_requests';
  try {
    const snap = await getDocs(collection(db, path));
    const items = snap.docs.map(d => ({ id: d.id, ...d.data() })) as any[];
    return items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (error) {
    console.error('Error getting all subscription requests:', error);
    return [];
  }
};

export const getAllUserSubscriptions = async () => {
  const path = 'user_subscriptions';
  try {
    const snap = await getDocs(collection(db, path));
    const items = snap.docs.map(d => ({ id: d.id, ...d.data() })) as any[];
    return items.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  } catch (error) {
    console.error('Error getting all user subscriptions:', error);
    return [];
  }
};

export const activateUserSubscription = async (params: {
  targetUserId: string;
  userEmail: string;
  userName: string;
  plan: 'free' | 'student_pro' | 'excellence' | 'institution';
  billingCycle: 'monthly' | 'quarterly' | 'annual';
  activatedBy: string;
  requestId?: string;
  requestData?: any;
}) => {
  const { targetUserId, userEmail, userName, plan, billingCycle, activatedBy, requestId, requestData } = params;
  const subPath = `user_subscriptions/${targetUserId}`;
  try {
    await setDoc(doc(db, 'user_subscriptions', targetUserId), {
      userId: targetUserId,
      userEmail,
      userName,
      plan,
      billingCycle,
      status: 'active',
      activatedBy,
      updatedAt: new Date().toISOString(),
    });

    if (requestId && requestData) {
      await updateDoc(doc(db, 'subscription_requests', requestId), {
        status: 'approved',
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, subPath);
  }
};

export const rejectSubscriptionRequest = async (requestId: string) => {
  const path = `subscription_requests/${requestId}`;
  try {
    await updateDoc(doc(db, 'subscription_requests', requestId), {
      status: 'rejected',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
};

