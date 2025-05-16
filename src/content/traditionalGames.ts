
import type { TraditionalGameInfo, LocalizedString } from '@/types/iks';
import { Puzzle, Brain, Swords, Calculator, Dice5 } from 'lucide-react';

const createPlaceholderGameTranslations = (englishText: string, baseKey: string): LocalizedString => ({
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

const sarpRajjuDetailedContent: LocalizedString = {
  en: `
## Sarp-Rajju (Snakes and Ropes)

### Historical Context & Cultural Significance
Sarp-Rajju, often likened to the popular game "Snakes and Ladders," is deeply rooted in Hindu philosophy. The "ropes" (formerly ladders) represent virtues or good deeds that elevate a soul on its spiritual journey, while "snakes" represent vices or karmic missteps that lead to setbacks or lower births. Squares are often named after concepts like *moha* (delusion), *kaama* (desire), and *vaikuntha* (eternal bliss).

### Rules
The game is typically played on a board with a grid of squares. Players roll a die (or cowrie shells) to move their pieces.
- Landing on a square at the base of a rope allows the player to climb to the square at the top of the rope, signifying spiritual advancement.
- Landing on a square with a snake's head forces the player to slide down to the snake's tail, representing a fall due to negative actions.
- The goal is to reach the final square, often representing liberation (*moksha*) or a heavenly realm.

### Philosophy and Learning
Sarp-Rajju is more than just a game of chance; it's a didactic tool teaching:
- The concept of karma: actions have consequences.
- Moral lessons: distinguishing between virtues and vices.
- The cyclical nature of life and the pursuit of spiritual growth.
  `,
  hi: `
## सर्प-रज्जु (सांप और रस्सी)

### ऐतिहासिक संदर्भ और सांस्कृतिक महत्व
सर्प-रज्जु, जिसे अक्सर लोकप्रिय खेल "सांप और सीढ़ी" के समान माना जाता है, हिंदू दर्शन में गहराई से निहित है। "रस्सियाँ" (पूर्व में सीढ़ियाँ) सद्गुणों या अच्छे कर्मों का प्रतिनिधित्व करती हैं जो एक आत्मा को उसकी आध्यात्मिक यात्रा पर ऊपर उठाते हैं, जबकि "सांप" उन दोषों या कर्म संबंधी गलतियों का प्रतिनिधित्व करते हैं जो असफलताओं या निम्न जन्मों की ओर ले जाती हैं। वर्गों का नाम अक्सर *मोह* (भ्रम), *काम* (इच्छा), और *वैकुंठ* (शाश्वत आनंद) जैसी अवधारणाओं के नाम पर रखा जाता है।

### नियम
यह खेल आमतौर पर वर्गों के एक ग्रिड वाले बोर्ड पर खेला जाता है। खिलाड़ी अपनी गोटियों को स्थानांतरित करने के लिए एक पासा (या कौड़ी के गोले) फेंकते हैं।
- रस्सी के आधार पर एक वर्ग पर उतरने से खिलाड़ी रस्सी के शीर्ष पर स्थित वर्ग पर चढ़ सकता है, जो आध्यात्मिक उन्नति का प्रतीक है।
- सांप के सिर वाले वर्ग पर उतरने से खिलाड़ी सांप की पूंछ तक नीचे खिसकने के लिए मजबूर हो जाता है, जो नकारात्मक कार्यों के कारण पतन का प्रतिनिधित्व करता है।
- लक्ष्य अंतिम वर्ग तक पहुंचना है, जो अक्सर मुक्ति (*मोक्ष*) या एक स्वर्गीय क्षेत्र का प्रतिनिधित्व करता है।

### दर्शन और शिक्षा
सर्प-रज्जु केवल भाग्य का खेल नहीं है; यह एक उपदेशात्मक उपकरण है जो सिखाता है:
- कर्म की अवधारणा: कर्मों के परिणाम होते हैं।
- नैतिक पाठ: सद्गुणों और दोषों के बीच अंतर करना।
- जीवन की चक्रीय प्रकृति और आध्यात्मिक विकास की खोज।
  `,
  bn: '[bn] Sarp-Rajju detailed content placeholder',
  ta: '[ta] Sarp-Rajju detailed content placeholder',
  // ... other languages
  ur: '[ur] Sarp-Rajju detailed content placeholder',
};


export const traditionalGames: TraditionalGameInfo[] = [
  {
    id: 'sarp-rajju',
    name: {
      en: 'Sarp-Rajju (Snakes and Ropes)',
      hi: 'सर्प-रज्जु (सांप और रस्सी)',
      bn: '[bn] Sarp-Rajju', ta: '[ta] Sarp-Rajju', te: '[te] Sarp-Rajju', mr: '[mr] Sarp-Rajju', gu: '[gu] Sarp-Rajju', kn: '[kn] Sarp-Rajju', ml: '[ml] Sarp-Rajju', pa: '[pa] Sarp-Rajju', ur: '[ur] Sarp-Rajju',
    },
    description: {
      en: 'A board game teaching moral lessons and the concept of the karmic path.',
      hi: 'एक बोर्ड गेम जो नैतिक शिक्षा और कर्म पथ की अवधारणा सिखाता है।',
      bn: '[bn] A board game teaching moral lessons...', ta: '[ta] A board game teaching moral lessons...', te: '[te] A board game teaching moral lessons...', mr: '[mr] A board game teaching moral lessons...', gu: '[gu] A board game teaching moral lessons...', kn: '[kn] A board game teaching moral lessons...', ml: '[ml] A board game teaching moral lessons...', pa: '[pa] A board game teaching moral lessons...', ur: '[ur] A board game teaching moral lessons...',
    },
    icon: Puzzle,
    imagePath: 'https://placehold.co/600x400.png',
    imageHint: 'traditional board game',
    purposeLearningOutcome: {
      en: 'Moral lessons, philosophy',
      hi: 'नैतिक शिक्षा, दर्शन',
      bn: '[bn] Moral lessons, philosophy', ta: '[ta] Moral lessons, philosophy', te: '[te] Moral lessons, philosophy', mr: '[mr] Moral lessons, philosophy', gu: '[gu] Moral lessons, philosophy', kn: '[kn] Moral lessons, philosophy', ml: '[ml] Moral lessons, philosophy', pa: '[pa] Moral lessons, philosophy', ur: '[ur] Moral lessons, philosophy',
    },
    iksConnection: {
      en: 'Hindu worldview, karmic journey',
      hi: 'हिंदू विश्वदृष्टि, कर्म यात्रा',
      bn: '[bn] Hindu worldview, karmic journey', ta: '[ta] Hindu worldview, karmic journey', te: '[te] Hindu worldview, karmic journey', mr: '[mr] Hindu worldview, karmic journey', gu: '[gu] Hindu worldview, karmic journey', kn: '[kn] Hindu worldview, karmic journey', ml: '[ml] Hindu worldview, karmic journey', pa: '[pa] Hindu worldview, karmic journey', ur: '[ur] Hindu worldview, karmic journey',
    },
    detailedContent: sarpRajjuDetailedContent,
  },
  // Apply placeholder pattern for other games
  {
    id: 'bagh-bakri',
    name: createPlaceholderGameTranslations('Bagh-Bakri (Tiger and Goats)', 'bagh-bakri.name'),
    description: createPlaceholderGameTranslations('A strategic game reflecting predator-prey dynamics and resource management.', 'bagh-bakri.desc'),
    icon: Brain,
    imagePath: 'https://placehold.co/600x400.png',
    imageHint: 'strategy game animals',
    purposeLearningOutcome: createPlaceholderGameTranslations('Strategy, ecology', 'bagh-bakri.purpose'),
    iksConnection: createPlaceholderGameTranslations('Predator-prey, resource management', 'bagh-bakri.iks'),
    detailedContent: createPlaceholderGameTranslations(`
## Bagh-Bakri (Tiger and Goats)
### Historical Context & Cultural Significance
Bagh-Bakri is a traditional abstract strategy board game popular in various parts of India and Nepal...
    `, 'bagh-bakri.content'),
  },
  {
    id: 'chaturanga',
    name: createPlaceholderGameTranslations('Chaturanga', 'chaturanga.name'),
    description: createPlaceholderGameTranslations('An ancient Indian strategy game, the precursor to chess, focusing on logic and planning.', 'chaturanga.desc'),
    icon: Swords,
    imagePath: 'https://placehold.co/600x400.png',
    imageHint: 'ancient chess board',
    purposeLearningOutcome: createPlaceholderGameTranslations('Logic, planning, strategic thinking', 'chaturanga.purpose'),
    iksConnection: createPlaceholderGameTranslations('Chess origins, ancient Indian military strategy', 'chaturanga.iks'),
    detailedContent: createPlaceholderGameTranslations(`
## Chaturanga: The Forefather of Chess
### Historical Context & Significance
Chaturanga is an ancient Indian strategy board game believed to have originated around the 7th century AD...
    `, 'chaturanga.content'),
  },
  {
    id: 'dash-guti',
    name: createPlaceholderGameTranslations('Dash Guti (Ten Pieces)', 'dash-guti.name'),
    description: createPlaceholderGameTranslations('A traditional Indian abstract strategy game promoting dexterity, counting, and math skills.', 'dash-guti.desc'),
    icon: Calculator,
    imagePath: 'https://placehold.co/600x400.png',
    imageHint: 'abstract board game',
    purposeLearningOutcome: createPlaceholderGameTranslations('Dexterity, counting, traditional math skills', 'dash-guti.purpose'),
    iksConnection: createPlaceholderGameTranslations('Traditional mathematical games, spatial reasoning', 'dash-guti.iks'),
    detailedContent: createPlaceholderGameTranslations(`
## Dash Guti (The Game of Ten Pieces)
### Overview
Dash Guti, also known as "The Game of Ten’s," is a traditional two-player abstract strategy game hailing from India...
    `, 'dash-guti.content'),
  },
  {
    id: 'chaupar',
    name: createPlaceholderGameTranslations('Chaupar (Pachisi)', 'chaupar.name'),
    description: createPlaceholderGameTranslations('A classic dice-based board game, precursor to Ludo, popular in Indian royalty.', 'chaupar.desc'),
    icon: Dice5,
    imagePath: 'https://placehold.co/600x400.png',
    imageHint: 'ancient dice game',
    purposeLearningOutcome: createPlaceholderGameTranslations('Strategy, probability, patience, social interaction', 'chaupar.purpose'),
    iksConnection: createPlaceholderGameTranslations('Ancient Indian board games, royal pastime, Ludo origins', 'chaupar.iks'),
    detailedContent: createPlaceholderGameTranslations(`
## Chaupar (Pachisi): The Royal Game of India
### Historical Context & Significance
Chaupar, also widely known as Pachisi, is an ancient cross and circle board game that originated in India...
    `, 'chaupar.content'),
  },
];
