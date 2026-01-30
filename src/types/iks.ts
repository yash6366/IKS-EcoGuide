
import type { LucideIcon } from 'lucide-react';
import { z } from 'zod';

export type LanguageCode = 'en' | 'hi';

// Ensures English is always present as a fallback
export type LocalizedString = Partial<Record<LanguageCode, string>> & { en: string };

export interface Tip {
  id: string;
  title: LocalizedString;
  content: LocalizedString;
  iksPrinciple: LocalizedString;
  date: string; // Date itself is not typically localized in this data structure, formatting is a UI concern
  icon: LucideIcon;
}

export interface QuizQuestionOption {
  id: string;
  text: LocalizedString;
}

export interface QuizQuestion {
  id:string;
  questionText: LocalizedString;
  options: QuizQuestionOption[];
  correctOptionId: string;
  explanation?: LocalizedString;
}

export interface Quiz {
  id: string;
  title: LocalizedString;
  description: LocalizedString;
  difficulty: 'Easy' | 'Medium' | 'Hard'; // This might also be localized if needed, but keeping simple for now
  questions: QuizQuestion[];
  points: number;
  badgeId?: string;
  icon: LucideIcon;
  imagePath?: string;
  imageHint?: string; // Usually AI hints are English-based for image search APIs
}

export interface LearningModule {
  id: string;
  title: LocalizedString;
  category: LocalizedString;
  type: 'article' | 'video';
  content: LocalizedString; // For article type. Video URL might not be localized.
  summary: LocalizedString;
  estimatedTime: LocalizedString; // e.g., { en: "7 min read", hi: "७ मिनट पढ़ें" }
  icon: LucideIcon;
  imagePath?: string;
  imageHint?: string;
}

export interface Badge {
  id: string;
  name: LocalizedString;
  description: LocalizedString;
  icon: LucideIcon;
  color: string; // UI color, typically not localized
}

export interface UserProfile {
  name: string; // User's display name
  email: string; // User's email
  points: number;
  completedQuizzes: string[]; // IDs
  earnedBadges: string[]; // IDs
  dailyChallengeStreak: number;
  lastChallengeDate?: string;
}

export interface TraditionalGameInfo {
  id: string;
  name: LocalizedString;
  description: LocalizedString;
  icon: LucideIcon;
  imagePath?: string;
  imageHint?: string;
  purposeLearningOutcome: LocalizedString;
  iksConnection: LocalizedString;
  detailedContent?: LocalizedString;
}

// Sarp Rajju Game Specific Types
export interface SarpRajjuSquareData {
  devanagari: string; // This is script-specific, not a translation key in the same sense
  transliteration: string; // Usually to Latin/English for broader understanding
  category?: 'virtue' | 'vice' | 'loka' | 'goal' | 'neutral' | 'special-loka';
}

export interface SarpRajjuSquare {
  id: number;
  details?: SarpRajjuSquareData;
  isRopeStart?: number;
  isSnakeHead?: number;
}

export interface SarpRajjuPlayer {
  id: number;
  position: number;
  color: string;
  textColor?: string;
  name: string;
}

// Google Books API Types
export interface BookVolumeInfo {
  title: string;
  authors?: string[];
  publisher?: string;
  publishedDate?: string;
  description?: string;
  industryIdentifiers?: { type: string; identifier: string }[];
  pageCount?: number;
  categories?: string[];
  imageLinks?: {
    smallThumbnail?: string;
    thumbnail?: string;
  };
  previewLink?: string;
  infoLink?: string;
  canonicalVolumeLink?: string;
}

export interface BookItem {
  id: string;
  volumeInfo: BookVolumeInfo;
}

// Genkit Flow Schemas for Book Search
export const BookSearchInputSchema = z.object({
  query: z.string().describe('The search query for books (e.g., title, author, keywords).'),
  maxResults: z.number().optional().default(12).describe('Maximum number of results to return.'),
});
export type BookSearchInput = z.infer<typeof BookSearchInputSchema>;

const singleBookItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  authors: z.array(z.string()).optional(),
  description: z.string().optional(),
  thumbnail: z.string().optional(),
  previewLink: z.string().optional(),
  publishedDate: z.string().optional(),
});

export const BookSearchOutputSchema = z.object({
  items: z.array(singleBookItemSchema).optional(),
  totalItems: z.number().optional(),
  error: z.string().optional(),
});
export type BookSearchOutput = z.infer<typeof BookSearchOutputSchema>;
export type SingleBookDisplayItem = z.infer<typeof singleBookItemSchema>;

// Chaturanga Game Specific Types
export type ChaturangaPieceSymbol = '♔' | '♕' | '♖' | '♗' | '♘' | '♙' | '♚' | '♛' | '♜' | '♝' | '♞' | '♟︎' | '';
export type ChaturangaPieceName = 'King' | 'Queen' | 'Chariot' | 'Elephant' | 'Horse' | 'Pawn';
export type ChaturangaPlayerColor = 'White' | 'Black';

export interface ChaturangaPiece {
  name: ChaturangaPieceName;
  color: ChaturangaPlayerColor;
  symbol: ChaturangaPieceSymbol;
  hasMoved?: boolean;
}

export type ChaturangaSquare = ChaturangaPiece | null;
export type ChaturangaBoardState = ChaturangaSquare[][];
export type ChaturangaPosition = { r: number; c: number };

// Dash Guti Game Specific Types
export type DashGutiPlayer = 'X' | 'O';
export type DashGutiCell = DashGutiPlayer | null;

export interface DashGutiMove {
  from: number;
  to: number;
  isCapture: boolean;
  capturedPieceIndex?: number;
}

// Chaupar (Pachisi) Game Specific Types
export interface ChauparPawn {
  id: number;
  position: number; 
  completed: boolean;
  color: string; 
  canvasPos: { x: number, y: number }; 
}

export interface ChauparPlayer {
  id: number;
  name: LocalizedString; 
  pawns: ChauparPawn[];
  completedPawns: number;
  color: string;
  textColor: string;
}

export interface ChauparSquareDefinition {
    visualCol: number;
    visualRow: number;
    type: 'path' | 'charkoni' | 'empty' | 'safe-zone-placeholder';
    isSafe: boolean;
    x: number; // canvas x center
    y: number; // canvas y center
    visualIndex: number; // for easy lookup
}

export interface Location {
  id: string;
  name: LocalizedString;
  position: { lat: number; lng: number };
  type: 'historical' | 'game-origin' | 'ecological-landmark' | 'festival-site' | 'iks-research-center';
  description: LocalizedString;
  image?: string;
  dataAiHint?: string;
  link?: string;
  icon?: string;
}
