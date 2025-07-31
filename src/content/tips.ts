
import type { Tip } from '@/types/iks';
import { Lightbulb, Droplets, Wind, Sprout, Sun } from 'lucide-react';

export const dailyTips: Tip[] = [
  {
    id: 'tip-1',
    title: {
      en: 'Embrace "Mitahara"',
      hi: '"मिताहार" अपनाएं',
    },
    content: {
      en: 'Practice mindful eating, or "Mitahara". Consume only what you need, reducing food waste and respecting the energy that went into growing your food.',
      hi: 'ध्यानपूर्वक भोजन करने का अभ्यास करें, यानी "मिताहार"। केवल उतना ही उपभोग करें जितनी आपको आवश्यकता है, जिससे भोजन की बर्बादी कम हो और आपके भोजन को उगाने में लगी ऊर्जा का सम्मान हो।',
    },
    iksPrinciple: {
      en: 'Aparigraha (Non-possessiveness)',
      hi: 'अपरिग्रह (गैर-अधिकार)',
    },
    date: '2024-07-29',
    icon: Lightbulb,
  },
  {
    id: 'tip-2',
    title: {
      en: 'Conserve Every Drop',
      hi: 'हर बूंद बचाएं',
    },
    content: {
      en: 'Collect runoff water from your air conditioner or leftover water from your drinking glass to water your plants. Ancient systems like "Kunds" in desert regions were built on this principle of saving every possible drop.',
      hi: 'अपने एयर कंडीशनर से निकलने वाले पानी या पीने के गिलास से बचे हुए पानी को अपने पौधों को पानी देने के लिए इकट्ठा करें। रेगिस्तानी क्षेत्रों में "कुंड" जैसी प्राचीन प्रणालियाँ हर संभव बूंद को बचाने के इस सिद्धांत पर बनी थीं।',
    },
    iksPrinciple: {
      en: 'Jal Sanrakshan (Water Conservation)',
      hi: 'जल संरक्षण',
    },
    date: '2024-07-30',
    icon: Droplets,
  },
  {
    id: 'tip-3',
    title: {
      en: 'Natural Cooling',
      hi: 'प्राकृतिक शीतलन',
    },
    content: {
      en: 'Use terracotta or clay pots ("Matkas") to cool your drinking water. This ancient, energy-free method is a perfect alternative to refrigeration.',
      hi: 'अपने पीने के पानी को ठंडा करने के लिए टेराकोटा या मिट्टी के बर्तनों ("मटका") का उपयोग करें। यह प्राचीन, ऊर्जा-मुक्त विधि प्रशीतन का एक आदर्श विकल्प है।',
    },
    iksPrinciple: {
      en: 'Prakriti (Harmony with Nature)',
      hi: 'प्रकृति (प्रकृति के साथ सद्भाव)',
    },
    date: '2024-07-31',
    icon: Wind,
  },
   {
    id: 'tip-4',
    title: {
      en: 'Grow Your Own Herbs',
      hi: 'अपनी खुद की जड़ी-बूटियाँ उगाएँ',
    },
    content: {
      en: 'Start a small herb garden in your balcony or window sill with plants like Tulsi (Holy Basil), Mint, and Coriander. This reduces packaging waste and gives you fresh, organic ingredients, a practice central to Ayurvedic living.',
      hi: 'तुलसी, पुदीना और धनिया जैसे पौधों के साथ अपनी बालकनी या खिड़की पर एक छोटा जड़ी-बूटी का बगीचा शुरू करें। यह पैकेजिंग कचरे को कम करता है और आपको ताजा, जैविक सामग्री देता है, जो आयुर्वेदिक जीवन का एक केंद्रीय अभ्यास है।',
    },
    iksPrinciple: {
      en: 'Vasudhaiva Kutumbakam (The World is One Family)',
      hi: 'वसुधैव कुटुम्बकम् (विश्व एक परिवार है)',
    },
    date: '2024-08-01',
    icon: Sprout,
  },
  {
    id: 'tip-5',
    title: {
      en: 'Sun-Dry for Preservation',
      hi: 'संरक्षण के लिए धूप में सुखाएं',
    },
    content: {
      en: 'Instead of using an electric dehydrator, use the sun to dry fruits, vegetables, and herbs. This traditional method of food preservation is energy-efficient and locks in nutrients.',
      hi: 'इलेक्ट्रिक डिहाइड्रेटर का उपयोग करने के बजाय, फलों, सब्जियों और जड़ी-बूटियों को सुखाने के लिए धूप का उपयोग करें। खाद्य संरक्षण का यह पारंपरिक तरीका ऊर्जा-कुशल है और पोषक तत्वों को बनाए रखता है।',
    },
    iksPrinciple: {
      en: 'Surya (Sun as a life source)',
      hi: 'सूर्य (जीवन स्रोत के रूप में सूर्य)',
    },
    date: '2024-08-02',
    icon: Sun,
  },
];

export function getCurrentDailyTip(): Tip | null {
  const today = new Date();
  const todayStr = today.toISOString().split('T')[0]; // Format as 'YYYY-MM-DD'
  
  const todayTip = dailyTips.find(tip => tip.date === todayStr);

  if (todayTip) {
    return todayTip;
  }

  // Fallback: return the tip for the current day of the year modulo the number of tips
  // This ensures a tip is always available
  const start = new Date(today.getFullYear(), 0, 0);
  const diff = today.getTime() - start.getTime();
  const oneDay = 1000 * 60 * 60 * 24;
  const dayOfYear = Math.floor(diff / oneDay);
  const tipIndex = dayOfYear % dailyTips.length;
  
  return dailyTips[tipIndex] || null;
}
