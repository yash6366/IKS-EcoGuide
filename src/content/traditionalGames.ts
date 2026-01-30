
import type { TraditionalGameInfo } from '@/types/iks';
import { Shield, PawPrint, Dices, BrainCircuit, Flame } from 'lucide-react';

export const traditionalGames: TraditionalGameInfo[] = [
  {
    id: 'chaturanga',
    name: {
      en: 'Chaturanga',
      hi: 'चतुरंग',
    },
    description: {
      en: 'The ancient Indian precursor to modern chess, a game of strategy representing a battlefield.',
      hi: 'आधुनिक शतरंज का प्राचीन भारतीय अग्रदूत, एक रणनीति का खेल जो एक युद्धक्षेत्र का प्रतिनिधित्व करता है।',
    },
    icon: Shield,
    imagePath: 'https://picsum.photos/seed/chaturanga-game/600/400',
    imageHint: 'ancient chess board',
    purposeLearningOutcome: {
      en: 'Develops strategic thinking, foresight, and understanding of coordinated military formations.',
      hi: 'रणनीतिक सोच, दूरदर्शिता और समन्वित सैन्य संरचनाओं की समझ विकसित करता है।',
    },
    iksConnection: {
      en: 'Reflects ancient Indian military strategy (Chaturanga-bala) and the concept of Rajadharma (the duty of kings).',
      hi: 'प्राचीन भारतीय सैन्य रणनीति (चतुरंग-बल) और राजधर्म (राजाओं का कर्तव्य) की अवधारणा को दर्शाता है।',
    },
    detailedContent: {
        en: `
## The Birth of Strategy
Chaturanga, which means "four limbs" in Sanskrit, refers to the four divisions of the ancient Indian army: infantry, cavalry, elephants, and chariots. The game is a simulation of a war, where victory is achieved by checkmating the opponent's Raja (King).

### Key Differences from Modern Chess:
- **The Elephant (Gaja)**: In Chaturanga, the piece corresponding to the modern Bishop was the Elephant. It moved two squares diagonally, jumping over any intervening piece. This is a much more restricted movement than the modern Bishop.
- **The Chariot (Ratha)**: This piece moved exactly like the modern Rook.
- **The Horse (Ashva)**: This piece moved exactly like the modern Knight.
- **The Pawns (Padati)**: Pawns moved one square forward but did not have the initial two-square move option. They captured diagonally forward. Promotion rules were simpler, often to the piece of the starting file (e.g., a pawn reaching the back rank on the elephant's file would become an elephant).
- **The King (Raja)**: Moved one square in any direction, just like the modern King.

### Winning the Game
The primary objective was to capture the opponent's King. Unlike modern chess where checkmate ends the game, in some versions of Chaturanga, baring the King (capturing all his pieces except the King itself) was also a form of victory.

Chaturanga is not just a game; it's a cultural artifact that teaches principles of governance, warfare, and decision-making, deeply embedded in the Indian subcontinent's history.
        `,
        hi: `
## रणनीति का जन्म
चतुरंग, जिसका संस्कृत में अर्थ "चार अंग" है, प्राचीन भारतीय सेना के चार प्रभागों को संदर्भित करता है: पैदल सेना, घुड़सवार सेना, हाथी और रथ। यह खेल एक युद्ध का अनुकरण है, जहाँ प्रतिद्वंद्वी के राजा (राजा) को मात देकर जीत हासिल की जाती है।

### आधुनिक शतरंज से मुख्य अंतर:
- **हाथी (गज)**: चतुरंग में, आधुनिक बिशप के अनुरूप मोहरा हाथी था। यह तिरछे दो वर्ग चलता था, किसी भी बीच के मोहरे पर कूदता हुआ। यह आधुनिक बिशप की तुलना में बहुत अधिक प्रतिबंधित आंदोलन है।
- **रथ**: यह मोहरा आधुनिक किश्ती की तरह ही चलता था।
- **घोड़ा (अश्व)**: यह मोहरा आधुनिक घोड़े की तरह ही चलता था।
- **प्यादे (पदाति)**: प्यादे एक वर्ग आगे बढ़ते थे लेकिन उनके पास प्रारंभिक दो-वर्ग चाल का विकल्प नहीं था। वे तिरछे आगे कब्जा करते थे। पदोन्नति के नियम सरल थे, अक्सर शुरुआती फ़ाइल के मोहरे के लिए (उदाहरण के लिए, हाथी की फ़ाइल पर पिछली रैंक तक पहुंचने वाला एक प्यादा हाथी बन जाएगा)।
- **राजा**: आधुनिक राजा की तरह ही किसी भी दिशा में एक वर्ग चलता था।

### खेल जीतना
प्राथमिक उद्देश्य प्रतिद्वंद्वी के राजा को पकड़ना था। आधुनिक शतरंज के विपरीत जहां शह और मात से खेल समाप्त होता है, चतुरंग के कुछ संस्करणों में, राजा को नंगा करना (राजा को छोड़कर उसके सभी मोहरों को पकड़ना) भी जीत का एक रूप था।

चतुरंग केवल एक खेल नहीं है; यह एक सांस्कृतिक कलाकृति है जो शासन, युद्ध और निर्णय लेने के सिद्धांत सिखाती है, जो भारतीय उपमहाद्वीप के इतिहास में गहराई से अंतर्निहित है।
        `
    }
  },
  {
    id: 'bagh-bakri',
    name: {
      en: 'Bagh-Bakri',
      hi: 'बाघ-बकरी',
    },
    description: {
      en: 'A strategic hunt game where goats try to trap tigers before the tigers eat them.',
      hi: 'एक रणनीतिक शिकार खेल जहां बकरियां बाघों को खाने से पहले उन्हें फंसाने की कोशिश करती हैं।',
    },
    icon: PawPrint,
    imagePath: 'https://picsum.photos/seed/bagh-bakri-game/600/400',
    imageHint: 'tiger goat game',
    purposeLearningOutcome: {
      en: 'Teaches asymmetric strategy, positional advantage, and the power of the collective versus the individual.',
      hi: 'विषम रणनीति, स्थितिगत लाभ, और व्यक्ति बनाम सामूहिक की शक्ति सिखाता है।',
    },
    iksConnection: {
      en: 'A folk game found across rural India, reflecting the predator-prey dynamics of the natural world and the importance of community cooperation.',
      hi: 'पूरे ग्रामीण भारत में पाया जाने वाला एक लोक खेल, जो प्राकृतिक दुनिया की शिकारी-शिकार की गतिशीलता और सामुदायिक सहयोग के महत्व को दर्शाता है।',
    },
    detailedContent: {
        en: `
## The Hunt and the Herd
Bagh-Bakri (Tiger-Goat) is a fascinating two-player abstract strategy game. One player controls four tigers, and the other player controls twenty goats.

### Game Phases:
1.  **Placement Phase**: The player controlling the goats places them one by one on the empty intersections of the board. Tigers can already start moving and capturing during this phase.
2.  **Movement Phase**: Once all twenty goats are placed, the movement phase begins for both players.

### Rules of Movement:
- **Tigers**: A tiger can move to an adjacent empty intersection along a line. To capture a goat, a tiger must jump over a single goat into an empty space immediately behind it, similar to checkers. Tigers can capture multiple goats in a single turn if the opportunity arises.
- **Goats**: A goat can move to an adjacent empty intersection. Goats cannot capture tigers.

### Winning Conditions:
- **The Tiger player wins** by capturing a certain number of goats (usually five, but can vary).
- **The Goat player wins** by blocking all four tigers so that none of them can make a valid move.

This game is a brilliant example of asymmetrical gameplay, where two sides have different pieces, objectives, and abilities. It teaches valuable lessons in planning, sacrifice, and strategic encirclement.
        `,
        hi: `
## शिकार और झुंड
बाघ-बकरी एक आकर्षक दो-खिलाड़ियों का सार रणनीति खेल है। एक खिलाड़ी चार बाघों को नियंत्रित करता है, और दूसरा खिलाड़ी बीस बकरियों को नियंत्रित करता है।

### खेल के चरण:
1.  **स्थापन चरण**: बकरियों को नियंत्रित करने वाला खिलाड़ी उन्हें एक-एक करके बोर्ड के खाली चौराहों पर रखता है। बाघ इस चरण के दौरान पहले से ही चलना और कब्जा करना शुरू कर सकते हैं।
2.  **आंदोलन चरण**: एक बार सभी बीस बकरियां रख दी जाती हैं, तो दोनों खिलाड़ियों के लिए आंदोलन चरण शुरू होता है।

### आंदोलन के नियम:
- **बाघ**: एक बाघ एक रेखा के साथ एक आसन्न खाली चौराहे पर जा सकता है। एक बकरी को पकड़ने के लिए, एक बाघ को एक बकरी के ऊपर से कूदकर उसके ठीक पीछे एक खाली जगह में जाना चाहिए, जैसे कि चेकर्स में। अवसर मिलने पर बाघ एक ही बारी में कई बकरियों को पकड़ सकते हैं।
- **बकरियां**: एक बकरी एक आसन्न खाली चौराहे पर जा सकती है। बकरियां बाघों को नहीं पकड़ सकतीं।

### जीतने की शर्तें:
- **बाघ खिलाड़ी जीतता है** एक निश्चित संख्या में बकरियों (आमतौर पर पांच, लेकिन भिन्न हो सकता है) को पकड़कर।
- **बकरी खिलाड़ी जीतता है** सभी चार बाघों को अवरुद्ध करके ताकि उनमें से कोई भी वैध चाल न चल सके।

यह खेल विषम गेमप्ले का एक शानदार उदाहरण है, जहां दोनों पक्षों के अलग-अलग मोहरे, उद्देश्य और क्षमताएं हैं। यह योजना, बलिदान और रणनीतिक घेराबंदी में मूल्यवान सबक सिखाता है।
        `
    }
  },
  {
    id: 'chaupar',
    name: {
      en: 'Chaupar / Pachisi',
      hi: 'चौपड़ / पचीसी',
    },
    description: {
      en: "An ancient cross and circle board game, often called the 'national game of India'.",
      hi: "एक प्राचीन क्रॉस और सर्कल बोर्ड गेम, जिसे अक्सर 'भारत का राष्ट्रीय खेल' कहा जाता है।",
    },
    icon: Dices,
    imagePath: 'https://picsum.photos/seed/chaupar-game/600/400',
    imageHint: 'ancient board game',
    purposeLearningOutcome: {
      en: 'Teaches probability (through dice throws), strategic pawn movement, and risk management.',
      hi: 'संभाव्यता (पासा फेंकने के माध्यम से), रणनीतिक प्यादा आंदोलन और जोखिम प्रबंधन सिखाता है।',
    },
    iksConnection: {
      en: 'Famously depicted in the Mahabharata, the game is deeply tied to Indian mythology, royalty, and social life for centuries.',
      hi: 'महाभारत में प्रसिद्ध रूप से चित्रित, यह खेल सदियों से भारतीय पौराणिक कथाओं, राजघरानों और सामाजिक जीवन से गहराई से जुड़ा हुआ है।',
    },
    detailedContent: {
        en: `
## The Royal Game of India
Chaupar, also known as Pachisi, is a game of chance and skill that has been played in India for millennia. The board is typically made of cloth in the shape of a symmetrical cross.

### How to Play:
- **Objective**: To be the first player to move all of your pawns from the starting area, around the entire board, and back to the central home square (Charkoni).
- **Movement**: Movement is determined by the throw of cowrie shells or long dice. The number of shells landing with their openings upwards determines the number of spaces a pawn can move.
- **Pawns**: Each player usually has four pawns, which start in their respective home areas (Ghar).
- **Safe Squares**: Certain squares on the board are 'castles' or safe spots, where a pawn cannot be captured.
- **Capturing**: If a player's pawn lands on a square occupied by a single opponent's pawn (which is not a safe square), the opponent's pawn is 'captured' and sent back to its starting area.

The game is not just about racing to the finish. It involves complex strategies of when to move which pawn, whether to create 'safe' stacks of pawns, and when to risk moving a single pawn to capture an opponent. Its mention in epic tales like the Mahabharata highlights its cultural significance.
        `,
        hi: `
## भारत का शाही खेल
चौपड़, जिसे पचीसी के नाम से भी जाना जाता है, मौका और कौशल का एक खेल है जो भारत में सहस्राब्दियों से खेला जाता रहा है। बोर्ड आमतौर पर एक सममित क्रॉस के आकार में कपड़े से बना होता है।

### कैसे खेलें:
- **उद्देश्य**: अपने सभी प्यादों को शुरुआती क्षेत्र से, पूरे बोर्ड के चारों ओर, और वापस केंद्रीय घर वर्ग (चारकोनी) में ले जाने वाला पहला खिलाड़ी बनना।
- **आंदोलन**: आंदोलन कौड़ी के गोले या लंबे पासे के फेंकने से निर्धारित होता है। उनके मुंह ऊपर की ओर उतरने वाले गोलों की संख्या यह निर्धारित करती है कि एक प्यादा कितने स्थान चल सकता है।
- **प्यादे**: प्रत्येक खिलाड़ी के पास आमतौर पर चार प्यादे होते हैं, जो अपने-अपने घर के क्षेत्रों (घर) में शुरू होते हैं।
- **सुरक्षित वर्ग**: बोर्ड पर कुछ वर्ग 'महल' या सुरक्षित स्थान होते हैं, जहां एक प्यादा पकड़ा नहीं जा सकता।
- **पकड़ना**: यदि किसी खिलाड़ी का प्यादा किसी प्रतिद्वंद्वी के एकल प्यादे द्वारा कब्जा किए गए वर्ग पर उतरता है (जो एक सुरक्षित वर्ग नहीं है), तो प्रतिद्वंद्वी का प्यादा 'पकड़' लिया जाता है और उसके शुरुआती क्षेत्र में वापस भेज दिया जाता है।

यह खेल केवल खत्म करने की दौड़ के बारे में नहीं है। इसमें कौन सा प्यादा कब चलाना है, क्या प्यादों के 'सुरक्षित' ढेर बनाने हैं, और प्रतिद्वंद्वी को पकड़ने के लिए एकल प्यादा चलाने का जोखिम कब उठाना है, इसकी जटिल रणनीतियाँ शामिल हैं। महाभारत जैसी महाकाव्य कथाओं में इसका उल्लेख इसके सांस्कृतिक महत्व को उजागर करता है।
        `
    }
  },
  {
    id: 'sarp-rajju',
    name: {
      en: 'Sarp-Rajju (Snakes & Ladders)',
      hi: 'सर्प-रज्जु (सांप और सीढ़ी)',
    },
    description: {
      en: 'The original game of Snakes and Ladders, representing a journey of life shaped by karma.',
      hi: 'सांप और सीढ़ी का मूल खेल, जो कर्म से आकारित जीवन की यात्रा का प्रतिनिधित्व करता है।',
    },
    icon: Flame,
    imagePath: 'https://picsum.photos/seed/sarp-rajju-game/600/400',
    imageHint: 'snakes ladders game',
    purposeLearningOutcome: {
      en: 'A moral game teaching that virtues (ladders) elevate you, while vices (snakes) bring you down.',
      hi: 'एक नैतिक खेल जो सिखाता है कि गुण (सीढ़ी) आपको ऊपर उठाते हैं, जबकि अवगुण (सांप) आपको नीचे लाते हैं।',
    },
    iksConnection: {
      en: 'Known as "Gyan Chaupar", it originated as part of Jain and Hindu philosophies to teach about Dharma, Karma, and Moksha (liberation).',
      hi: '"ज्ञान चौपड़" के रूप में जाना जाने वाला, यह धर्म, कर्म और मोक्ष (मुक्ति) के बारे में सिखाने के लिए जैन और हिंदू दर्शन के हिस्से के रूप में उत्पन्न हुआ।',
    },
    detailedContent: {
        en: `
## The Karmic Journey
The game we know today as Snakes and Ladders originated in ancient India as "Gyan Chaupar" or "Moksha Patam". It was not merely for entertainment but was a profound tool for moral and spiritual instruction.

### The Symbolism:
- **The Board**: The game board represents life itself, a journey towards liberation.
- **The Ladders (Rajju - Ropes)**: These represent virtues and good deeds such as faith, generosity, and humility. Landing on a square with a ladder allows the player to ascend closer to the goal, symbolizing how virtues speed up spiritual progress.
- **The Snakes (Sarp)**: These represent vices and evil deeds like greed, anger, and dishonesty. Landing on a snake's head sends the player down the board, symbolizing how vices lead to a fall in life and spiritual setbacks.
- **The Goal**: The final square (often 100 or 72) represents Moksha, Vaikuntha, or liberation from the cycle of rebirth.

The game beautifully illustrates the Hindu concept of Karma – that for every action, there is a consequence. Good actions (ladders) elevate the soul, while bad actions (snakes) lead to rebirth in lower forms of life. It teaches that while destiny (the roll of the dice) plays a role, our choices (the virtues and vices we embrace) ultimately determine the path of our life's journey.
        `,
        hi: `
## कर्म यात्रा
आज हम जिस खेल को सांप और सीढ़ी के रूप में जानते हैं, उसकी उत्पत्ति प्राचीन भारत में "ज्ञान चौपड़" या "मोक्ष पटम" के रूप में हुई थी। यह केवल मनोरंजन के लिए नहीं था, बल्कि नैतिक और आध्यात्मिक शिक्षा के लिए एक गहरा उपकरण था।

### प्रतीकवाद:
- **बोर्ड**: खेल का बोर्ड जीवन का ही प्रतिनिधित्व करता है, जो मुक्ति की ओर एक यात्रा है।
- **सीढ़ियाँ (रज्जु - रस्सियाँ)**: ये गुण और अच्छे कर्मों जैसे विश्वास, उदारता और विनम्रता का प्रतिनिधित्व करते हैं। सीढ़ी वाले वर्ग पर उतरने से खिलाड़ी लक्ष्य के करीब चढ़ सकता है, जो यह दर्शाता है कि गुण आध्यात्मिक प्रगति को कैसे गति देते हैं।
- **सांप (सर्प)**: ये अवगुण और बुरे कर्मों जैसे लालच, क्रोध और बेईमानी का प्रतिनिधित्व करते हैं। सांप के सिर पर उतरने से खिलाड़ी बोर्ड से नीचे चला जाता है, जो यह दर्शाता है कि अवगुण जीवन में गिरावट और आध्यात्मिक असफलताओं का कारण कैसे बनते हैं।
- **लक्ष्य**: अंतिम वर्ग (अक्सर 100 या 72) मोक्ष, वैकुंठ, या पुनर्जन्म के चक्र से मुक्ति का प्रतिनिधित्व करता है।

यह खेल कर्म की हिंदू अवधारणा को खूबसूरती से दर्शाता है - कि हर क्रिया के लिए, एक परिणाम होता है। अच्छे कर्म (सीढ़ी) आत्मा को ऊपर उठाते हैं, जबकि बुरे कर्म (सांप) जीवन के निचले रूपों में पुनर्जन्म की ओर ले जाते हैं। यह सिखाता है कि जबकि भाग्य (पासे का रोल) एक भूमिका निभाता है, हमारी पसंद (गुण और अवगुण जिन्हें हम अपनाते हैं) अंततः हमारे जीवन की यात्रा का मार्ग निर्धारित करते हैं।
        `
    }
  },
  {
    id: 'dash-guti',
    name: {
      en: 'Dash-Guti',
      hi: 'दश-गुटी',
    },
    description: {
      en: 'A two-player abstract strategy game from Eastern India, similar to draughts or checkers.',
      hi: 'पूर्वी भारत का एक दो-खिलाड़ियों का सार रणनीति खेल, जो ड्राफ्ट या चेकर्स के समान है।',
    },
    icon: BrainCircuit,
    imagePath: 'https://picsum.photos/seed/dash-guti-game/600/400',
    imageHint: 'strategy board game',
    purposeLearningOutcome: {
      en: 'Promotes tactical thinking, planning, and the ability to foresee opponent moves.',
      hi: 'सामरिक सोच, योजना और प्रतिद्वंद्वी की चालों का पूर्वानुमान लगाने की क्षमता को बढ़ावा देता है।',
    },
    iksConnection: {
      en: 'Part of a large family of "Guti" (bead/pawn) games played across the Indian subcontinent, highlighting regional variations in game design.',
      hi: 'पूरे भारतीय उपमहाद्वीप में खेले जाने वाले "गुटी" (मनका/प्यादा) खेलों के एक बड़े परिवार का हिस्सा, जो खेल डिजाइन में क्षेत्रीय विविधताओं को उजागर करता है।',
    },
    detailedContent: {
        en: `
## A Game of Lines and Jumps
Dash-Guti is a strategic board game that belongs to the Alquerque family of games. It is played on a specific board layout consisting of two interconnected triangles.

### The Setup:
- Each player has ten pieces (guti).
- The pieces are arranged on the board, leaving the central point empty.

### How to Play:
- **Movement**: A piece can move one step to an adjacent empty point along any of the marked lines.
- **Capture**: A piece can capture an opponent's piece by jumping over it to an empty point immediately behind. The jump must be along a straight line. Multiple captures can be made in a single turn if possible.
- **Mandatory Capture**: If a capture is possible, it must be made.

### Winning the Game:
A player wins by capturing all of the opponent's pieces.

Dash-Guti, like many traditional board games, is simple to learn but offers deep strategic complexity. It requires players to balance offense and defense, set up traps, and anticipate the opponent's strategy, making it an excellent exercise for the mind.
        `,
        hi: `
## रेखाओं और छलांगों का खेल
दश-गुटी एक रणनीतिक बोर्ड गेम है जो अल्बुकर्क परिवार के खेलों से संबंधित है। यह दो जुड़े हुए त्रिकोणों से युक्त एक विशिष्ट बोर्ड लेआउट पर खेला जाता है।

### सेटअप:
- प्रत्येक खिलाड़ी के पास दस मोहरे (गुटी) होते हैं।
- मोहरों को बोर्ड पर व्यवस्थित किया जाता है, जिससे केंद्रीय बिंदु खाली रह जाता है।

### कैसे खेलें:
- **आंदोलन**: एक मोहरा किसी भी चिह्नित रेखा के साथ एक आसन्न खाली बिंदु पर एक कदम चल सकता है।
- **कब्जा**: एक मोहरा एक प्रतिद्वंद्वी के मोहरे पर कूदकर उसके ठीक पीछे एक खाली बिंदु पर जाकर उसे पकड़ सकता है। छलांग एक सीधी रेखा में होनी चाहिए। यदि संभव हो तो एक ही बारी में कई कब्जे किए जा सकते हैं।
- **अनिवार्य कब्जा**: यदि कोई कब्जा संभव है, तो उसे किया जाना चाहिए।

### खेल जीतना:
एक खिलाड़ी प्रतिद्वंद्वी के सभी मोहरों को पकड़कर जीतता है।

दश-गुटी, कई पारंपरिक बोर्ड खेलों की तरह, सीखना आसान है लेकिन गहरी रणनीतिक जटिलता प्रदान करता है। इसके लिए खिलाड़ियों को अपराध और रक्षा को संतुलित करने, जाल स्थापित करने और प्रतिद्वंद्वी की रणनीति का अनुमान लगाने की आवश्यकता होती है, जिससे यह दिमाग के लिए एक उत्कृष्ट व्यायाम बन जाता है।
        `
    }
  }
];
