import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from './config';
import type { UserProgress } from '../types';

const progressRef = (uid: string) => doc(db, 'users', uid, 'data', 'progress');

export const loadUserProgress = async (uid: string): Promise<UserProgress | null> => {
  const snap = await getDoc(progressRef(uid));
  return snap.exists() ? (snap.data() as UserProgress) : null;
};

export const saveUserProgress = async (uid: string, progress: UserProgress): Promise<void> => {
  await setDoc(progressRef(uid), progress);
};
