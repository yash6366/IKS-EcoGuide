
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

export interface TraditionalGameInfo {
  id: string;
  name: string;
  description: string; // Short description for the card
  icon: LucideIcon;
  imagePath?: string;
  imageHint?: string;
  purposeLearningOutcome: string; // From user's table
  iksConnection: string; // From user's table
  detailedContent?: string; // For the detail page - rules, history etc.
}

// Sarp Rajju Game Specific Types
export interface SarpRajjuSquareData {
  devanagari: string;
  transliteration: string;
  category?: 'virtue' | 'vice' | 'loka' | 'goal' | 'neutral' | 'special-loka'; // For styling
}

export interface SarpRajjuSquare {
  id: number;
  details?: SarpRajjuSquareData;
  isRopeStart?: number; // End of rope
  isSnakeHead?: number; // Tail of snake
}

export interface SarpRajjuPlayer {
  id: number;
  position: number;
  color: string; // For UI representation
  textColor?: string;
}

