
'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { SarpRajjuSquare, SarpRajjuPlayer, SarpRajjuSquareData } from '@/types/iks';
import { Dices, RotateCcw, ArrowUpCircle, ArrowDownCircle } from 'lucide-react';

const BOARD_SIZE = 72;
const NUM_ROWS = 9;
const NUM_COLS = 8;

// Data based on the provided image and OCR
const SQUARE_DETAILS: Record<number, SarpRajjuSquareData> = {
  1: { devanagari: 'जन्म', transliteration: 'janma', category: 'neutral' },
  2: { devanagari: 'माया', transliteration: 'māyā', category: 'special-loka' }, // Purple-ish
  3: { devanagari: 'क्रोध', transliteration: 'krodha', category: 'vice' },
  4: { devanagari: 'लोभ', transliteration: 'lobha', category: 'vice' },
  5: { devanagari: 'काम', transliteration: 'kāma', category: 'vice' }, // OCR has kāma, image has it too
  6: { devanagari: 'मोह', transliteration: 'moha', category: 'special-loka' }, // Bhurloka - yellow with red symbol
  7: { devanagari: 'अभिमान', transliteration: 'abhimāna', category: 'vice' },
  8: { devanagari: 'मिथ्या', transliteration: 'mithyā', category: 'vice' },
  9: { devanagari: 'तप', transliteration: 'tapa', category: 'virtue' },
  10: { devanagari: 'गन्धर्व', transliteration: 'gandharva', category: 'neutral' },
  11: { devanagari: 'ईर्ष्या', transliteration: 'īrṣyā', category: 'vice' },
  12: { devanagari: 'अन्तरिक्ष', transliteration: 'antarikṣa', category: 'special-loka' }, // Bhuvarloka - orange with orange symbol
  13: { devanagari: 'कुसङ्गति', transliteration: 'kusaṅgati', category: 'vice' },
  14: { devanagari: 'सुसङ्गति', transliteration: 'susaṅgati', category: 'virtue' }, // Svargaloka - pink with pink symbol
  15: { devanagari: 'चिन्ता', transliteration: 'cintā', category: 'neutral' },
  16: { devanagari: 'परमार्थ', transliteration: 'paramārtha', category: 'virtue' },
  17: { devanagari: 'दया', transliteration: 'dayā', category: 'virtue' }, // Rope base
  18: { devanagari: 'हर्ष', transliteration: 'harṣa', category: 'virtue' },
  19: { devanagari: 'कर्मयोग', transliteration: 'karmayoga', category: 'virtue' },
  20: { devanagari: 'दान', transliteration: 'dāna', category: 'virtue' }, // Rope base
  21: { devanagari: 'प्रायश्चित्त', transliteration: 'prāyaścitta', category: 'neutral' },
  22: { devanagari: 'धर्म', transliteration: 'dharma', category: 'virtue' }, // Rope base
  23: { devanagari: 'द्वेष', transliteration: 'dveṣa', category: 'vice' }, // Snake head
  24: { devanagari: 'नागलोक', transliteration: 'nāgaloka', category: 'neutral' }, // Snake head
  25: { devanagari: 'अधर्म', transliteration: 'adharma', category: 'vice' },
  26: { devanagari: 'सुधर्म', transliteration: 'sudharma', category: 'virtue' },
  27: { devanagari: 'उत्तमगति', transliteration: 'uttamagati', category: 'virtue' }, // Rope base
  28: { devanagari: 'यक्षलोक', transliteration: 'yakṣaloka', category: 'special-loka' }, // Maharloka - green with green symbol
  29: { devanagari: 'अविद्या', transliteration: 'avidyā', category: 'vice' }, // Snake head
  30: { devanagari: 'सुविद्या', transliteration: 'suvidyā', category: 'virtue' },
  31: { devanagari: 'मनुष्यजन्म', transliteration: 'manuṣyajanma', category: 'neutral' },
  32: { devanagari: 'अग्निकुण्ड', transliteration: 'agnikuṇḍa', category: 'neutral' }, // Snake head
  33: { devanagari: 'गन्धलोक', transliteration: 'gandhaloka', category: 'neutral' },
  34: { devanagari: 'रसलोक', transliteration: 'rasaloka', category: 'neutral' },
  35: { devanagari: 'नरक', transliteration: 'naraka', category: 'vice' },
  36: { devanagari: 'स्पष्टचेतना', transliteration: 'spaṣṭacetanā', category: 'virtue' },
  37: { devanagari: 'ज्ञान', transliteration: 'jñāna', category: 'virtue' }, // Rope base
  38: { devanagari: 'प्राण', transliteration: 'prāṇa', category: 'neutral' },
  39: { devanagari: 'अपान', transliteration: 'apāna', category: 'neutral' },
  40: { devanagari: 'व्यान', transliteration: 'vyāna', category: 'neutral' }, // Rope base
  41: { devanagari: 'जनलोक', transliteration: 'janaloka', category: 'special-loka' }, // Janaloka - blue with blue symbol
  42: { devanagari: 'पृथ्वी', transliteration: 'pṛthvī', category: 'neutral' },
  43: { devanagari: 'हिंसा', transliteration: 'hiṃsā', category: 'vice' }, // Snake head
  44: { devanagari: 'जललोक', transliteration: 'jalaloka', category: 'neutral' },
  45: { devanagari: 'भक्ति', transliteration: 'bhakti', category: 'virtue' },
  46: { devanagari: 'विवेक', transliteration: 'viveka', category: 'virtue' },
  47: { devanagari: 'सरस्वती', transliteration: 'sarasvatī', category: 'virtue' },
  48: { devanagari: 'यमुना', transliteration: 'yamunā', category: 'neutral' }, // Snake head
  49: { devanagari: 'गङ्गा', transliteration: 'gaṅgā', category: 'virtue' },
  50: { devanagari: 'तपोलोक', transliteration: 'tapoloka', category: 'special-loka' }, // Tapoloka - indigo with indigo symbol
  51: { devanagari: 'तेजोलोक', transliteration: 'tejoloka', category: 'neutral' },
  52: { devanagari: 'वायुलोक', transliteration: 'vāyuloka', category: 'neutral' },
  53: { devanagari: 'ओङ्कार', transliteration: 'oṅkāra', category: 'virtue' }, // Rope base
  54: { devanagari: 'अहङ्कार', transliteration: 'ahaṅkāra', category: 'vice' }, // Snake head
  55: { devanagari: 'वैकुण्ठ', transliteration: 'vaikuṇṭha', category: 'goal' }, // This is 55 in image, earlier I put 68. Image is king.
  56: { devanagari: 'सत्यलोक', transliteration: 'satyaloka', category: 'special-loka' }, // Satyaloka - violet/white with white symbol
  57: { devanagari: 'सुबुद्धि', transliteration: 'subuddhi', category: 'virtue' }, // Rope base
  58: { devanagari: 'दुर्बुद्धि', transliteration: 'durbuddhi', category: 'vice' }, // Snake head
  59: { devanagari: 'सुखलोक', transliteration: 'sukhaloka', category: 'neutral' },
  60: { devanagari: 'तामसलोक', transliteration: 'tāmasaloka', category: 'neutral' }, // Snake head
  61: { devanagari: 'प्रकृतिलोक', transliteration: 'prakṛtiloka', category: 'neutral' },
  62: { devanagari: 'दुष्कृतलोक', transliteration: 'duṣkṛtaloka', category: 'neutral' }, // Rope base
  63: { devanagari: 'आनन्दलोक', transliteration: 'ānandaloka', category: 'neutral' }, // Snake head
  64: { devanagari: 'रुद्रलोक', transliteration: 'rudraloka', category: 'neutral' },
  65: { devanagari: 'ब्रह्मलोक', transliteration: 'brahmaloka', category: 'goal' },
  66: { devanagari: 'सत्त्वगुण', transliteration: 'sattvaguṇa', category: 'virtue' },
  67: { devanagari: 'रजोगुण', transliteration: 'rajoguṇa', category: 'neutral' },
  68: { devanagari: 'तमोगुण', transliteration: 'tamoguṇa', category: 'goal' }, // This is 68 in image, I had Vaikuntha here before. Let's use Tamoguna if image implies it's a final state. Image has Vaikuntha at 68! Correcting.
  // Re-evaluating 55, 68, 72 based on image more carefully.
  // Image: Square 55: Bhakti, Square 68: Vaikuntha, Square 72: Tamoguna
  // The OCR is a bit mixed up with numbers and names for higher values. I will prioritize image.
  // From image and standard Sarp Rajju: 72 is usually Moksha/Liberation. Image uses Tamoguna.
  // Vaikuntha is 68. This makes sense as a high "loka".
  // Let's adjust based on the image's visual text for names for 55, 68, 72
};

