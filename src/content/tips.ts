
import type { Tip, LocalizedString } from '@/types/iks';
import { Lightbulb, Droplet, Recycle, Sprout, Wind } from 'lucide-react';
import { format } from 'date-fns';

const createPlaceholderTranslations = (englishText: string, baseKey: string): LocalizedString => ({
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

export const dailyTips: Tip[] = [
  {
    id: 'tip1',
    title: {
      en: 'Rainwater Harvesting',
      hi: 'वर्षा जल संचयन',
      bn: '[bn] Rainwater Harvesting',
      ta: '[ta] Rainwater Harvesting',
      te: '[te] Rainwater Harvesting',
      mr: '[mr] Rainwater Harvesting',
      gu: '[gu] Rainwater Harvesting',
      kn: '[kn] Rainwater Harvesting',
      ml: '[ml] Rainwater Harvesting',
      pa: '[pa] Rainwater Harvesting',
      ur: '[ur] Rainwater Harvesting',
    },
    content: {
      en: 'Collect rainwater using simple methods like barrels or by diverting rooftop runoff to a storage tank. This ancient practice helps conserve water and recharge groundwater. Try building a small rainwater harvesting pit at home, inspired by johads!',
      hi: 'बैरल जैसी सरल विधियों का उपयोग करके या छत के अपवाह को भंडारण टैंक में मोड़कर वर्षा जल एकत्र करें। यह प्राचीन प्रथा जल संरक्षण और भूजल पुनर्भरण में मदद करती है। जोहड़ों से प्रेरित होकर घर पर एक छोटा वर्षा जल संचयन गड्ढा बनाने का प्रयास करें!',
      bn: '[bn] Collect rainwater...',
      ta: '[ta] Collect rainwater...',
      te: '[te] Collect rainwater...',
      mr: '[mr] Collect rainwater...',
      gu: '[gu] Collect rainwater...',
      kn: '[kn] Collect rainwater...',
      ml: '[ml] Collect rainwater...',
      pa: '[pa] Collect rainwater...',
      ur: '[ur] Collect rainwater...',
    },
    iksPrinciple: {
      en: 'Water Management',
      hi: 'जल प्रबंधन',
      bn: '[bn] Water Management',
      ta: '[ta] Water Management',
      te: '[te] Water Management',
      mr: '[mr] Water Management',
      gu: '[gu] Water Management',
      kn: '[kn] Water Management',
      ml: '[ml] Water Management',
      pa: '[pa] Water Management',
      ur: '[ur] Water Management',
    },
    date: format(new Date(), 'yyyy-MM-dd'),
    icon: Droplet,
  },
  {
    id: 'tip2',
    title: createPlaceholderTranslations('Composting Kitchen Waste', 'tip2.title'),
    content: createPlaceholderTranslations('Turn your kitchen scraps into nutrient-rich compost for your plants. This reduces landfill waste and enriches soil, a practice common in traditional Indian households.', 'tip2.content'),
    iksPrinciple: createPlaceholderTranslations('Waste Management', 'tip2.iksPrinciple'),
    date: format(new Date(Date.now() - 86400000 * 1), 'yyyy-MM-dd'), // Yesterday
    icon: Recycle,
  },
  {
    id: 'tip3',
    title: createPlaceholderTranslations('Embrace Natural Pest Control', 'tip3.title'),
    content: createPlaceholderTranslations('Use neem leaves or a neem oil solution as a natural pesticide for your garden, inspired by ancient Indian farming techniques. It\'s effective and eco-friendly.', 'tip3.content'),
    iksPrinciple: createPlaceholderTranslations('Sustainable Agriculture', 'tip3.iksPrinciple'),
    date: format(new Date(Date.now() - 86400000 * 2), 'yyyy-MM-dd'), // Day before yesterday
    icon: Sprout,
  },
   {
    id: 'tip4',
    title: createPlaceholderTranslations('Mindful Consumption', 'tip4.title'),
    content: createPlaceholderTranslations('Practice gratitude for natural resources, as taught in Indian philosophy, to foster mindful consumption. Before buying something new, ask if you truly need it.', 'tip4.content'),
    iksPrinciple: createPlaceholderTranslations('Environmental Philosophy', 'tip4.iksPrinciple'),
    date: format(new Date(Date.now() - 86400000 * 3), 'yyyy-MM-dd'),
    icon: Lightbulb,
  },
  {
    id: 'tip5',
    title: createPlaceholderTranslations('Use Cow Dung Creatively', 'tip5.title'),
    content: createPlaceholderTranslations('Cow dung, traditionally used as fuel and fertilizer, can also be incorporated into art or building materials. Explore its versatility in sustainable living.', 'tip5.content'),
    iksPrinciple: createPlaceholderTranslations('Resource Management', 'tip5.iksPrinciple'),
    date: format(new Date(Date.now() - 86400000 * 4), 'yyyy-MM-dd'),
    icon: Wind, 
  },
];

export const getCurrentDailyTip = (): Tip | undefined => {
  // The selection of "current" tip logic might need adjustment if dates are also localized
  // For now, it finds based on the pre-formatted date string.
  const today = format(new Date(), 'yyyy-MM-dd');
  return dailyTips.find(tip => tip.date === today) || dailyTips[0]; // Fallback to the first tip
};
