
import type { LearningModule } from '@/types/iks';
import { Droplets, Sprout, Recycle, Mountain } from 'lucide-react';
import placeholderImages from '@/lib/placeholder-images.json';

export const learningModules: LearningModule[] = [
  {
    id: 'traditional-water-management',
    title: {
      en: 'Traditional Water Management',
      hi: 'पारंपरिक जल प्रबंधन',
    },
    category: {
      en: 'Water Conservation',
      hi: 'जल संरक्षण',
    },
    type: 'article',
    content: {
      en: `
## The Wisdom of Stepwells and Johads

Indian Knowledge Systems developed sophisticated methods for water harvesting and management, crucial for surviving in a diverse and often arid climate.

### Stepwells (Baolis)
Stepwells are wells or ponds in which the water is reached by descending a set of steps to the water level. They are most common in western India.
- **Purpose**: They were not just sources of water, but also cool sanctuaries and centers for community gathering.
- **Design**: Their intricate architecture allowed access to water year-round, as the water level would recede and rise with the seasons.

### Johads
Johads are small earthen check dams that capture and conserve rainwater, improving percolation and recharging groundwater.
- **Impact**: The revival of johads in Rajasthan, spearheaded by Rajendra Singh ("the waterman of India"), has transformed arid landscapes, revived rivers, and brought back prosperity to thousands of villages.
- **Principle**: This demonstrates the IKS principle of living in harmony with nature and managing resources locally and sustainably.

### Modern Relevance
These traditional systems offer valuable lessons for modern water crises, emphasizing community participation, decentralized water management, and respect for natural water cycles.
      `,
      hi: `
## बावड़ियों और जोहड़ों का ज्ञान

भारतीय ज्ञान प्रणालियों ने जल संचयन और प्रबंधन के लिए परिष्कृत तरीके विकसित किए, जो एक विविध और अक्सर शुष्क जलवायु में जीवित रहने के लिए महत्वपूर्ण थे।

### बावड़ियाँ (बाओली)
बावड़ियाँ ऐसे कुएँ या तालाब होते हैं जिनमें पानी के स्तर तक सीढ़ियों के एक सेट से उतरकर पहुँचा जाता है। ये पश्चिमी भारत में सबसे आम हैं।
- **उद्देश्य**: वे केवल पानी के स्रोत ही नहीं थे, बल्कि ठंडे अभयारण्य और सामुदायिक सभा के केंद्र भी थे।
- **डिजाइन**: उनकी जटिल वास्तुकला ने साल भर पानी तक पहुंच की अनुमति दी, क्योंकि जल स्तर मौसम के साथ घटता और बढ़ता था।

### जोहड़
जोहड़ छोटे मिट्टी के चेक डैम हैं जो वर्षा जल को पकड़ते और संरक्षित करते हैं, जिससे रिसाव में सुधार होता है और भूजल पुनर्भरण होता है।
- **प्रभाव**: राजेंद्र सिंह ("भारत के जल पुरुष") के नेतृत्व में राजस्थान में जोहड़ों के पुनरुद्धार ने शुष्क परिदृश्यों को बदल दिया है, नदियों को पुनर्जीवित किया है, और हजारों गांवों में समृद्धि वापस लाई है।
- **सिद्धांत**: यह प्रकृति के साथ सद्भाव में रहने और स्थानीय और स्थायी रूप से संसाधनों का प्रबंधन करने के IKS सिद्धांत को प्रदर्शित करता है।

### आधुनिक प्रासंगिकता
ये पारंपरिक प्रणालियाँ आधुनिक जल संकटों के लिए मूल्यवान सबक प्रदान करती हैं, जो सामुदायिक भागीदारी, विकेन्द्रीकृत जल प्रबंधन और प्राकृतिक जल चक्रों के सम्मान पर जोर देती हैं।
      `,
    },
    summary: {
      en: 'Explore ancient Indian techniques like stepwells and johads for sustainable water conservation.',
      hi: 'टिकाऊ जल संरक्षण के लिए बावड़ियों और जोहड़ों जैसी प्राचीन भारतीय तकनीकों का अन्वेषण करें।',
    },
    estimatedTime: {
      en: '8 min read',
      hi: '८ मिनट पढ़ें',
    },
    icon: Droplets,
    imagePath: placeholderImages.modules['traditional-water-management'].src,
    imageHint: placeholderImages.modules['traditional-water-management'].hint,
  },
  {
    id: 'sacred-groves',
    title: {
      en: 'Sacred Groves: Nature as Divine',
      hi: 'पवित्र उपवन: प्रकृति ईश्वर के रूप में',
    },
    category: {
      en: 'Forest Conservation',
      hi: 'वन संरक्षण',
    },
    type: 'article',
    content: {
      en: `
## The Living Temples of India

Sacred groves (known as 'Devarakadu', 'Kavu', 'Sarna' in different regions) are patches of forest or natural vegetation that are dedicated to local deities.

### A Tradition of Conservation
- **Community Protection**: These groves are protected by the local community through social traditions and taboos that forbid hunting or logging.
- **Biodiversity Hotspots**: As a result, sacred groves are often rich repositories of rare and endemic species, acting as mini-biosphere reserves. They contain native vegetation and preserve the gene pool of many species.
- **Ecological Services**: They are crucial for soil and water conservation, recharging aquifers, and providing a microclimate for the surrounding areas.

### IKS Philosophy
The concept of sacred groves is rooted in the deep-seated Indian belief that nature itself is divine. This spiritual connection fosters a powerful conservation ethic that modern approaches often lack. Protecting the grove is not just an environmental act but a sacred duty.
      `,
      hi: `
## भारत के जीवित मंदिर

पवित्र उपवन (विभिन्न क्षेत्रों में 'देवरकाडु', 'कावु', 'सरना' के रूप में जाने जाते हैं) जंगल या प्राकृतिक वनस्पति के टुकड़े होते हैं जो स्थानीय देवताओं को समर्पित होते हैं।

### संरक्षण की एक परंपरा
- **सामुदायिक संरक्षण**: इन उपवनों को स्थानीय समुदाय द्वारा सामाजिक परंपराओं और वर्जनाओं के माध्यम से संरक्षित किया जाता है जो शिकार या लकड़ी काटने पर रोक लगाते हैं।
- **जैव विविधता हॉटस्पॉट**: परिणामस्वरूप, पवित्र उपवन अक्सर दुर्लभ और स्थानिक प्रजातियों के समृद्ध भंडार होते हैं, जो मिनी-बायोस्फीयर रिजर्व के रूप में कार्य करते हैं। वे देशी वनस्पति युक्त होते हैं और कई प्रजातियों के जीन पूल को संरक्षित करते हैं।
- **पारिस्थितिक सेवाएं**: वे मिट्टी और जल संरक्षण, जलभृतों को रिचार्ज करने और आसपास के क्षेत्रों के लिए एक सूक्ष्म जलवायु प्रदान करने के लिए महत्वपूर्ण हैं।

### IKS दर्शन
पवित्र उपवनों की अवधारणा इस गहरी भारतीय मान्यता में निहित है कि प्रकृति स्वयं दिव्य है। यह आध्यात्मिक संबंध एक शक्तिशाली संरक्षण नैतिकता को बढ़ावा देता है जिसकी आधुनिक दृष्टिकोणों में अक्सर कमी होती है। उपवन की रक्षा करना केवल एक पर्यावरणीय कार्य नहीं बल्कि एक पवित्र कर्तव्य है।
      `,
    },
    summary: {
      en: 'Learn how community-protected sacred groves act as biodiversity hotspots and models for conservation.',
      hi: 'जानें कि समुदाय-संरक्षित पवित्र उपवन कैसे जैव विविधता हॉटस्पॉट और संरक्षण के मॉडल के रूप में कार्य करते हैं।',
    },
    estimatedTime: {
      en: '6 min read',
      hi: '६ मिनट पढ़ें',
    },
    icon: Sprout,
    imagePath: placeholderImages.modules['sacred-groves'].src,
    imageHint: placeholderImages.modules['sacred-groves'].hint,
  },
  {
    id: 'circular-economy-iks',
    title: {
      en: 'The IKS View on Circular Economy',
      hi: 'चक्रीय अर्थव्यवस्था पर IKS दृष्टिकोण',
    },
    category: {
      en: 'Sustainable Living',
      hi: 'सतत जीवन',
    },
    type: 'article',
    content: {
      en: `
## Waste is a Resource

The modern concept of a 'circular economy' - where waste is minimized and resources are reused - has deep roots in Indian traditions.

### Principles of Frugality and Reuse
- **Reduce, Reuse, Recycle**: Traditional Indian lifestyles inherently practiced these principles. Old clothes were turned into quilts, kitchen waste into compost, and materials were repaired rather than discarded.
- **Aparigraha (Non-possessiveness)**: This philosophical concept from Jainism and Yoga encourages taking only what is necessary, naturally leading to lower consumption and waste.
- **Respect for Resources**: Everything, from food to water, was seen as a divine gift, not to be wasted. This cultural mindset is the foundation of a circular economy.

### Example: The Bamboo Economy
Bamboo is a perfect example of a circular resource in IKS. It's fast-growing, versatile, and every part of the plant can be used - for construction, food, crafts, and even medicine. Its use exemplifies a low-waste, high-utility approach.
      `,
      hi: `
## अपशिष्ट एक संसाधन है

'चक्रीय अर्थव्यवस्था' की आधुनिक अवधारणा - जहां अपशिष्ट को कम किया जाता है और संसाधनों का पुन: उपयोग किया जाता है - की जड़ें भारतीय परंपराओं में गहरी हैं।

### मितव्ययिता और पुन: उपयोग के सिद्धांत
- **कम करें, पुन: उपयोग करें, रीसायकल करें**: पारंपरिक भारतीय जीवन शैली में स्वाभाविक रूप से इन सिद्धांतों का अभ्यास किया जाता था। पुराने कपड़ों को रजाई में, रसोई के कचरे को खाद में बदल दिया जाता था, और सामग्रियों को फेंकने के बजाय मरम्मत की जाती थी।
- **अपरिग्रह (गैर-अधिकार)**: जैन धर्म और योग से यह दार्शनिक अवधारणा केवल वही लेने के लिए प्रोत्साहित करती है जो आवश्यक है, स्वाभाविक रूप से कम खपत और कचरे की ओर ले जाती है।
- **संसाधनों के प्रति सम्मान**: भोजन से लेकर पानी तक, हर चीज को एक दिव्य उपहार के रूप में देखा जाता था, जिसे बर्बाद नहीं किया जाना चाहिए। यह सांस्कृतिक मानसिकता एक चक्रीय अर्थव्यवस्था की नींव है।

### उदाहरण: बांस अर्थव्यवस्था
बांस IKS में एक चक्रीय संसाधन का एक आदर्श उदाहरण है। यह तेजी से बढ़ने वाला, बहुमुखी है, और पौधे के हर हिस्से का उपयोग किया जा सकता है - निर्माण, भोजन, शिल्प और यहां तक कि दवा के लिए भी। इसका उपयोग कम-अपशिष्ट, उच्च-उपयोगिता दृष्टिकोण का उदाहरण है।
      `,
    },
    summary: {
      en: "Discover how principles like 'Aparigraha' and traditional practices of reuse form the basis of a circular economy.",
      hi: "'अपरिग्रह' जैसे सिद्धांत और पुन: उपयोग की पारंपरिक प्रथाएं कैसे चक्रीय अर्थव्यवस्था का आधार बनती हैं, इसकी खोज करें।",
    },
    estimatedTime: {
      en: '7 min read',
      hi: '७ मिनट पढ़ें',
    },
    icon: Recycle,
    imagePath: placeholderImages.modules['circular-economy-iks'].src,
    imageHint: placeholderImages.modules['circular-economy-iks'].hint,
  },
  {
    id: 'panchmahabhuta',
    title: {
        en: "The Five Great Elements",
        hi: "पंचमहाभूत"
    },
    category: {
        en: "IKS Philosophy",
        hi: "IKS दर्शन"
    },
    type: "article",
    content: {
        en: `
## Understanding the Panchamahabhuta

The concept of Panchamahabhuta (Five Great Elements) is a foundational principle in many Indian philosophies, including Ayurveda and Yoga. It states that all of creation, including the human body, is made up of five essential elements.

### The Five Elements
1.  **Prithvi (Earth)**: Represents solid matter, structure, and stability.
2.  **Jal (Water)**: Represents liquid matter, flow, and cohesion.
3.  **Agni (Fire)**: Represents energy, transformation, and metabolism.
4.  **Vayu (Air)**: Represents gaseous matter, movement, and life force (prana).
5.  **Akasha (Ether/Space)**: Represents the space in which everything exists, consciousness.

### Connection to Sustainability
Understanding the world through the lens of the Panchamahabhuta fosters a deep respect for the environment.
- **Holistic View**: It teaches that our bodies are a microcosm of the universe. Harming the elements in nature is akin to harming ourselves.
- **Balance**: Just as health is a balance of these elements within us, ecological health is a balance of these elements in the environment. Pollution of water (Jal) or air (Vayu) directly impacts the balance of our own internal systems.
- **Conscious Living**: This framework encourages us to live in a way that respects and maintains the purity and balance of all five elements, forming the spiritual basis for sustainable living.
        `,
        hi: `
## पंचमहाभूत को समझना

पंचमहाभूत (पांच महान तत्व) की अवधारणा आयुर्वेद और योग सहित कई भारतीय दर्शनों में एक मूलभूत सिद्धांत है। यह कहता है कि मानव शरीर सहित सभी सृष्टि, पांच आवश्यक तत्वों से बनी है।

### पांच तत्व
1.  **पृथ्वी**: ठोस पदार्थ, संरचना और स्थिरता का प्रतिनिधित्व करती है।
2.  **जल**: तरल पदार्थ, प्रवाह और सामंजस्य का प्रतिनिधित्व करता है।
3.  **अग्नि**: ऊर्जा, परिवर्तन और चयापचय का प्रतिनिधित्व करती है।
4.  **वायु**: गैसीय पदार्थ, गति और जीवन शक्ति (प्राण) का प्रतिनिधित्व करती है।
5.  **आकाश**: उस स्थान का प्रतिनिधित्व करता है जिसमें सब कुछ मौजूद है, चेतना।

### स्थिरता से संबंध
पंचमहाभूत के नजरिए से दुनिया को समझना पर्यावरण के प्रति गहरा सम्मान पैदा करता है।
- **समग्र दृष्टिकोण**: यह सिखाता है कि हमारे शरीर ब्रह्मांड का एक सूक्ष्म जगत हैं। प्रकृति में तत्वों को नुकसान पहुंचाना खुद को नुकसान पहुंचाने के समान है।
- **संतुलन**: जैसे स्वास्थ्य हमारे भीतर इन तत्वों का संतुलन है, वैसे ही पारिस्थितिक स्वास्थ्य पर्यावरण में इन तत्वों का संतुलन है। जल (जल) या वायु (वायु) का प्रदूषण सीधे हमारे अपने आंतरिक प्रणालियों के संतुलन को प्रभावित करता है।
- **सचेत जीवन**: यह ढाँचा हमें इस तरह से जीने के लिए प्रोत्साहित करता है जो सभी पांच तत्वों की शुद्धता और संतुलन का सम्मान और रखरखाव करता है, जो स्थायी जीवन के लिए आध्यात्मिक आधार बनाता है।
        `
    },
    summary: {
        en: "Learn about the Panchamahabhuta (five great elements) and how this philosophy connects our personal well-being to environmental health.",
        hi: "पंचमहाभूत (पांच महान तत्व) के बारे में जानें और यह दर्शन कैसे हमारे व्यक्तिगत कल्याण को पर्यावरणीय स्वास्थ्य से जोड़ता है।"
    },
    estimatedTime: {
        en: "9 min read",
        hi: "९ मिनट पढ़ें"
    },
    icon: Mountain,
    imagePath: placeholderImages.modules.panchmahabhuta.src,
    imageHint: placeholderImages.modules.panchmahabhuta.hint
  }
];