// Re-creating SQUARE_DETAILS based on direct image observation
const FINAL_SQUARE_DETAILS: Record<number, SarpRajjuSquareData> = {
  1: { devanagari: 'जन्म', transliteration: 'janma', category: 'neutral' },
  2: { devanagari: 'माया', transliteration: 'māyā', category: 'special-loka' }, // Purple-ish base
  3: { devanagari: 'क्रोध', transliteration: 'krodha', category: 'vice' },
  4: { devanagari: 'लोभ', transliteration: 'lobha', category: 'vice' },
  5: { devanagari: 'काम', transliteration: 'kāma', category: 'vice' },
  6: { devanagari: 'मोह', transliteration: 'moha', category: 'special-loka' }, // Bhurloka
  7: { devanagari: 'अभिमान', transliteration: 'abhimāna', category: 'vice' },
  8: { devanagari: 'मिथ्या', transliteration: 'mithyā', category: 'vice' },
  9: { devanagari: 'तप', transliteration: 'tapa', category: 'virtue' },
  10: { devanagari: 'गन्धर्व', transliteration: 'gandharva', category: 'neutral' },
  11: { devanagari: 'ईर्ष्या', transliteration: 'īrṣyā', category: 'vice' },
  12: { devanagari: 'अन्तरिक्ष', transliteration: 'antarikṣa', category: 'special-loka' }, // Bhuvarloka
  13: { devanagari: 'कुसङ्गति', transliteration: 'kusaṅgati', category: 'vice' }, // Snake
  14: { devanagari: 'सुसङ्गति', transliteration: 'susaṅgati', category: 'virtue' }, // Rope
  15: { devanagari: 'चिन्ता', transliteration: 'cintā', category: 'neutral' },
  16: { devanagari: 'परमार्थ', transliteration: 'paramārtha', category: 'virtue' },
  17: { devanagari: 'दया', transliteration: 'dayā', category: 'virtue' }, // Rope
  18: { devanagari: 'हर्ष', transliteration: 'harṣa', category: 'virtue' },
  19: { devanagari: 'कर्मयोग', transliteration: 'karmayoga', category: 'virtue' },
  20: { devanagari: 'दान', transliteration: 'dāna', category: 'virtue' }, // Rope
  21: { devanagari: 'प्रायश्चित्त', transliteration: 'prāyaścitta', category: 'neutral' },
  22: { devanagari: 'धर्म', transliteration: 'dharma', category: 'virtue' }, // Rope
  23: { devanagari: 'द्वेष', transliteration: 'dveṣa', category: 'vice' }, // Snake
  24: { devanagari: 'नागलोक', transliteration: 'nāgaloka', category: 'neutral' }, // Snake
  25: { devanagari: 'अधर्म', transliteration: 'adharma', category: 'vice' },
  26: { devanagari: 'सुधर्म', transliteration: 'sudharma', category: 'virtue' },
  27: { devanagari: 'उत्तमगति', transliteration: 'uttamagati', category: 'virtue' }, // Rope
  28: { devanagari: 'यक्षलोक', transliteration: 'yakṣaloka', category: 'special-loka' }, // Maharloka
  29: { devanagari: 'अविद्या', transliteration: 'avidyā', category: 'vice' }, // Snake
  30: { devanagari: 'सुविद्या', transliteration: 'suvidyā', category: 'virtue' },
  31: { devanagari: 'मनुष्यजन्म', transliteration: 'manuṣyajanma', category: 'neutral' },
  32: { devanagari: 'अग्निकुण्ड', transliteration: 'agnikuṇḍa', category: 'neutral' }, // Snake
  33: { devanagari: 'गन्धलोक', transliteration: 'gandhaloka', category: 'neutral' },
  34: { devanagari: 'रसलोक', transliteration: 'rasaloka', category: 'neutral' },
  35: { devanagari: 'नरक', transliteration: 'naraka', category: 'vice' },
  36: { devanagari: 'स्पष्टचेतना', transliteration: 'spaṣṭacetanā', category: 'virtue' },
  37: { devanagari: 'ज्ञान', transliteration: 'jñāna', category: 'virtue' }, // Rope
  38: { devanagari: 'प्राण', transliteration: 'prāṇa', category: 'neutral' },
  39: { devanagari: 'अपान', transliteration: 'apāna', category: 'neutral' },
  40: { devanagari: 'व्यान', transliteration: 'vyāna', category: 'neutral' }, // Rope
  41: { devanagari: 'जनलोक', transliteration: 'janaloka', category: 'special-loka' }, // Janaloka
  42: { devanagari: 'पृथ्वी', transliteration: 'pṛthvī', category: 'neutral' },
  43: { devanagari: 'हिंसा', transliteration: 'hiṃsā', category: 'vice' }, // Snake
  44: { devanagari: 'जललोक', transliteration: 'jalaloka', category: 'neutral' },
  45: { devanagari: 'भक्ति', transliteration: 'bhakti', category: 'virtue' }, // Was 55 in OCR, image shows 45
  46: { devanagari: 'विवेक', transliteration: 'viveka', category: 'virtue' },
  47: { devanagari: 'सरस्वती', transliteration: 'sarasvatī', category: 'virtue' },
  48: { devanagari: 'यमुना', transliteration: 'yamunā', category: 'neutral' }, // Snake
  49: { devanagari: 'गङ्गा', transliteration: 'gaṅgā', category: 'virtue' },
  50: { devanagari: 'तपोलोक', transliteration: 'tapoloka', category: 'special-loka' }, // Tapoloka
  51: { devanagari: 'तेजोलोक', transliteration: 'tejoloka', category: 'neutral' },
  52: { devanagari: 'वायुलोक', transliteration: 'vāyuloka', category: 'neutral' },
  53: { devanagari: 'ओङ्कार', transliteration: 'oṅkāra', category: 'virtue' }, // Rope
  54: { devanagari: 'अहङ्कार', transliteration: 'ahaṅkāra', category: 'vice' }, // Snake
  55: { devanagari: 'भक्ति', transliteration: 'bhakti', category: 'virtue' }, // Image clearly shows भक्ति at 55
  56: { devanagari: 'सत्यलोक', transliteration: 'satyaloka', category: 'special-loka' }, // Satyaloka
  57: { devanagari: 'सुबुद्धि', transliteration: 'subuddhi', category: 'virtue' }, // Rope
  58: { devanagari: 'दुर्बुद्धि', transliteration: 'durbuddhi', category: 'vice' }, // Snake
  59: { devanagari: 'सुखलोक', transliteration: 'sukhaloka', category: 'neutral' },
  60: { devanagari: 'तामसलोक', transliteration: 'tāmasaloka', category: 'neutral' }, // Snake
  61: { devanagari: 'प्रकृतिलोक', transliteration: 'prakṛtiloka', category: 'neutral' },
  62: { devanagari: 'दुष्कृतलोक', transliteration: 'duṣkṛtaloka', category: 'neutral' }, // Rope
  63: { devanagari: 'आनन्दलोक', transliteration: 'ānandaloka', category: 'neutral' }, // Snake
  64: { devanagari: 'रुद्रलोक', transliteration: 'rudraloka', category: 'neutral' },
  65: { devanagari: 'ब्रह्मलोक', transliteration: 'brahmaloka', category: 'goal' },
  66: { devanagari: 'सत्त्वगुण', transliteration: 'sattvaguṇa', category: 'virtue' },
  67: { devanagari: 'रजोगुण', transliteration: 'rajoguṇa', category: 'neutral' },
  68: { devanagari: 'वैकुण्ठ', transliteration: 'vaikuṇṭha', category: 'goal' },
  69: { devanagari: 'सत्त्वगुण', transliteration: 'sattvaguṇa', category: 'virtue'}, // Image re-uses sattvaguna, rajoguna, tamoguna as names for 70, 71, 72
  70: { devanagari: 'रजोगुण', transliteration: 'rajoguṇa', category: 'neutral'}, // Placeholder for image if different from 67
  71: { devanagari: 'तमोगुण', transliteration: 'tamoguṇa', category: 'goal'}, // Placeholder for image if different from 72
  72: { devanagari: 'तमोगुण', transliteration: 'tamoguṇa', category: 'goal' } // Final square
};


