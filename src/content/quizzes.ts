
import type { Quiz, LocalizedString, QuizQuestionOption } from '@/types/iks';
import { Droplet, Sprout, Trees, Recycle } from 'lucide-react';

const createPlaceholderQuizTranslations = (englishText: string, baseKey: string): LocalizedString => ({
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

const createPlaceholderOptions = (options: {id: string, en_text: string}[], baseKey: string): QuizQuestionOption[] => {
  return options.map(opt => ({
    id: opt.id,
    text: {
      en: opt.en_text,
      hi: `[hi] ${baseKey}.opt.${opt.id} - ${opt.en_text}`,
      bn: `[bn] ${baseKey}.opt.${opt.id} - ${opt.en_text}`,
      ta: `[ta] ${baseKey}.opt.${opt.id} - ${opt.en_text}`,
      te: `[te] ${baseKey}.opt.${opt.id} - ${opt.en_text}`,
      mr: `[mr] ${baseKey}.opt.${opt.id} - ${opt.en_text}`,
      gu: `[gu] ${baseKey}.opt.${opt.id} - ${opt.en_text}`,
      kn: `[kn] ${baseKey}.opt.${opt.id} - ${opt.en_text}`,
      ml: `[ml] ${baseKey}.opt.${opt.id} - ${opt.en_text}`,
      pa: `[pa] ${baseKey}.opt.${opt.id} - ${opt.en_text}`,
      ur: `[ur] ${baseKey}.opt.${opt.id} - ${opt.en_text}`,
    }
  }));
};

export const quizzes: Quiz[] = [
  {
    id: 'quiz-water',
    title: {
      en: 'Water Wisdom of IKS',
      hi: 'IKS का जल ज्ञान',
      bn: '[bn] Water Wisdom of IKS',
      ta: '[ta] Water Wisdom of IKS',
      te: '[te] Water Wisdom of IKS',
      mr: '[mr] Water Wisdom of IKS',
      gu: '[gu] Water Wisdom of IKS',
      kn: '[kn] Water Wisdom of IKS',
      ml: '[ml] Water Wisdom of IKS',
      pa: '[pa] Water Wisdom of IKS',
      ur: '[ur] Water Wisdom of IKS',
    },
    description: {
      en: 'Test your knowledge on traditional Indian water management techniques.',
      hi: 'पारंपरिक भारतीय जल प्रबंधन तकनीकों पर अपने ज्ञान का परीक्षण करें।',
      bn: '[bn] Test your knowledge...',
      ta: '[ta] Test your knowledge...',
      te: '[te] Test your knowledge...',
      mr: '[mr] Test your knowledge...',
      gu: '[gu] Test your knowledge...',
      kn: '[kn] Test your knowledge...',
      ml: '[ml] Test your knowledge...',
      pa: '[pa] Test your knowledge...',
      ur: '[ur] Test your knowledge...',
    },
    difficulty: 'Easy',
    points: 50,
    badgeId: 'water-saver',
    icon: Droplet,
    imagePath: 'https://placehold.co/600x400.png',
    imageHint: 'stepwell water',
    questions: [
      {
        id: 'q1',
        questionText: {
          en: 'What is a "Johad"?',
          hi: '"जोहड़" क्या है?',
          bn: '[bn] What is a "Johad"?',
          ta: '[ta] What is a "Johad"?',
          te: '[te] What is a "Johad"?',
          mr: '[mr] What is a "Johad"?',
          gu: '[gu] What is a "Johad"?',
          kn: '[kn] What is a "Johad"?',
          ml: '[ml] What is a "Johad"?',
          pa: '[pa] What is a "Johad"?',
          ur: '[ur] What is a "Johad"?',
        },
        options: [
          { id: 'a', text: { en: 'A type of crop', hi: 'एक प्रकार की फसल' } },
          { id: 'b', text: { en: 'A small earthen check dam', hi: 'एक छोटा मिट्टी का चेक डैम' } },
          { id: 'c', text: { en: 'A traditional song', hi: 'एक पारंपरिक गीत' } },
          { id: 'd', text: { en: 'A farming tool', hi: 'एक कृषि उपकरण' } },
        ],
        correctOptionId: 'b',
        explanation: {
          en: 'Johads are traditional earthen check dams used for rainwater harvesting and groundwater recharge, particularly in Rajasthan.',
          hi: 'जोहड़ पारंपरिक मिट्टी के चेक डैम हैं जिनका उपयोग वर्षा जल संचयन और भूजल पुनर्भरण के लिए किया जाता है, खासकर राजस्थान में।',
          bn: '[bn] Johads are traditional...',
          ta: '[ta] Johads are traditional...',
          te: '[te] Johads are traditional...',
          mr: '[mr] Johads are traditional...',
          gu: '[gu] Johads are traditional...',
          kn: '[kn] Johads are traditional...',
          ml: '[ml] Johads are traditional...',
          pa: '[pa] Johads are traditional...',
          ur: '[ur] Johads are traditional...',
        }
      },
      {
        id: 'q2',
        questionText: createPlaceholderQuizTranslations('Stepwells (Baolis) were primarily built for:', 'quiz-water.q2.text'),
        options: createPlaceholderOptions([
          { id: 'a', en_text: 'Religious ceremonies' },
          { id: 'b', en_text: 'Water storage and access' },
          { id: 'c', en_text: 'Underground palaces' },
          { id: 'd', en_text: 'Grain storage' },
        ], 'quiz-water.q2'),
        correctOptionId: 'b',
        explanation: createPlaceholderQuizTranslations('Stepwells were architecturally complex structures designed to ensure year-round water access in arid regions.', 'quiz-water.q2.expl')
      },
    ],
  },
  {
    id: 'quiz-agri',
    title: createPlaceholderQuizTranslations('Sustainable Farming with IKS', 'quiz-agri.title'),
    description: createPlaceholderQuizTranslations('Explore ancient Indian agricultural practices for modern sustainability.', 'quiz-agri.desc'),
    difficulty: 'Medium',
    points: 75,
    icon: Sprout,
    imagePath: 'https://placehold.co/600x400.png',
    imageHint: 'organic farming',
    questions: [
      {
        id: 'q1',
        questionText: createPlaceholderQuizTranslations('Which Indian state is recognized as the world\'s first fully organic state?', 'quiz-agri.q1.text'),
        options: createPlaceholderOptions([
          { id: 'a', en_text: 'Kerala' },
          { id: 'b', en_text: 'Punjab' },
          { id: 'c', en_text: 'Sikkim' },
          { id: 'd', en_text: 'Gujarat' },
        ], 'quiz-agri.q1'),
        correctOptionId: 'c',
        explanation: createPlaceholderQuizTranslations('Sikkim achieved this status by adopting organic farming practices across its entire agricultural land.', 'quiz-agri.q1.expl')
      },
    ],
  },
  // ... (Apply same placeholder pattern for other quizzes and their questions/options/explanations)
  {
    id: 'quiz-forest',
    title: createPlaceholderQuizTranslations('Sacred Groves & Conservation', 'quiz-forest.title'),
    description: createPlaceholderQuizTranslations('Learn about IKS approaches to forest and biodiversity protection.', 'quiz-forest.desc'),
    difficulty: 'Medium',
    points: 75,
    badgeId: 'iks-scholar',
    icon: Trees,
    imagePath: 'https://placehold.co/600x400.png',
    imageHint: 'sacred grove',
    questions: [
       {
        id: 'q1',
        questionText: createPlaceholderQuizTranslations('What is a \'sacred grove\' (Devrai) in Indian tradition?', 'quiz-forest.q1.text'),
        options: createPlaceholderOptions([
          { id: 'a', en_text: 'A place for annual village festivals' },
          { id: 'b', en_text: 'A protected forest patch revered by local communities' },
          { id: 'c', en_text: 'A community-managed water tank' },
          { id: 'd', en_text: 'A historical monument' },
        ], 'quiz-forest.q1'),
        correctOptionId: 'b',
        explanation: createPlaceholderQuizTranslations('Sacred groves are patches of forest dedicated to local deities or ancestral spirits, protected by communities, thus conserving biodiversity.', 'quiz-forest.q1.expl')
      },
    ],
  },
  {
    id: 'quiz-waste',
    title: createPlaceholderQuizTranslations('Zero Waste: An IKS Perspective', 'quiz-waste.title'),
    description: createPlaceholderQuizTranslations('Discover traditional Indian methods of resource management and waste reduction.', 'quiz-waste.desc'),
    difficulty: 'Easy',
    points: 50,
    icon: Recycle,
    imagePath: 'https://placehold.co/600x400.png',
    imageHint: 'upcycled crafts',
    questions: [
       {
        id: 'q1',
        questionText: createPlaceholderQuizTranslations('Which of these is a traditional use of cow dung in India, promoting a circular economy?', 'quiz-waste.q1.text'),
        options: createPlaceholderOptions([
          { id: 'a', en_text: 'As fuel (dung cakes)' },
          { id: 'b', en_text: 'As manure for farming' },
          { id: 'c', en_text: 'As a plaster for walls' },
          { id: 'd', en_text: 'All of the above' },
        ], 'quiz-waste.q1'),
        correctOptionId: 'd',
        explanation: createPlaceholderQuizTranslations('Cow dung has been traditionally used in multiple ways, showcasing resourcefulness and zero-waste principles.', 'quiz-waste.q1.expl')
      },
    ],
  },
];
