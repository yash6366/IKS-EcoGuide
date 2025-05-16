
import type { LearningModule, LocalizedString } from '@/types/iks';
import { BookOpen, Droplet, Trees, Recycle } from 'lucide-react';

const createPlaceholderModuleTranslations = (englishText: string, baseKey: string): LocalizedString => ({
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

const waterModuleContent: LocalizedString = {
  en: `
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
  hi: `
## भारतीय जल प्रबंधन की सरलता

भारत की विविध भौगोलिक स्थिति और जलवायु के कारण परिष्कृत जल प्रबंधन प्रणालियों की आवश्यकता हुई, जिनमें से कई सहस्राब्दियों पुरानी हैं। ये प्रणालियाँ केवल इंजीनियरिंग के कमाल नहीं थीं, बल्कि सामाजिक-सांस्कृतिक ताने-बाने में गहराई से समाई हुई थीं।

### बावड़ियाँ (Baolis)
मुख्य रूप से गुजरात और राजस्थान के शुष्क क्षेत्रों में पाई जाने वाली बावड़ियाँ विस्तृत, बहु-मंजिला कुएँ होती हैं जिनमें पानी के स्तर तक जाने के लिए अलंकृत सीढ़ियाँ होती हैं। वे शुष्क मौसमों के दौरान पानी की उपलब्धता सुनिश्चित करती थीं और ठंडे सामुदायिक सभा स्थलों के रूप में भी काम करती थीं।

### जोहड़ (Johads)
जोहड़ छोटे, अर्धचंद्राकार मिट्टी के चेक डैम होते हैं जो वर्षा जल को पकड़ने और भूजल को रिचार्ज करने के लिए बनाए जाते हैं। अलवर, राजस्थान जैसे क्षेत्रों में उनके पुनरुद्धार ने शुष्क परिदृश्यों को हरे-भरे क्षेत्रों में बदल दिया है।

### तालाब सिंचाई (Eris)
विशेष रूप से दक्षिण भारत (जैसे, तमिलनाडु) में प्रचलित, एरी या तालाब ढलानों पर मिट्टी के बांध बनाकर सतह के अपवाह को इकट्ठा करने के लिए बनाए गए मानव निर्मित जलाशय हैं। इन प्रणालियों ने कृषि और स्थानीय पारिस्थितिक तंत्र का समर्थन किया।

ये पारंपरिक प्रथाएँ आधुनिक जल संरक्षण और जलवायु लचीलेपन के लिए बहुमूल्य सबक प्रदान करती हैं।
  `,
  bn: `[bn] Water Module Content Placeholder`,
  ta: `[ta] Water Module Content Placeholder`,
  te: `[te] Water Module Content Placeholder`,
  mr: `[mr] Water Module Content Placeholder`,
  gu: `[gu] Water Module Content Placeholder`,
  kn: `[kn] Water Module Content Placeholder`,
  ml: `[ml] Water Module Content Placeholder`,
  pa: `[pa] Water Module Content Placeholder`,
  ur: `[ur] Water Module Content Placeholder`,
};


export const learningModules: LearningModule[] = [
  {
    id: 'lm-water',
    title: {
      en: 'Ancient Water Systems of India',
      hi: 'भारत की प्राचीन जल प्रणालियाँ',
      bn: '[bn] Ancient Water Systems',
      ta: '[ta] Ancient Water Systems',
      te: '[te] Ancient Water Systems',
      mr: '[mr] Ancient Water Systems',
      gu: '[gu] Ancient Water Systems',
      kn: '[kn] Ancient Water Systems',
      ml: '[ml] Ancient Water Systems',
      pa: '[pa] Ancient Water Systems',
      ur: '[ur] Ancient Water Systems',
    },
    category: {
      en: 'Traditional Water Management',
      hi: 'पारंपरिक जल प्रबंधन',
      bn: '[bn] Traditional Water Management',
      ta: '[ta] Traditional Water Management',
      te: '[te] Traditional Water Management',
      mr: '[mr] Traditional Water Management',
      gu: '[gu] Traditional Water Management',
      kn: '[kn] Traditional Water Management',
      ml: '[ml] Traditional Water Management',
      pa: '[pa] Traditional Water Management',
      ur: '[ur] Traditional Water Management',
    },
    type: 'article',
    summary: {
      en: 'Discover the genius behind stepwells, johads, and tank irrigation that sustained civilizations.',
      hi: 'बावड़ियों, जोहड़ों और तालाब सिंचाई के पीछे की प्रतिभा की खोज करें जिसने सभ्यताओं को बनाए रखा।',
      bn: '[bn] Discover the genius...',
      ta: '[ta] Discover the genius...',
      te: '[te] Discover the genius...',
      mr: '[mr] Discover the genius...',
      gu: '[gu] Discover the genius...',
      kn: '[kn] Discover the genius...',
      ml: '[ml] Discover the genius...',
      pa: '[pa] Discover the genius...',
      ur: '[ur] Discover the genius...',
    },
    estimatedTime: { en: '7 min read', hi: '७ मिनट पढ़ें', bn: '[bn] 7 min read', ta: '[ta] 7 min read', te: '[te] 7 min read', mr: '[mr] 7 min read', gu: '[gu] 7 min read', kn: '[kn] 7 min read', ml: '[ml] 7 min read', pa: '[pa] 7 min read', ur: '[ur] 7 min read' },
    icon: Droplet,
    imagePath: 'https://placehold.co/600x400.png',
    imageHint: 'ancient irrigation',
    content: waterModuleContent,
  },
  {
    id: 'lm-agri',
    title: createPlaceholderModuleTranslations('The Roots of Organic Farming in IKS', 'lm-agri.title'),
    category: createPlaceholderModuleTranslations('Sustainable Agriculture', 'lm-agri.category'),
    type: 'article',
    summary: createPlaceholderModuleTranslations('Explore how IKS principles like crop rotation and natural fertilizers form the basis of organic farming.', 'lm-agri.summary'),
    estimatedTime: createPlaceholderModuleTranslations('5 min read', 'lm-agri.time'),
    icon: BookOpen,
    imagePath: 'https://placehold.co/600x400.png',
    imageHint: 'traditional farming',
    content: createPlaceholderModuleTranslations(`
## IKS: The Foundation of Organic Agriculture
Long before "organic" became a buzzword, Indian farmers practiced agriculture in harmony with nature. Key principles included:
*   Crop Rotation & Intercropping: To maintain soil fertility and reduce pest attacks.
*   Natural Fertilizers: Using cow dung, compost, and green manures.
*   Seed Saving: Preserving indigenous seed varieties adapted to local conditions.
*   Natural Pest Control: Utilizing herbs like neem and companion planting.
Sikkim's journey to becoming a fully organic state is a modern testament to the efficacy of these age-old practices.
    `, 'lm-agri.content'),
  },
  {
    id: 'lm-forest',
    title: createPlaceholderModuleTranslations('Sacred Groves: Nature\'s Sanctuaries', 'lm-forest.title'),
    category: createPlaceholderModuleTranslations('Forest Conservation', 'lm-forest.category'),
    type: 'video',
    summary: createPlaceholderModuleTranslations('A short video explaining the ecological and cultural significance of sacred groves in India.', 'lm-forest.summary'),
    estimatedTime: createPlaceholderModuleTranslations('3 min watch', 'lm-forest.time'),
    icon: Trees,
    imagePath: 'https://placehold.co/600x400.png',
    imageHint: 'dense forest',
    content: { en: 'https://www.example.com/sacred-groves-video' }, // Video URL usually not localized
  },
  {
    id: 'lm-circular',
    title: createPlaceholderModuleTranslations('Upcycling in IKS: The Art of Reuse', 'lm-circular.title'),
    category: createPlaceholderModuleTranslations('Circular Economy', 'lm-circular.category'),
    type: 'article',
    summary: createPlaceholderModuleTranslations('Learn how traditional Indian lifestyles embraced zero waste and upcycling.', 'lm-circular.summary'),
    estimatedTime: createPlaceholderModuleTranslations('6 min read', 'lm-circular.time'),
    icon: Recycle,
    imagePath: 'https://placehold.co/600x400.png',
    imageHint: 'handmade crafts',
    content: createPlaceholderModuleTranslations(`
## The "Punarvasu" Principle: Reuse and Rejuvenate
The concept of a circular economy, where resources are kept in use for as long as possible, is deeply rooted in IKS. Examples include:
*   Repurposing old textiles: Creating new items from worn-out clothes (e.g., Kantha embroidery).
*   Utilizing every part of a plant: From medicinal uses to crafting materials.
*   Cow dung utilization: As fuel, fertilizer, insect repellent, and building material.
These practices highlight a mindset of resourcefulness and minimal waste.
    `, 'lm-circular.content'),
  },
];
