import { useState, useEffect, useCallback } from 'react';
import type { UserProfile, Badge } from '@/types/iks';
import { badges as allBadges } from '@/content/badges';
import { db } from '@/lib/firebase';
import { doc, getDoc, setDoc, updateDoc, arrayUnion } from 'firebase/firestore';

const MOCK_USER_ID = 'defaultUser';

export function useUserData() {
  const [userData, setUserData] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUserData = useCallback(async () => {
    setIsLoading(true);
    const userDocRef = doc(db, 'users', MOCK_USER_ID);
    const userDoc = await getDoc(userDocRef);

    if (userDoc.exists()) {
      setUserData(userDoc.data() as UserProfile);
    } else {
      // Create a new user profile if it doesn't exist
      const newUser: UserProfile = {
        name: 'Eco Warrior',
        points: 0,
        completedQuizzes: [],
        earnedBadges: [],
        dailyChallengeStreak: 0,
      };
      await setDoc(userDocRef, newUser);
      setUserData(newUser);
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    fetchUserData();
  }, [fetchUserData]);

  const updateUserProfile = useCallback(async (updatedData: Partial<UserProfile>) => {
    const userDocRef = doc(db, 'users', MOCK_USER_ID);
    await updateDoc(userDocRef, updatedData);
    setUserData(prevData => (prevData ? { ...prevData, ...updatedData } : null));
  }, []);

  const addPoints = useCallback((pointsToAdd: number) => {
    if (userData) {
      updateUserProfile({ points: userData.points + pointsToAdd });
    }
  }, [userData, updateUserProfile]);

  const completeQuiz = useCallback(async (quizId: string, badgeId?: string) => {
    if (!userData) return;
    
    const userDocRef = doc(db, 'users', MOCK_USER_ID);

    const updates: Partial<UserProfile> = {
      completedQuizzes: arrayUnion(quizId) as any,
    };
    
    if (badgeId) {
      updates.earnedBadges = arrayUnion(badgeId) as any;
    }
    
    await updateDoc(userDocRef, updates);
    
    // Manually update local state to reflect the change immediately
    setUserData(prev => {
        if (!prev) return null;
        return {
            ...prev,
            completedQuizzes: [...new Set([...prev.completedQuizzes, quizId])],
            earnedBadges: badgeId ? [...new Set([...prev.earnedBadges, badgeId])] : prev.earnedBadges
        }
    });
  }, [userData]);


  const getEarnedBadgesDetails = (): Badge[] => {
    if (!userData) return [];
    return allBadges.filter(badge => userData.earnedBadges.includes(badge.id));
  };

  return { 
    userData, 
    updateUserProfile,
    addPoints,
    completeQuiz,
    getEarnedBadgesDetails,
    isLoading
  };
}
