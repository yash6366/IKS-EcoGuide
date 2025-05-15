import { useState, useEffect, useCallback } from 'react';
import type { UserProfile, Badge } from '@/types/iks';
import { badges as allBadges } from '@/content/badges';

const MOCK_USER_ID = 'defaultUser';

const getInitialUserData = (): UserProfile => {
  if (typeof window !== 'undefined') {
    const storedData = localStorage.getItem(`userData-${MOCK_USER_ID}`);
    if (storedData) {
      return JSON.parse(storedData);
    }
  }
  return {
    name: 'Eco Warrior',
    points: 120,
    completedQuizzes: ['quiz-water'],
    earnedBadges: ['beginner-eco'],
    dailyChallengeStreak: 3,
  };
};

export function useUserData() {
  const [userData, setUserData] = useState<UserProfile | null>(null);

  useEffect(() => {
    setUserData(getInitialUserData());
  }, []);

  const updateUserProfile = useCallback((updatedData: Partial<UserProfile>) => {
    setUserData(prevData => {
      if (!prevData) return null;
      const newData = { ...prevData, ...updatedData };
      if (typeof window !== 'undefined') {
        localStorage.setItem(`userData-${MOCK_USER_ID}`, JSON.stringify(newData));
      }
      return newData;
    });
  }, []);

  const addPoints = useCallback((pointsToAdd: number) => {
    updateUserProfile({ points: (userData?.points || 0) + pointsToAdd });
  }, [userData?.points, updateUserProfile]);

  const completeQuiz = useCallback((quizId: string, badgeId?: string) => {
    const newCompletedQuizzes = [...(userData?.completedQuizzes || [])];
    if (!newCompletedQuizzes.includes(quizId)) {
      newCompletedQuizzes.push(quizId);
    }

    const newEarnedBadges = [...(userData?.earnedBadges || [])];
    if (badgeId && !newEarnedBadges.includes(badgeId)) {
      newEarnedBadges.push(badgeId);
    }
    
    updateUserProfile({ 
      completedQuizzes: newCompletedQuizzes,
      earnedBadges: newEarnedBadges 
    });
  }, [userData?.completedQuizzes, userData?.earnedBadges, updateUserProfile]);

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
    isLoading: userData === null 
  };
}
