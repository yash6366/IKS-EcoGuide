
import type { Quiz } from '@/types/iks';
import { Droplets, Sprout, Recycle, Leaf, BookOpen, Sun } from 'lucide-react';
import placeholderImages from '@/lib/placeholder-images.json';

export const quizzes: Quiz[] = [
  {
    id: 'water-conservation-quiz',
    title: {
      en: 'Water Conservation Wisdom',
      hi: 'जल संरक्षण ज्ञान',
    },
    description: {
      en: 'Test your knowledge on traditional Indian methods of saving water.',
      hi: 'पानी बचाने के पारंपरिक भारतीय तरीकों पर अपने ज्ञान का परीक्षण करें।',
    },
    difficulty: 'Easy',
    points: 50,
    badgeId: 'water-warrior',
    icon: Droplets,
    imagePath: placeholderImages.quizzes['water-conservation-quiz'].src,
    imageHint: placeholderImages.quizzes['water-conservation-quiz'].hint,
    questions: [
      {
        id: 'q1',
        questionText: {
          en: 'What is a "Johad"?',
          hi: '"जोहड़" क्या है?',
        },
        options: [
          { id: 'opt1', text: { en: 'A type of crop', hi: 'एक प्रकार की फसल' } },
          { id: 'opt2', text: { en: 'An earthen check dam to capture rainwater', hi: 'वर्षा जल को पकड़ने के लिए एक मिट्टी का चेक डैम' } },
          { id: 'opt3', text: { en: 'A traditional song', hi: 'एक पारंपरिक गीत' } },
          { id: 'opt4', text: { en: 'A farming tool', hi: 'एक कृषि उपकरण' } },
        ],
        correctOptionId: 'opt2',
        explanation: {
          en: 'Johads are community-owned rainwater storage structures that are built in arid and semi-arid regions of India to store rainwater.',
          hi: 'जोहड़ समुदाय के स्वामित्व वाले वर्षा जल भंडारण संरचनाएं हैं जो भारत के शुष्क और अर्ध-शुष्क क्षेत्रों में वर्षा जल को संग्रहीत करने के लिए बनाए जाते हैं।',
        },
      },
      {
        id: 'q2',
        questionText: {
          en: 'Stepwells, or "Baolis", were designed for what primary purpose?',
          hi: 'बावड़ियों का डिज़ाइन किस मुख्य उद्देश्य के लिए किया गया था?',
        },
        options: [
          { id: 'opt1', text: { en: 'Only for religious ceremonies', hi: 'केवल धार्मिक समारोहों के लिए' } },
          { id: 'opt2', text: { en: 'To allow access to water year-round as the water level changes', hi: 'जल स्तर में परिवर्तन के साथ साल भर पानी तक पहुंच की अनुमति देने के लिए' } },
          { id: 'opt3', text: { en: 'As underground palaces', hi: 'भूमिगत महलों के रूप में' } },
          { id: 'opt4', text: { en: 'To be used as tombs', hi: 'मकबरों के रूप में उपयोग करने के लिए' } },
        ],
        correctOptionId: 'opt2',
        explanation: {
            en: 'Stepwells are architecturally complex structures designed to ensure water availability throughout the year, despite seasonal fluctuations in water levels.',
            hi: 'बावड़ियां वास्तुकला की दृष्टि से जटिल संरचनाएं हैं जिन्हें जल स्तर में मौसमी उतार-चढ़ाव के बावजूद साल भर पानी की उपलब्धता सुनिश्चित करने के लिए डिज़ाइन किया गया है।',
        }
      },
    ],
  },
  {
    id: 'forest-conservation-quiz',
    title: {
      en: 'Sacred Grove Secrets',
      hi: 'पवित्र उपवन रहस्य',
    },
    description: {
      en: 'How much do you know about India\'s ancient tradition of forest conservation?',
      hi: 'भारत की प्राचीन वन संरक्षण परंपरा के बारे में आप कितना जानते हैं?',
    },
    difficulty: 'Medium',
    points: 75,
    badgeId: 'forest-friend',
    icon: Sprout,
    imagePath: placeholderImages.quizzes['forest-conservation-quiz'].src,
    imageHint: placeholderImages.quizzes['forest-conservation-quiz'].hint,
    questions: [
      {
        id: 'q1',
        questionText: {
          en: 'What is a "Sacred Grove"?',
          hi: '"पवित्र उपवन" क्या है?',
        },
        options: [
          { id: 'opt1', text: { en: 'A royal garden', hi: 'एक शाही बगीचा' } },
          { id: 'opt2', text: { en: 'A patch of forest dedicated to a local deity and protected by the community', hi: 'एक स्थानीय देवता को समर्पित और समुदाय द्वारा संरक्षित जंगल का एक टुकड़ा' } },
          { id: 'opt3', text: { en: 'A commercial timber plantation', hi: 'एक वाणिज्यिक लकड़ी का बागान' } },
          { id: 'opt4', text: { en: 'A type of national park', hi: 'एक प्रकार का राष्ट्रीय उद्यान' } },
        ],
        correctOptionId: 'opt2',
        explanation: {
            en: 'Sacred groves are communally protected forests that are preserved on religious grounds, often dedicated to a local deity.',
            hi: 'पवित्र उपवन सामुदायिक रूप से संरक्षित वन हैं जिन्हें धार्मिक आधार पर संरक्षित किया जाता है, जो अक्सर एक स्थानीय देवता को समर्पित होते हैं।',
        }
      },
       {
        id: 'q2',
        questionText: {
          en: 'What is the primary ecological benefit of Sacred Groves?',
          hi: 'पवित्र उपवनों का प्राथमिक पारिस्थितिक लाभ क्या है?',
        },
        options: [
          { id: 'opt1', text: { en: 'They are good for tourism', hi: 'वे पर्यटन के लिए अच्छे हैं' } },
          { id: 'opt2', text: { en: 'They act as reservoirs of rich biodiversity and native species', hi: 'वे समृद्ध जैव विविधता और देशी प्रजातियों के भंडार के रूप में कार्य करते हैं' } },
          { id: 'opt3', text: { en: 'They provide timber', hi: 'वे लकड़ी प्रदान करते हैं' } },
          { id: 'opt4', text: { en: 'They are ideal for building houses', hi: 'वे घर बनाने के लिए आदर्श हैं' } },
        ],
        correctOptionId: 'opt2',
        explanation: {
            en: 'Due to their protected status, Sacred Groves often become hotspots of biodiversity, preserving local flora and fauna that may be rare or extinct elsewhere.',
            hi: 'उनकी संरक्षित स्थिति के कारण, पवित्र उपवन अक्सर जैव विविधता के हॉटस्पॉट बन जाते हैं, जो स्थानीय वनस्पतियों और जीवों को संरक्षित करते हैं जो कहीं और दुर्लभ या विलुप्त हो सकते हैं।',
        }
      },
    ],
  },
  {
    id: 'sustainability-philosophy-quiz',
    title: {
      en: 'IKS Green Philosophy',
      hi: 'IKS हरित दर्शन',
    },
    description: {
      en: 'Explore the philosophical roots of sustainability in Indian Knowledge Systems.',
      hi: 'भारतीय ज्ञान प्रणालियों में स्थिरता की दार्शनिक जड़ों का अन्वेषण करें।',
    },
    difficulty: 'Hard',
    points: 100,
    badgeId: 'eco-philosopher',
    icon: BookOpen,
    imagePath: placeholderImages.quizzes['sustainability-philosophy-quiz'].src,
    imageHint: placeholderImages.quizzes['sustainability-philosophy-quiz'].hint,
    questions: [
        {
            id: 'q1',
            questionText: {
              en: 'The concept of "Aparigraha" (non-possessiveness) primarily promotes which sustainable practice?',
              hi: '"अपरिग्रह" (गैर-अधिकार) की अवधारणा मुख्य रूप से किस स्थायी अभ्यास को बढ़ावा देती है?',
            },
            options: [
              { id: 'opt1', text: { en: 'Planting more trees', hi: 'अधिक पेड़ लगाना' } },
              { id: 'opt2', text: { en: 'Using solar power', hi: 'सौर ऊर्जा का उपयोग करना' } },
              { id: 'opt3', text: { en: 'Reducing consumption and waste', hi: 'खपत और कचरे को कम करना' } },
              { id: 'opt4', text: { en: 'Cleaning rivers', hi: 'नदियों की सफाई' } },
            ],
            correctOptionId: 'opt3',
            explanation: {
              en: 'Aparigraha is the principle of not accumulating possessions, which naturally leads to consuming less and creating less waste, a cornerstone of sustainable living.',
              hi: 'अपरिग्रह संपत्ति जमा न करने का सिद्धांत है, जो स्वाभाविक रूप से कम उपभोग करने और कम कचरा पैदा करने की ओर ले जाता है, जो टिकाऊ जीवन का एक आधार है।',
            },
        },
        {
            id: 'q2',
            questionText: {
              en: 'The "Panchamahabhuta" are the five great elements. Which of these is NOT one of them?',
              hi: '"पंचमहाभूत" पांच महान तत्व हैं। इनमें से कौन सा एक नहीं है?',
            },
            options: [
              { id: 'opt1', text: { en: 'Vayu (Air)', hi: 'वायु' } },
              { id: 'opt2', text: { en: 'Agni (Fire)', hi: 'अग्नि' } },
              { id: 'opt3', text: { en: 'Loha (Iron)', hi: 'लोह (लोहा)' } },
              { id: 'opt4', text: { en: 'Akasha (Ether)', hi: 'आकाश' } },
            ],
            correctOptionId: 'opt3',
            explanation: {
              en: 'The Panchamahabhuta are Prithvi (Earth), Jal (Water), Agni (Fire), Vayu (Air), and Akasha (Ether). Loha (Iron) is not one of them.',
              hi: 'पंचमहाभूत पृथ्वी, जल, अग्नि, वायु और आकाश हैं। लोह (लोहा) उनमें से एक नहीं है।',
            },
        },
    ],
  },
];
