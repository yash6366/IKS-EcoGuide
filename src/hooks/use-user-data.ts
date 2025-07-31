
'use client';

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

  useEffect(() => {
    const fetchUserData = async () => {
        if (!user) {
          setUserData(null);
          setIsLoading(false);
          return;
        }

        setIsLoading(true);
        const userDocRef = doc(db, 'users', user.uid);
        const userDoc = await getDoc(userDocRef);

        if (userDoc.exists()) {
          setUserData(userDoc.data() as UserProfile);
        } else {
          // This case handles a newly signed-up user.
          // The sign-up flow should ideally create this document.
          const newUserProfile: UserProfile = {
            name: user.displayName || 'Eco Warrior',
            email: user.email || '',
            points: 0,
            completedQuizzes: [],
            earnedBadges: [],
            dailyChallengeStreak: 0,
          };
          try {
            await setDoc(userDocRef, newUserProfile);
            setUserData(newUserProfile);
          } catch (error) {
            console.error("Error creating user profile:", error);
          }
        }
        setIsLoading(false);
    };

    fetchUserData();
  }, [user]); // Rerunning the effect only when the user object instance changes (login/logout)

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

    const updates: any = {
      completedQuizzes: arrayUnion(quizId),
    };
    
    if (badgeId && !userData.earnedBadges.includes(badgeId)) {
        updates.earnedBadges = arrayUnion(badgeId);
    }
    
    await updateDoc(userDocRef, updates);
    
    setUserData(prev => {
        if (!prev) return null;
        return {
            ...prev,
            completedQuizzes: [...new Set([...prev.completedQuizzes, quizId])],
            earnedBadges: badgeId && !prev.earnedBadges.includes(badgeId) ? [...prev.earnedBadges, badgeId] : prev.earnedBadges
        }
    });
  }, [userData, user]);

  const getEarnedBadgesDetails = useCallback((): Badge[] => {
    if (!userData) return [];
    return allBadges.filter(badge => userData.earnedBadges.includes(badge.id));
  }, [userData]);

  return { 
    userData, 
    updateUserProfile,
    addPoints,
    completeQuiz,
    getEarnedBadgesDetails,
    isLoading
  };
}
