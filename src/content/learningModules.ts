import type { LearningModule } from '@/types/iks';
import { BookOpen, Droplet, Trees, Recycle } from 'lucide-react';

export const learningModules: LearningModule[] = [
  {
    id: 'lm-water',
    title: 'Ancient Water Systems of India',
    category: 'Traditional Water Management',
    type: 'article',
    summary: 'Discover the genius behind stepwells, johads, and tank irrigation that sustained civilizations.',
    estimatedTime: '7 min read',
    icon: Droplet,
    imagePath: 'https://placehold.co/600x400.png',
    imageHint: 'ancient irrigation',
    content: `
## The Ingenuity of Indian Water Management

India's diverse geography and climate necessitated sophisticated water management systems, many of which date back millennia. These systems were not just feats of engineering but also deeply embedded in the socio-cultural fabric.

### Stepwells (Baolis)
Found predominantly in arid regions of Gujarat and Rajasthan, stepwells are elaborate, multi-storied wells with ornate steps leading down to the water level. They ensured water availability during dry seasons and also served as cool community gathering spots.

### Johads
Johads are small, crescent-shaped earthen check dams built to capture rainwater and recharge groundwater. Their revival in regions like Alwar, Rajasthan, has transformed arid landscapes into green zones.

### Tank Irrigation (Eris)
Particularly prevalent in South India (e.g., Tamil Nadu), eris or tanks are man-made reservoirs created by constructing earthen bunds across slopes to collect surface runoff. These systems supported agriculture and local ecosystems.

These traditional practices offer valuable lessons for modern water conservation and climate resilience.
    `,
  },
  {
    id: 'lm-agri',
    title: 'The Roots of Organic Farming in IKS',
    category: 'Sustainable Agriculture',
    type: 'article',
    summary: 'Explore how IKS principles like crop rotation and natural fertilizers form the basis of organic farming.',
    estimatedTime: '5 min read',
    icon: BookOpen,
    imagePath: 'https://placehold.co/600x400.png',
    imageHint: 'traditional farming',
    content: `
## IKS: The Foundation of Organic Agriculture

Long before "organic" became a buzzword, Indian farmers practiced agriculture in harmony with nature. Key principles included:

*   **Crop Rotation & Intercropping:** To maintain soil fertility and reduce pest attacks.
*   **Natural Fertilizers:** Using cow dung, compost, and green manures.
*   **Seed Saving:** Preserving indigenous seed varieties adapted to local conditions.
*   **Natural Pest Control:** Utilizing herbs like neem and companion planting.

Sikkim's journey to becoming a fully organic state is a modern testament to the efficacy of these age-old practices.
    `,
  },
  {
    id: 'lm-forest',
    title: 'Sacred Groves: Nature\'s Sanctuaries',
    category: 'Forest Conservation',
    type: 'video', // Example, actual content would be a URL
    summary: 'A short video explaining the ecological and cultural significance of sacred groves in India.',
    estimatedTime: '3 min watch',
    icon: Trees,
    imagePath: 'https://placehold.co/600x400.png',
    imageHint: 'dense forest',
    content: 'https://www.example.com/sacred-groves-video', // Placeholder URL
  },
  {
    id: 'lm-circular',
    title: 'Upcycling in IKS: The Art of Reuse',
    category: 'Circular Economy',
    type: 'article',
    summary: 'Learn how traditional Indian lifestyles embraced zero waste and upcycling.',
    estimatedTime: '6 min read',
    icon: Recycle,
    imagePath: 'https://placehold.co/600x400.png',
    imageHint: 'handmade crafts',
    content: `
## The "Punarvasu" Principle: Reuse and Rejuvenate

The concept of a circular economy, where resources are kept in use for as long as possible, is deeply rooted in IKS. Examples include:

*   **Repurposing old textiles:** Creating new items from worn-out clothes (e.g., Kantha embroidery).
*   **Utilizing every part of a plant:** From medicinal uses to crafting materials.
*   **Cow dung utilization:** As fuel, fertilizer, insect repellent, and building material.

These practices highlight a mindset of resourcefulness and minimal waste.
    `,
  },
];