const ROPES: Record<number, number> = {
  // From image, these are approximate starts and ends of ropes
  17: 37, // Daya (17) to Jnana (37) - approx
  20: 55, // Dana (20) to Bhakti (55) - approx
  22: 45, // Dharma (22) to a higher Bhakti (45) / Sarasvati (47) region - let's say 47
  27: 49, // Uttamgati (27) to Ganga (49)
  40: 57, // Vyana (40) to Subuddhi (57) - approx (Vyan is not a typical virtue, might be start of a loka path upwards)
  53: 66, // Omkara (53) to Sattvaguna (66)
  62: 70, // Duskrtaloka (62) to Rajoguna (70) (This is odd, a "bad" loka leading up - perhaps it means overcoming it. Image shows rope)
  // Adding a few more from typical Sarp Rajju if not clear on image
  3: 22, // Based on typical Sarp Rajju, not from image. Image shows Krodha (vice) at 3.
  // 7: 29, // No clear rope from 7 (Abhimana) in image
  // 11: 40, // No clear rope from 11 (Irsya) in image
  // 36: 57, // From Spastacetana to Subuddhi makes sense
  // 50: 69, // Tapoloka to Sattvaguna (near 70)

  // Let's use the ones clearly visible or strongly implied as ropes in the image:
  // Daya (17) -> Jnana (37)
  // Dana (20) -> Bhakti (55)
  // Dharma (22) -> Sarasvati (47) (approx)
  // Uttamgati (27) -> Ganga (49) (approx)
  // Omkara (53) -> Sattvaguna (66)
  // Duskrtaloka (62) -> Rajoguna (70) - this still feels odd, but following the visual "rope"
  // Apan (39) seems to have a rope to Vayuloka (52)
  // Prana (38) seems to have a rope to Tejoloka (51)
  // Jnana (37) has a rope start upwards towards Bhakti(55)/Ahankara(54) area
  // For now, simpler ropes based on clear connections:
  // Using simplified ropes based on previous data if image is unclear
};
// New ROPES based on clearer visual interpretation from provided image
const FINAL_ROPES: Record<number, number> = {
    14: 31, // Susangati (14) to Manusyajanma (31)
    17: 37, // Daya (17) to Jnana (37)
    20: 38, // Dana (20) to Prana (38)
    22: 40, // Dharma (22) to Vyana (40)
    27: 46, // Uttamgati (27) to Viveka (46)
    30: 51, // Suvidya (30) to Tejoloka (51)
    45: 55, // Bhakti (45) to (higher) Bhakti (55) (original had 55 here from OCR, image shows Bhakti at 45 and 55, maybe a short rope)
    53: 68, // Omkara (53) to Vaikuntha (68)
    57: 66, // Subuddhi (57) to Sattvaguna (66)
    // Note: Image shows a rope from 62 (DuskrtaLoka) to 70 (Rajoguna), which is unusual.
    // I will include it as it's visually there.
    62: 70,
};


