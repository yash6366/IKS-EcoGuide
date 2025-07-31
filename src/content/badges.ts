import type { Badge } from '@/types/iks';
import { Leaf, Sprout, Droplets, Recycle, Mountain, Sun, BookOpen, Wind } from 'lucide-react';

export const badges: Badge[] = [
  {
    id: 'water-warrior',
    name: { en: 'Water Warrior', hi: 'जल योद्धा' },
    description: { en: 'Completed the quiz on traditional water conservation.', hi: 'पारंपरिक जल संरक्षण पर प्रश्नोत्तरी पूरी की।' },
    icon: Droplets,
    color: 'text-blue-500',
  },
  {
    id: 'forest-friend',
    name: { en: 'Forest Friend', hi: 'वन मित्र' },
    description: { en: 'Mastered the quiz on sacred groves and forest conservation.', hi: 'पवित्र उपवनों और वन संरक्षण पर प्रश्नोत्तरी में महारत हासिल की।' },
    icon: Sprout,
    color: 'text-green-600',
  },
  {
    id: 'waste-wizard',
    name: { en: 'Waste Wizard', hi: 'अपशिष्ट जादूगर' },
    description: { en: 'Aced the quiz on circular economy and waste reduction.', hi: 'चक्रीय अर्थव्यवस्था और अपशिष्ट न्यूनीकरण पर प्रश्नोत्तरी में उत्कृष्ट प्रदर्शन किया।' },
    icon: Recycle,
    color: 'text-gray-500',
  },
  {
    id: 'agri-expert',
    name: { en: 'Agri-Expert', hi: 'कृषि-विशेषज्ञ' },
    description: { en: 'Passed the quiz on sustainable agriculture practices.', hi: 'टिकाऊ कृषि पद्धतियों पर प्रश्नोत्तरी उत्तीर्ण की।' },
    icon: Leaf,
    color: 'text-lime-600',
  },
   {
    id: 'eco-philosopher',
    name: { en: 'Eco-Philosopher', hi: 'पारिस्थितिकी-दार्शनिक' },
    description: { en: 'Completed the quiz about IKS philosophies on nature.', hi: 'प्रकृति पर IKS दर्शन के बारे में प्रश्नोत्तरी पूरी की।' },
    icon: BookOpen,
    color: 'text-amber-600',
  },
   {
    id: 'solar-savant',
    name: { en: 'Solar Savant', hi: 'सौर पंडित' },
    description: { en: 'Demonstrated knowledge of traditional uses of solar energy.', hi: 'सौर ऊर्जा के पारंपरिक उपयोगों का ज्ञान प्रदर्शित किया।' },
    icon: Sun,
    color: 'text-yellow-500',
  },
];
