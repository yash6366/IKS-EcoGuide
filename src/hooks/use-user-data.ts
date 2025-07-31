import { useState, useEffect, useCallback } from 'react';
import type { UserProfile, Badge } from '@/types/iks';
import { badges as allBadges } from '@/content/badges';
import { db } from '@/lib/firebase';
import { doc, getDoc, setDoc, updateDoc, arrayUnion } from 'firebase/firestore';
import { useAuth } from '@/contexts/AuthContext'; // Import useAuth

export function useUserData() {
  const { user } = useAuth(); // Get user from AuthContext
  const [userData, setUserData] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUserData = useCallback(async () => {
    if (!user) {
      setUserData(null);
      setIsLoading(false);
      return;
    }
    
    setIsLoading(true);
    const userDocRef = doc(db, 'users', user.uid); // Use user's UID
    const userDoc = await getDoc(userDocRef);

    if (userDoc.exists()) {
      setUserData(userDoc.data() as UserProfile);
    } else {
      // Create a new user profile if it doesn't exist
      const newUserProfile: UserProfile = {
        name: user.displayName || 'Eco Warrior',
        email: user.email || '',
        points: 0,
        completedQuizzes: [],
        earnedBadges: [],
        dailyChallengeStreak: 0,
      };
      await setDoc(userDocRef, newUserProfile);
      setUserData(newUserProfile);
    }
    setIsLoading(false);
  }, [user]);

  useEffect(() => {
    fetchUserData();
  }, [fetchUserData]);

  const updateUserProfile = useCallback(async (updatedData: Partial<UserProfile>) => {
    if (!user) return;
    const userDocRef = doc(db, 'users', user.uid);
    await updateDoc(userDocRef, updatedData);
    setUserData(prevData => (prevData ? { ...prevData, ...updatedData } : null));
  }, [user]);

  const addPoints = useCallback((pointsToAdd: number) => {
    if (userData) {
      updateUserProfile({ points: userData.points + pointsToAdd });
    }
  }, [userData, updateUserProfile]);

  const completeQuiz = useCallback(async (quizId: string, badgeId?: string) => {
    if (!userData || !user) return;
    
    const userDocRef = doc(db, 'users', user.uid);

    const updates: any = { // Use 'any' to handle arrayUnion
      completedQuizzes: arrayUnion(quizId),
    };
    
    if (badgeId) {
      updates.earnedBadges = arrayUnion(badgeId);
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
  }, [userData, user]);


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
