import type { Tip } from '@/types/iks';
import { Lightbulb, Droplet, Recycle, Sprout, Wind } from 'lucide-react';
import { format } from 'date-fns';

export const dailyTips: Tip[] = [
  {
    id: 'tip1',
    title: 'Rainwater Harvesting',
    content: 'Collect rainwater using simple methods like barrels or by diverting rooftop runoff to a storage tank. This ancient practice helps conserve water and recharge groundwater. Try building a small rainwater harvesting pit at home, inspired by johads!',
    iksPrinciple: 'Water Management',
    date: format(new Date(), 'yyyy-MM-dd'),
    icon: Droplet,
  },
  {
    id: 'tip2',
    title: 'Composting Kitchen Waste',
    content: 'Turn your kitchen scraps into nutrient-rich compost for your plants. This reduces landfill waste and enriches soil, a practice common in traditional Indian households.',
    iksPrinciple: 'Waste Management',
    date: format(new Date(Date.now() - 86400000 * 1), 'yyyy-MM-dd'), // Yesterday
    icon: Recycle,
  },
  {
    id: 'tip3',
    title: 'Embrace Natural Pest Control',
    content: 'Use neem leaves or a neem oil solution as a natural pesticide for your garden, inspired by ancient Indian farming techniques. It\'s effective and eco-friendly.',
    iksPrinciple: 'Sustainable Agriculture',
    date: format(new Date(Date.now() - 86400000 * 2), 'yyyy-MM-dd'), // Day before yesterday
    icon: Sprout,
  },
   {
    id: 'tip4',
    title: 'Mindful Consumption',
    content: 'Practice gratitude for natural resources, as taught in Indian philosophy, to foster mindful consumption. Before buying something new, ask if you truly need it.',
    iksPrinciple: 'Environmental Philosophy',
    date: format(new Date(Date.now() - 86400000 * 3), 'yyyy-MM-dd'),
    icon: Lightbulb,
  },
  {
    id: 'tip5',
    title: 'Use Cow Dung Creatively',
    content: 'Cow dung, traditionally used as fuel and fertilizer, can also be incorporated into art or building materials. Explore its versatility in sustainable living.',
    iksPrinciple: 'Resource Management',
    date: format(new Date(Date.now() - 86400000 * 4), 'yyyy-MM-dd'),
    icon: Wind, // Placeholder, as no direct cow dung icon
  },
];

export const getCurrentDailyTip = (): Tip | undefined => {
  const today = format(new Date(), 'yyyy-MM-dd');
  return dailyTips.find(tip => tip.date === today) || dailyTips[0];
};
