
import type { LucideIcon } from 'lucide-react';
import { z } from 'zod';

export interface Tip {
  id: string;
  title: string;
  content: string;
  iksPrinciple: string;
  date: string;
  icon: LucideIcon;
}

export interface QuizQuestion {
  id:string;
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
  maxResults: z.number().optional().default(10).describe('Maximum number of results to return.'),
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
export type ChaturangaPieceSymbol = '♔' | '♕' | '♖' | '♗' | '♘' | '♙' | '♚' | '♛' | '♜' | '♝' | '♞' | '♟︎';
export type ChaturangaPieceName = 'King' | 'Queen' | 'Chariot' | 'Elephant' | 'Horse' | 'Pawn'; // Queen is Mantri, Elephant is Bishop-like, Chariot is Rook
export type ChaturangaPlayerColor = 'White' | 'Black';

export interface ChaturangaPiece {
  name: ChaturangaPieceName;
  color: ChaturangaPlayerColor;
  symbol: ChaturangaPieceSymbol;
  hasMoved?: boolean; // For pawn's first move, king/rook castling if implemented
}

export type ChaturangaSquare = ChaturangaPiece | null;
export type ChaturangaBoardState = ChaturangaSquare[][];
export type ChaturangaPosition = { r: number; c: number };

// Dash Guti Game Specific Types
export type DashGutiPlayer = 'X' | 'O'; // Player X (human), Player O (AI or second player)
export type DashGutiCell = DashGutiPlayer | null;
// export type DashGutiBoard = DashGutiCell[]; // Array of 21 cells - No longer a simple array

export interface DashGutiMove {
  from: number; // point index
  to: number; // point index
  isCapture: boolean;
  capturedPieceIndex?: number; // point index of the piece being captured
}

// Chaupar (Pachisi) Game Specific Types
export interface ChauparPawn {
  id: number; // 0-3
  position: number; // -1 for home, -2 for completed, 0 to PATH_LENGTH-1 for on board track
  color: string; // e.g., 'bg-red-500'
}

export interface ChauparPlayer {
  id: number; // 0 for Player 1, 1 for Player 2
  name: string;
  pawns: ChauparPawn[];
  completedPawns: number;
  startSquareOnTrack: number; // The square index on the common track where this player's specific path begins
  homeExitSquare: number; // The square on their path that represents exiting home and starting the main journey
  color: string; // e.g., 'bg-red-500'
  textColor: string; // e.g., 'text-white'
}

    