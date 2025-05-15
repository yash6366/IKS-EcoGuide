import type { LucideIcon } from 'lucide-react';

export interface Tip {
  id: string;
  title: string;
  content: string;
  iksPrinciple: string;
  date: string; 
  icon: LucideIcon;
}

export interface QuizQuestion {
  id: string;
  questionText: string;
  options: { id: string; text: string }[];
  correctOptionId: string;
  explanation?: string;
}

export interface Quiz {
  id: string;
  title: string;
  description: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  questions: QuizQuestion[];
  points: number;
  badgeId?: string;
  icon: LucideIcon;
  imagePath?: string;
  imageHint?: string;
}

export interface LearningModule {
  id: string;
  title: string;
  category: string;
  type: 'article' | 'video';
  content: string; // Markdown for article, or video URL
  summary: string;
  estimatedTime: string;
  icon: LucideIcon;
  imagePath?: string;
  imageHint?: string;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: LucideIcon;
  color: string; 
}

export interface UserProfile {
  name: string;
  points: number;
  completedQuizzes: string[];
  earnedBadges: string[];
  dailyChallengeStreak: number;
}
