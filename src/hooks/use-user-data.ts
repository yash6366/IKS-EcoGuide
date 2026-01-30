
'use client';

import { useState, useEffect, useCallback } from 'react';
import type { UserProfile, Badge } from '@/types/iks';
import { badges as allBadges } from '@/content/badges';
import { db } from '@/lib/firebase';
import { doc, getDoc, setDoc, updateDoc, arrayUnion } from 'firebase/firestore';
import { useAuth } from '@/contexts/AuthContext';
import { format, subDays, isSameDay } from 'date-fns';

export function useUserData() {
  const { user } = useAuth();
  const [userData, setUserData] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isChallengeCompletedToday, setIsChallengeCompletedToday] = useState(false);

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
          const data = userDoc.data() as UserProfile;
          setUserData(data);
          const today = new Date();
          const lastDate = data.lastChallengeDate ? new Date(data.lastChallengeDate) : null;
          setIsChallengeCompletedToday(!!lastDate && isSameDay(today, lastDate));
        } else {
          const newUserProfile: UserProfile = {
            name: user.displayName || 'Eco Warrior',
            email: user.email || '',
            points: 0,
            completedQuizzes: [],
            earnedBadges: [],
            dailyChallengeStreak: 0,
            lastChallengeDate: '',
          };
          try {
            await setDoc(userDocRef, newUserProfile);
            setUserData(newUserProfile);
            setIsChallengeCompletedToday(false);
          } catch (error) {
            console.error("Error creating user profile:", error);
          }
        }
        setIsLoading(false);
    };

    fetchUserData();
  }, [user?.uid]); 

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
  
  const completeDailyChallenge = useCallback(async () => {
    if (!user || !userData || isChallengeCompletedToday) return null;

    const today = new Date();
    const todayStr = format(today, 'yyyy-MM-dd');
    const yesterdayStr = format(subDays(today, 1), 'yyyy-MM-dd');

    let newStreak = 1;
    if (userData.lastChallengeDate === yesterdayStr) {
        newStreak = userData.dailyChallengeStreak + 1;
    }

    const pointsEarned = 10;
    const newPoints = userData.points + pointsEarned;

    const userDocRef = doc(db, 'users', user.uid);
    await updateDoc(userDocRef, {
        dailyChallengeStreak: newStreak,
        points: newPoints,
        lastChallengeDate: todayStr
    });

    setUserData(prev => prev ? {
        ...prev,
        dailyChallengeStreak: newStreak,
        points: newPoints,
        lastChallengeDate: todayStr
    } : null);

    setIsChallengeCompletedToday(true);
    
    return { pointsEarned, newStreak };

  }, [user, userData, isChallengeCompletedToday]);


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
    isLoading,
    isChallengeCompletedToday,
    completeDailyChallenge,
  };
}
