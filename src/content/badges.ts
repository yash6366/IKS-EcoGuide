
import type { Badge, LocalizedString } from '@/types/iks';
import { Leaf, Droplet, Sun, Award, Zap } from 'lucide-react';

const createPlaceholderBadgeTranslations = (englishText: string, baseKey: string): LocalizedString => ({
  en: englishText,
  hi: `[hi] ${baseKey} - ${englishText}`,
  bn: `[bn] ${baseKey} - ${englishText}`,
  ta: `[ta] ${baseKey} - ${englishText}`,
  te: `[te] ${baseKey} - ${englishText}`,
  mr: `[mr] ${baseKey} - ${englishText}`,
  gu: `[gu] ${baseKey} - ${englishText}`,
  kn: `[kn] ${baseKey} - ${englishText}`,
  ml: `[ml] ${baseKey} - ${englishText}`,
  pa: `[pa] ${baseKey} - ${englishText}`,
  ur: `[ur] ${baseKey} - ${englishText}`,
});

export const badges: Badge[] = [
  {
    id: 'beginner-eco',
    name: {
      en: 'Eco Starter',
      hi: 'इको स्टार्टर',
      bn: '[bn] Eco Starter',
      ta: '[ta] Eco Starter',
      te: '[te] Eco Starter',
      mr: '[mr] Eco Starter',
      gu: '[gu] Eco Starter',
      kn: '[kn] Eco Starter',
      ml: '[ml] Eco Starter',
      pa: '[pa] Eco Starter',
      ur: '[ur] Eco Starter',
    },
    description: {
      en: 'Completed your first quiz!',
      hi: 'अपनी पहली प्रश्नोत्तरी पूरी की!',
      bn: '[bn] Completed your first quiz!',
      ta: '[ta] Completed your first quiz!',
      te: '[te] Completed your first quiz!',
      mr: '[mr] Completed your first quiz!',
      gu: '[gu] Completed your first quiz!',
      kn: '[kn] Completed your first quiz!',
      ml: '[ml] Completed your first quiz!',
      pa: '[pa] Completed your first quiz!',
      ur: '[ur] Completed your first quiz!',
    },
    icon: Leaf,
    color: 'text-green-500',
  },
  {
    id: 'water-saver',
    name: createPlaceholderBadgeTranslations('Water Guardian', 'badge.water-saver.name'),
    description: createPlaceholderBadgeTranslations('Mastered the water conservation quiz.', 'badge.water-saver.desc'),
    icon: Droplet,
    color: 'text-blue-500',
  },
  {
    id: 'energy-expert',
    name: createPlaceholderBadgeTranslations('Energy Savvy', 'badge.energy-expert.name'),
    description: createPlaceholderBadgeTranslations('Aced the quiz on sustainable energy.', 'badge.energy-expert.desc'),
    icon: Sun,
    color: 'text-yellow-500',
  },
  {
    id: 'iks-scholar',
    name: createPlaceholderBadgeTranslations('IKS Scholar', 'badge.iks-scholar.name'),
    description: createPlaceholderBadgeTranslations('Completed 5 learning modules.', 'badge.iks-scholar.desc'),
    icon: Award,
    color: 'text-purple-500',
  },
  {
    id: 'quiz-master',
    name: createPlaceholderBadgeTranslations('Quiz Master', 'badge.quiz-master.name'),
    description: createPlaceholderBadgeTranslations('Completed all available quizzes.', 'badge.quiz-master.desc'),
    icon: Zap,
    color: 'text-red-500',
  },
];