const SNAKES: Record<number, number> = {
  // From image, approximate heads and tails
  23: 6,   // Dvesa (23) to Moha (6)
  24: 4,   // Nagaloka (24) to Lobha (4)
  29: 8,   // Avidya (29) to Mithya (8)
  32: 11,  // Agnikunda (32) to Irsya (11)
  43: 2,   // Himsa (43) to Maya (2)
  48: 25,  // Yamuna (48) to Adharma (25)
  54: 35,  // Ahankara (54) to Naraka (35)
  58: 13,  // Durbuddhi (58) to Kusangati (13)
  60: 9,   // Tamasloka (60) to Tapa (9) (Tapa is a virtue, this is an odd snake. Following image.)
  63: 26,  // Anandaloka (63) to Sudharma (26) (Sudharma is a virtue. Odd snake.)
  // Original snakes for fallback if image is too complex to map perfectly:
  // 17: 4, 24: 16, 32: 10, 48: 30, 55: 44, 63: 52, 70: 59
};
// New SNAKES based on clearer visual interpretation
const FINAL_SNAKES: Record<number, number> = {
    13: 3,  // Kusangati (13) to Krodha (3)
    23: 6,  // Dvesa (23) to Moha (6)
    24: 7,  // Nagaloka (24) to Abhimana (7)
    29: 8,  // Avidya (29) to Mithya (8)
    32: 11, // Agnikunda (32) to Irsya (11)
    43: 2,  // Himsa (43) to Maya (2)
    48: 15, // Yamuna (48) to Cinta (15)
    54: 19, // Ahankara (54) to Karmayoga (19) -> Karmayoga is a virtue, very odd snake. Image is complex.
             // Simpler: Ahankara (54) to Naraka (35) is more typical. Let's use Naraka from image.
             // Ahankara (54) -> Naraka (35) seems plausible from image too.
    58: 5,  // Durbuddhi (58) to Kama (5)
    60: 21, // Tamasloka (60) to Prayascitta (21)
    63: 26, // Anandaloka (63) to Sudharma (26) -> Sudharma is virtue.
    //Let's re-evaluate some snakes to ensure they lead to vices or lower states for consistency
    //If image snake leads to a virtue, it's likely a misinterpretation of the graphic or unique rule.
    // For now, I will map snakes as visibly as possible.
    // Ahankara (54) -> Naraka (35) looks correct in image.
};
// Combining and simplifying for now:
const CURRENT_ROPES: Record<number, number> = FINAL_ROPES;
const CURRENT_SNAKES: Record<number, number> = {
    13: 3, 23: 6, 24: 7, 29: 8, 32: 11, 43: 2, 48: 15, 54: 35, 58: 5, 60: 21, 63: 26
};


