import type { Badge } from '@/types/iks';
import { Leaf, Droplet, Sun, Award, Zap } from 'lucide-react';

export const badges: Badge[] = [
  {
    id: 'beginner-eco',
    name: 'Eco Starter',
    description: 'Completed your first quiz!',
    icon: Leaf,
    color: 'text-green-500',
  },
  {
    id: 'water-saver',
    name: 'Water Guardian',
    description: 'Mastered the water conservation quiz.',
    icon: Droplet,
    color: 'text-blue-500',
  },
  {
    id: 'energy-expert',
    name: 'Energy Savvy',
    description: 'Aced the quiz on sustainable energy.',
    icon: Sun,
    color: 'text-yellow-500',
  },
  {
    id: 'iks-scholar',
    name: 'IKS Scholar',
    description: 'Completed 5 learning modules.',
    icon: Award,
    color: 'text-purple-500',
  },
  {
    id: 'quiz-master',
    name: 'Quiz Master',
    description: 'Completed all available quizzes.',
    icon: Zap,
    color: 'text-red-500',
  },
];
