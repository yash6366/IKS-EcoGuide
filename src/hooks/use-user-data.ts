import { useState, useEffect, useCallback } from 'react';
import type { UserProfile, Badge } from '@/types/iks';
import { badges as allBadges } from '@/content/badges';

const MOCK_USER_ID = 'defaultUser';

const getInitialUserData = (): UserProfile => {
  // In a real app, this would fetch from a server.
  // We return a default empty state.
  return {
    name: 'User',
    points: 0,
    completedQuizzes: [],
    earnedBadges: [],
    dailyChallengeStreak: 0,
  };
};

export function useUserData() {
  const [userData, setUserData] = useState<UserProfile | null>(null);

  useEffect(() => {
    // Simulating loading user data
    setUserData(getInitialUserData());
  }, []);

  const updateUserProfile = useCallback((updatedData: Partial<UserProfile>) => {
    setUserData(prevData => {
      if (!prevData) return null;
      const newData = { ...prevData, ...updatedData };
      // In a real app, you would also save this to your backend.
      // The localStorage part is removed as we are getting rid of mock/local persistence.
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