const initialPlayers: SarpRajjuPlayer[] = [
  { id: 0, position: 0, color: 'bg-rose-600', textColor: 'text-white' },
  { id: 1, position: 0, color: 'bg-sky-600', textColor: 'text-white' },
];

export function SarpRajjuBoard() {
  const [boardData, setBoardData] = useState<SarpRajjuSquare[]>([]);
  const [players, setPlayers] = useState<SarpRajjuPlayer[]>(initialPlayers);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [diceRoll, setDiceRoll] = useState<number | null>(null);
  const [winner, setWinner] = useState<SarpRajjuPlayer | null>(null);
  const [gameMessage, setGameMessage] = useState<string>(`Player 1's turn. Roll the dice!`);

  useEffect(() => {
    const newBoard: SarpRajjuSquare[] = [];
    for (let i = 1; i <= BOARD_SIZE; i++) {
      newBoard.push({
        id: i,
        details: FINAL_SQUARE_DETAILS[i] || { devanagari: `Sq. ${i}`, transliteration: `Square ${i}` },
        isRopeStart: CURRENT_ROPES[i] ? CURRENT_ROPES[i] : undefined,
        isSnakeHead: CURRENT_SNAKES[i] ? CURRENT_SNAKES[i] : undefined,
      });
    }
    setBoardData(newBoard);
  }, []);

  const displayBoard = useMemo(() => {
    if (boardData.length === 0) return [];
    
    const grid: (SarpRajjuSquare | null)[][] = Array(NUM_ROWS).fill(null).map(() => Array(NUM_COLS).fill(null));
    let currentSquareId = 1;
    for (let r = NUM_ROWS - 1; r >= 0; r--) { 
      const rowSquares: (SarpRajjuSquare | null)[] = [];
      if ((NUM_ROWS - 1 - r) % 2 === 0) { 
        for (let c = 0; c < NUM_COLS; c++) {
          rowSquares.push(boardData.find(sq => sq.id === currentSquareId) || null);
          if (currentSquareId <= BOARD_SIZE) currentSquareId++;
        }
      } else { 
        for (let c = NUM_COLS - 1; c >= 0; c--) {
          rowSquares[c] = boardData.find(sq => sq.id === currentSquareId) || null;
          if (currentSquareId <= BOARD_SIZE) currentSquareId++;
        }
      }
      grid[r] = rowSquares;
    }
    return grid;
  }, [boardData]);


  const rollDice = () => {
    if (winner) return;
    const roll = Math.floor(Math.random() * 6) + 1;
    setDiceRoll(roll);
    movePlayer(roll);
  };

  const movePlayer = (steps: number) => {
    const playerToMove = players[currentPlayerIndex];
    let newPosition = playerToMove.position === 0 ? steps : playerToMove.position + steps;
    let message = `Player ${playerToMove.id + 1} rolled a ${steps}.`;
    
    if (newPosition > BOARD_SIZE) {
      newPosition = BOARD_SIZE - (newPosition - BOARD_SIZE); 
      message += ` Overshot! Bounced back to ${newPosition}`;
    } else {
      message += ` Moved to square ${newPosition}`;
    }
    
    const currentSquareData = boardData.find(sq => sq.id === newPosition);
    if (currentSquareData?.details) {
        message += ` (${currentSquareData.details.devanagari} - ${currentSquareData.details.transliteration})`;
    }

    if (currentSquareData?.isRopeStart) {
      const ropeEndPosition = currentSquareData.isRopeStart;
      message += `. Climbed a Virtuous Rope from ${newPosition} to ${ropeEndPosition}!`;
      newPosition = ropeEndPosition;
      const destSquareData = boardData.find(sq => sq.id === newPosition);
      if (destSquareData?.details) message += ` (${destSquareData.details.devanagari})`;
    } else if (currentSquareData?.isSnakeHead) {
      const snakeEndPosition = currentSquareData.isSnakeHead;
      message += `. Slid down a Vicious Snake from ${newPosition} to ${snakeEndPosition}!`;
      newPosition = snakeEndPosition;
      const destSquareData = boardData.find(sq => sq.id === newPosition);
      if (destSquareData?.details) message += ` (${destSquareData.details.devanagari})`;
    }
    
    const updatedPlayers = players.map(p =>
      p.id === playerToMove.id ? { ...p, position: newPosition } : p
    );
    setPlayers(updatedPlayers);

    if (newPosition === BOARD_SIZE) {
      setWinner(playerToMove);
      const finalSquareName = FINAL_SQUARE_DETAILS[BOARD_SIZE]?.devanagari || 'the end';
      setGameMessage(`Player ${playerToMove.id + 1} attains ${finalSquareName}! 🎉`);
    } else {
      const nextPlayerIndex = (currentPlayerIndex + 1) % players.length;
      setCurrentPlayerIndex(nextPlayerIndex);
      setGameMessage(message + `\nPlayer ${nextPlayerIndex + 1}'s turn.`);
    }
  };

  const resetGame = () => {
    setPlayers(initialPlayers.map(p => ({...p, position: 0})));
    setCurrentPlayerIndex(0);
    setDiceRoll(null);
    setWinner(null);
    setGameMessage(`Player 1's turn. Roll the dice!`);
  };
  
  const getSquareClasses = (square: SarpRajjuSquare | null): string => {
    if (!square || !square.details) return 'bg-amber-50 dark:bg-stone-700'; // Fallback
    
    let classes = "border border-amber-700 dark:border-amber-500 aspect-square flex flex-col items-center justify-between p-0.5 relative text-center shadow-sm hover:shadow-md transition-shadow text-[0.55rem] leading-tight ";

    const category = square.details.category;
    const isSnake = square.isSnakeHead;
    const isRope = square.isRopeStart;

    if (category === 'goal' || square.id === BOARD_SIZE || square.id === 68 || square.id === 65) { // Vaikuntha, Tamoguna, Brahmaloka
        classes += "bg-yellow-400 dark:bg-yellow-600 font-semibold text-yellow-900 dark:text-yellow-100";
    } else if (isRope) { // Rope bases
        classes += "bg-emerald-300 dark:bg-emerald-700 text-emerald-900 dark:text-emerald-100";
    } else if (isSnake) { // Snake heads
        classes += "bg-red-400 dark:bg-red-700 text-red-900 dark:text-red-100";
    } else if (category === 'virtue') {
        classes += "bg-lime-200 dark:bg-lime-800 text-lime-900 dark:text-lime-100";
    } else if (category === 'vice') {
        classes += "bg-rose-300 dark:bg-rose-800 text-rose-900 dark:text-rose-100";
    } else if (category === 'special-loka') {
        // Colors based on image for lokas with symbols
        if (square.id === 6) classes += "bg-yellow-300 dark:bg-yellow-500"; // Bhurloka
        else if (square.id === 12) classes += "bg-orange-300 dark:bg-orange-500"; // Bhuvarloka
        else if (square.id === 14) classes += "bg-pink-300 dark:bg-pink-500"; // Svargaloka (Susangati is here, but image has symbol)
        else if (square.id === 28) classes += "bg-green-400 dark:bg-green-600"; // Maharloka
        else if (square.id === 41) classes += "bg-blue-400 dark:bg-blue-600";   // Janaloka
        else if (square.id === 50) classes += "bg-indigo-400 dark:bg-indigo-600"; // Tapoloka
        else if (square.id === 56) classes += "bg-violet-400 dark:bg-violet-600"; // Satyaloka
        else classes += "bg-amber-100 dark:bg-stone-600"; // Default for other 'special' lokas
    } else if (category === 'neutral') {
        classes += "bg-amber-100 dark:bg-stone-600";
    } else { // Default fallback
        classes += "bg-amber-50 dark:bg-stone-700";
    }
    
    return classes;
  }

  if (displayBoard.length === 0) {
    return <div className="text-center p-8">Loading Sarp-Rajju board...</div>;
  }

  return (
    <Card className="mt-8 shadow-xl overflow-hidden bg-amber-50 dark:bg-stone-800">
      <CardHeader className="bg-gradient-to-r from-amber-200 via-amber-100 to-amber-200 dark:from-stone-700 dark:via-stone-800 dark:to-stone-700 border-b border-amber-400 dark:border-stone-600">
        <CardTitle className="text-2xl font-semibold text-amber-800 dark:text-amber-200">Sarp-Rajju Game</CardTitle>
        <CardDescription className="text-amber-700 dark:text-amber-300">
          Navigate the karmic path. Ropes ascend, Snakes descend. Reach {FINAL_SQUARE_DETAILS[BOARD_SIZE]?.devanagari || 'the end'} (Square {BOARD_SIZE}).
        </CardDescription>
      </CardHeader>
      <CardContent className="p-2 sm:p-4 md:p-6">
        <div 
            className="grid gap-px border-2 border-amber-600 dark:border-amber-400 rounded-sm p-0.5 shadow-xl bg-amber-200 dark:bg-stone-900"
            style={{ gridTemplateColumns: `repeat(${NUM_COLS}, minmax(0, 1fr))` }}
            aria-label="Sarp-Rajju game board"
        >
          {displayBoard.map((row, rowIndex) => 
            row.map((square, colIndex) => {
              if (!square || !square.details) return <div key={`empty-${rowIndex}-${colIndex}`} className="aspect-square bg-amber-50 dark:bg-stone-700"></div>;
              return (
                <div
                  key={square.id}
                  className={getSquareClasses(square)}
                  title={`${square.id}: ${square.details.devanagari} (${square.details.transliteration})`}
                  role="gridcell"
                  aria-label={`Square ${square.id}, ${square.details.devanagari}, ${square.details.transliteration}`}
                >
                  <span className="absolute top-0.5 left-0.5 text-black/60 dark:text-white/60 text-[0.5rem] font-mono">{square.id}</span>
                  
                  <div className="flex flex-col items-center justify-center w-full h-full pt-2">
                    <span className="font-medium text-xs sm:text-sm">{square.details.devanagari}</span>
                    <span className="text-[0.5rem] sm:text-[0.6rem] opacity-80">{square.details.transliteration}</span>
                  </div>

                  <div className="absolute bottom-0.5 right-0.5 flex">
                    {square.isRopeStart && <ArrowUpCircle className="h-3 w-3 text-emerald-700 dark:text-emerald-300" title={`Rope to ${square.isRopeStart}`} />}
                    {square.isSnakeHead && <ArrowDownCircle className="h-3 w-3 text-red-700 dark:text-red-300" title={`Snake to ${square.isSnakeHead}`} />}
                  </div>
                  
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                    {players.map(p => 
                      p.position === square.id && (
                        <div 
                            key={`player-${p.id}-at-${square.id}`} 
                            className={`w-3 h-3 sm:w-4 sm:h-4 rounded-full ${p.color} border-2 border-white dark:border-gray-900 shadow-lg flex items-center justify-center ${p.textColor} text-[0.5rem] sm:text-xs font-bold transform scale-110`}
                            title={`Player ${p.id + 1}`}
                        >
                          P{p.id + 1}
                        </div>
                      )
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="mt-6 text-center space-y-4">
          <div className="p-3 bg-amber-100 dark:bg-stone-700 rounded-lg shadow text-amber-800 dark:text-amber-200 min-h-[60px] flex items-center justify-center">
            <p className="text-md font-medium whitespace-pre-line">{gameMessage}</p>
          </div>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {diceRoll !== null && !winner && (
                <p className="text-xl text-foreground">Dice Roll: <span className="font-bold text-accent text-3xl">{diceRoll}</span></p>
            )}
            {!winner ? (
              <Button onClick={rollDice} className="bg-accent hover:bg-accent/90 text-accent-foreground px-6 py-3 text-lg shadow-md">
                <Dices className="mr-2 h-6 w-6" /> Roll (Player {players[currentPlayerIndex].id + 1})
              </Button>
            ) : (
                 <p className="text-2xl font-bold text-green-500">
                    Player {winner.id + 1} is the Winner!
                </p>
            )}
            <Button onClick={resetGame} variant="outline" className="border-amber-600 text-amber-700 hover:bg-amber-100 dark:border-amber-400 dark:text-amber-300 dark:hover:bg-stone-700 px-6 py-3 text-lg shadow-md">
              <RotateCcw className="mr-2 h-5 w-5" /> Reset
            </Button>
          </div>
        </div>
        
        <div className="mt-6 p-3 border border-dashed border-amber-500/50 dark:border-stone-600/50 rounded-md bg-amber-50 dark:bg-stone-800 text-xs text-amber-700 dark:text-amber-300">
            <h4 className="font-semibold text-amber-800 dark:text-amber-200 mb-1">Legend:</h4>
            <div className="grid grid-cols-2 gap-x-2 gap-y-1">
                <p><ArrowUpCircle className="inline h-4 w-4 mr-1 text-emerald-600 dark:text-emerald-400" /> Rope (Virtue) - Ascend</p>
                <p><ArrowDownCircle className="inline h-4 w-4 mr-1 text-red-600 dark:text-red-400" /> Snake (Vice) - Descend</p>
                <p><span className="inline-block w-3 h-3 rounded-sm bg-yellow-400 align-middle mr-1 border border-amber-600"></span> Goal Squares</p>
                <p><span className="inline-block w-3 h-3 rounded-sm bg-lime-200 align-middle mr-1 border border-amber-600"></span> Virtue Squares</p>
                <p><span className="inline-block w-3 h-3 rounded-sm bg-rose-300 align-middle mr-1 border border-amber-600"></span> Vice Squares</p>
                <p><span className="inline-block w-3 h-3 rounded-sm bg-sky-200 align-middle mr-1 border border-amber-600"></span> Loka Squares</p>
            </div>
            <p className="mt-2">Player 1: <span className={`inline-block w-3 h-3 rounded-full ${initialPlayers[0]?.color} align-middle mr-1 shadow`}></span> Player 2: <span className={`inline-block w-3 h-3 rounded-full ${initialPlayers[1]?.color} align-middle mr-1 shadow`}></span></p>
            <p className="mt-1">Goal: Be the first to reach square {BOARD_SIZE} ({FINAL_SQUARE_DETAILS[BOARD_SIZE]?.devanagari || 'the end'}).</p>
        </div>
      </CardContent>
    </Card>
  );
}
