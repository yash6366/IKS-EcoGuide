import type { Quiz } from '@/types/iks';
import { Droplet, Sprout, Trees, Recycle } from 'lucide-react';

export const quizzes: Quiz[] = [
  {
    id: 'quiz-water',
    title: 'Water Wisdom of IKS',
    description: 'Test your knowledge on traditional Indian water management techniques.',
    difficulty: 'Easy',
    points: 50,
    badgeId: 'water-saver',
    icon: Droplet,
    imagePath: 'https://placehold.co/600x400.png',
    imageHint: 'stepwell water',
    questions: [
      {
        id: 'q1',
        questionText: 'What is a "Johad"?',
        options: [
          { id: 'a', text: 'A type of crop' },
          { id: 'b', text: 'A small earthen check dam' },
          { id: 'c', text: 'A traditional song' },
          { id: 'd', text: 'A farming tool' },
        ],
        correctOptionId: 'b',
        explanation: 'Johads are traditional earthen check dams used for rainwater harvesting and groundwater recharge, particularly in Rajasthan.'
      },
      {
        id: 'q2',
        questionText: 'Stepwells (Baolis) were primarily built for:',
        options: [
          { id: 'a', text: 'Religious ceremonies' },
          { id: 'b', text: 'Water storage and access' },
          { id: 'c', text: 'Underground palaces' },
          { id: 'd', text: 'Grain storage' },
        ],
        correctOptionId: 'b',
        explanation: 'Stepwells were architecturally complex structures designed to ensure year-round water access in arid regions.'
      },
    ],
  },
  {
    id: 'quiz-agri',
    title: 'Sustainable Farming with IKS',
    description: 'Explore ancient Indian agricultural practices for modern sustainability.',
    difficulty: 'Medium',
    points: 75,
    icon: Sprout,
    imagePath: 'https://placehold.co/600x400.png',
    imageHint: 'organic farming',
    questions: [
      {
        id: 'q1',
        questionText: 'Which Indian state is recognized as the world\'s first fully organic state?',
        options: [
          { id: 'a', text: 'Kerala' },
          { id: 'b', text: 'Punjab' },
          { id: 'c', text: 'Sikkim' },
          { id: 'd', text: 'Gujarat' },
        ],
        correctOptionId: 'c',
        explanation: 'Sikkim achieved this status by adopting organic farming practices across its entire agricultural land.'
      },
    ],
  },
  {
    id: 'quiz-forest',
    title: 'Sacred Groves & Conservation',
    description: 'Learn about IKS approaches to forest and biodiversity protection.',
    difficulty: 'Medium',
    points: 75,
    badgeId: 'iks-scholar',
    icon: Trees,
    imagePath: 'https://placehold.co/600x400.png',
    imageHint: 'sacred grove',
    questions: [
       {
        id: 'q1',
        questionText: 'What is a \'sacred grove\' (Devrai) in Indian tradition?',
        options: [
          { id: 'a', text: 'A place for annual village festivals' },
          { id: 'b', text: 'A protected forest patch revered by local communities' },
          { id: 'c', text: 'A community-managed water tank' },
          { id: 'd', text: 'A historical monument' },
        ],
        correctOptionId: 'b',
        explanation: 'Sacred groves are patches of forest dedicated to local deities or ancestral spirits, protected by communities, thus conserving biodiversity.'
      },
    ],
  },
  {
    id: 'quiz-waste',
    title: 'Zero Waste: An IKS Perspective',
    description: 'Discover traditional Indian methods of resource management and waste reduction.',
    difficulty: 'Easy',
    points: 50,
    icon: Recycle,
    imagePath: 'https://placehold.co/600x400.png',
    imageHint: 'upcycled crafts',
    questions: [
       {
        id: 'q1',
        questionText: 'Which of these is a traditional use of cow dung in India, promoting a circular economy?',
        options: [
          { id: 'a', text: 'As fuel (dung cakes)' },
          { id: 'b', text: 'As manure for farming' },
          { id: 'c', text: 'As a plaster for walls' },
          { id: 'd', text: 'All of the above' },
        ],
        correctOptionId: 'd',
        explanation: 'Cow dung has been traditionally used in multiple ways, showcasing resourcefulness and zero-waste principles.'
      },
    ],
  },
];
